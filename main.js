const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const Store = require('electron-store');
const http = require('http');
const { spawn } = require('child_process');

// Initialize store for persistent settings
const store = new Store({
  encryptionKey: 'bluebolt-ai-encryption-key',
  name: 'bluebolt-settings'
});

// Initialize secure API key store
const secureStore = new Store({
  name: 'bluebolt-secure',
  encryptionKey: 'bluebolt-secure-encryption-key'
});

let mainWindow;
let serverProcess;

function createWindow() {
  // Create the browser window with a nice orange splash
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#FF7518', // Orange color matching the theme
    icon: path.join(__dirname, 'assets/icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      spellcheck: true
    },
    show: false // Don't show until ready-to-show
  });

  // Load the app
  if (app.isPackaged) {
    // Production - load the bundled app
    mainWindow.loadFile(path.join(__dirname, 'dist/public/index.html'));
  } else {
    // Development - load from dev server
    mainWindow.loadURL('http://localhost:5000');
    // Open DevTools in development
    mainWindow.webContents.openDevTools();
  }

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.focus();
  });

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Start the Express server
function startServer() {
  if (app.isPackaged) {
    // Production mode - run the bundled server
    serverProcess = spawn('node', [path.join(__dirname, 'dist/index.js')], {
      stdio: 'inherit',
      env: {
        ...process.env,
        NODE_ENV: 'production',
        PORT: 8000,
        OPENAI_API_KEY: secureStore.get('openai_api_key') || ''
      }
    });
  } else {
    // Development mode - server is started by npm run dev
    console.log('In development, server should be started separately');
  }
}

// App is ready, create window and start server
app.whenReady().then(() => {
  // Initialize with default voice settings if they don't exist
  initializeDefaults();
  
  // Start server and create window
  startServer();
  createWindow();

  // Set up protocol handler for bluebolt:// URLs
  if (process.defaultApp) {
    if (process.argv.length >= 2) {
      app.setAsDefaultProtocolClient('bluebolt', process.execPath, [path.resolve(process.argv[1])]);
    }
  } else {
    app.setAsDefaultProtocolClient('bluebolt');
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Quit when all windows are closed, except on macOS
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// On macOS, re-create window when dock icon is clicked
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Clean up on quit
app.on('quit', () => {
  if (serverProcess) {
    serverProcess.kill();
  }
});

// Initialize default settings if not present
function initializeDefaults() {
  const defaultVoiceSettings = [
    {
      id: 1,
      name: "Professional",
      tone: "professional",
      formality: "formal",
      style: "concise",
      isDefault: true,
      settings: {
        responsiveness: 0.7,
        creativity: 0.3,
        detail: 0.5
      }
    },
    {
      id: 2,
      name: "Friendly",
      tone: "friendly",
      formality: "casual",
      style: "conversational",
      isDefault: false,
      settings: {
        responsiveness: 0.8,
        creativity: 0.6,
        detail: 0.4
      }
    },
    {
      id: 3,
      name: "Technical",
      tone: "technical",
      formality: "formal",
      style: "detailed",
      isDefault: false,
      settings: {
        responsiveness: 0.5,
        creativity: 0.2,
        detail: 0.9
      }
    }
  ];
  
  // Set the defaults if not present
  if (!store.has('voice_settings')) {
    store.set('voice_settings', defaultVoiceSettings);
  }
}

// IPC Handlers for communication with renderer process

// Get a value from the store
ipcMain.handle('getStoreValue', (event, key) => {
  return store.get(key);
});

// Set a value in the store
ipcMain.handle('setStoreValue', (event, key, value) => {
  store.set(key, value);
  return true;
});

// Get OpenAI API key
ipcMain.handle('getOpenAIApiKey', () => {
  return secureStore.get('openai_api_key');
});

// Set OpenAI API key
ipcMain.handle('setOpenAIApiKey', (event, apiKey) => {
  secureStore.set('openai_api_key', apiKey);
  
  // Update the environment variable for the server
  if (serverProcess) {
    serverProcess.kill();
    startServer();
  }
  
  return true;
});

// Open file dialog
ipcMain.handle('openFileDialog', async (event, options) => {
  const { filePaths } = await dialog.showOpenDialog(mainWindow, options);
  return filePaths.length > 0 ? filePaths : null;
});

// Read file contents
ipcMain.handle('readFile', async (event, filePath) => {
  return fs.readFileSync(filePath, 'utf-8');
});

// Get base name of a file
ipcMain.handle('getFileBaseName', (event, filePath) => {
  return path.basename(filePath);
});

// Check if running in Electron
ipcMain.handle('isElectron', () => {
  return true;
});

// Handle protocol url opening (bluebolt:// URLs)
app.on('open-url', (event, url) => {
  event.preventDefault();
  const urlObj = new URL(url);
  if (mainWindow) {
    // Parse the URL and navigate accordingly
    if (urlObj.pathname.startsWith('/chat/')) {
      const agentId = urlObj.pathname.replace('/chat/', '');
      mainWindow.webContents.send('navigate', `/chat/${agentId}`);
    }
  }
});

// Restart the app in development mode to apply new API key
ipcMain.handle('restartApp', () => {
  app.relaunch();
  app.exit();
});

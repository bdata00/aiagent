const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld(
  'electronAPI', {
    getStoreValue: (key) => ipcRenderer.invoke('getStoreValue', key),
    setStoreValue: (key, value) => ipcRenderer.invoke('setStoreValue', key, value),
    getOpenAIApiKey: () => ipcRenderer.invoke('getOpenAIApiKey'),
    setOpenAIApiKey: (apiKey) => ipcRenderer.invoke('setOpenAIApiKey', apiKey),
    openFileDialog: (options) => ipcRenderer.invoke('openFileDialog', options),
    readFile: (filePath) => ipcRenderer.invoke('readFile', filePath),
    getFileBaseName: (filePath) => ipcRenderer.invoke('getFileBaseName', filePath),
    isElectron: () => true,
    restartApp: () => ipcRenderer.invoke('restartApp'),
    
    // Handle navigation from main process
    onNavigate: (callback) => {
      ipcRenderer.on('navigate', (_, path) => callback(path));
    }
  }
);

// Some additional initial setup
window.addEventListener('DOMContentLoaded', () => {
  // Apply platform-specific classes to the body
  const platform = process.platform;
  document.body.classList.add(`platform-${platform}`);
  
  // Set a global variable to identify this as the Electron environment
  window.IS_ELECTRON = true;
  
  // Disable right-click context menu for production
  if (process.env.NODE_ENV === 'production') {
    document.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      return false;
    });
  }
});

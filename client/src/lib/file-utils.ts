import { isElectron } from "./electron-store";

/**
 * Opens a file dialog and returns the selected file paths
 */
export async function openFileDialog(options: {
  title: string;
  filters: { name: string; extensions: string[] }[];
  properties: string[];
}): Promise<string[] | null> {
  if (isElectron() && window.electronAPI) {
    return await window.electronAPI.openFileDialog(options);
  }
  return null;
}

/**
 * Reads a file and returns its contents as a string
 */
export async function readFile(filePath: string): Promise<string> {
  if (isElectron() && window.electronAPI) {
    return await window.electronAPI.readFile(filePath);
  }
  throw new Error("File reading is only available in Electron environment");
}

/**
 * Gets the base name of a file path
 */
export async function getFileBaseName(filePath: string): Promise<string> {
  if (isElectron() && window.electronAPI) {
    return await window.electronAPI.getFileBaseName(filePath);
  }
  // Fallback implementation for browser
  return filePath.split(/[\\/]/).pop() || "";
}

/**
 * Opens a file input dialog in browser and returns the selected file
 */
export function selectFileInBrowser(accept: string): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    
    input.onchange = (event) => {
      const file = (event.target as HTMLInputElement).files?.[0] || null;
      resolve(file);
    };
    
    input.click();
  });
}

/**
 * Reads a file as text in the browser
 */
export function readFileAsTextInBrowser(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

/**
 * Checks if a string is a valid URL
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Extracts the file extension from a file path
 */
export function getFileExtension(filename: string): string {
  return filename.slice(((filename.lastIndexOf(".") - 1) >>> 0) + 2);
}

/**
 * Checks if a file extension is in the allowed list
 */
export function isAllowedFileExtension(extension: string, allowedExtensions: string[]): boolean {
  return allowedExtensions.includes(`.${extension.toLowerCase()}`);
}

/**
 * Formats a file size in bytes to a human-readable string
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Universal file upload function that works in both browser and Electron environments
 */
export async function universalFileUpload(options: { 
  accept?: string; 
  title?: string;
  onSuccess: (content: string, fileName: string) => void;
  onError: (error: Error) => void;
}): Promise<void> {
  try {
    let content = "";
    let name = "";
    
    if (isElectron() && window.electronAPI) {
      // Electron environment
      const files = await window.electronAPI.openFileDialog({
        title: options.title || "Chọn tập tin",
        filters: [
          { name: "Tất cả file", extensions: ["*"] },
          { name: "Documents", extensions: ["pdf", "docx", "xlsx", "pptx", "txt"] }
        ],
        properties: ["openFile"]
      });
      
      if (files && files.length > 0) {
        const filePath = files[0];
        content = await window.electronAPI.readFile(filePath);
        name = await window.electronAPI.getFileBaseName(filePath);
      } else {
        return; // User canceled
      }
    } else {
      // Browser environment
      const file = await selectFileInBrowser(options.accept || "text/*,.pdf,.docx,.xlsx,.pptx,.txt");
      if (!file) return; // User canceled
      
      content = await readFileAsTextInBrowser(file);
      name = file.name;
    }
    
    options.onSuccess(content, name);
  } catch (error) {
    options.onError(error instanceof Error ? error : new Error(String(error)));
  }
}

/**
 * Simplified keymap import functionality for ZMK Studio
 * Imports keymap data from JSON files
 */

import { validateExportData, type ZmkKeymapExport } from "./keymapExport";

/**
 * Import a keymap from a JSON file
 * @param file - The JSON file to import
 * @returns Promise that resolves to the imported keymap data
 */
export async function simpleImportKeymap(file: File): Promise<ZmkKeymapExport> {
  try {
    // Validate file type
    if (!file.name.toLowerCase().endsWith('.json')) {
      throw new Error('Only JSON files can be imported');
    }

    // Read the file content
    const fileContent = await readFileAsText(file);
    
    // Parse JSON
    let importData: ZmkKeymapExport;
    try {
      importData = JSON.parse(fileContent);
    } catch (parseError) {
      throw new Error('Invalid JSON format in the imported file');
    }

    // Validate the import data
    validateExportData(importData);

    return importData;
  } catch (error) {
    console.error('Import failed:', error);
    throw new Error(`Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Read a file as text
 * @param file - The file to read
 * @returns Promise that resolves to the file content as text
 */
function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      if (event.target?.result) {
        resolve(event.target.result as string);
      } else {
        reject(new Error('Failed to read file'));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsText(file);
  });
}

/**
 * Create a file input element and trigger file selection
 * @param accept - The accept attribute for the file input (default: '.json')
 * @param multiple - Whether to allow multiple file selection (default: false)
 * @returns Promise that resolves to the selected files
 */
export function createFileInput(
  accept: string = '.json',
  multiple: boolean = false
): Promise<File[]> {
  return new Promise((resolve, reject) => {
    // Create file input element
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = accept;
    fileInput.multiple = multiple;
    
    // Handle file selection
    fileInput.onchange = (event) => {
      const files = (event.target as HTMLInputElement).files;
      if (files && files.length > 0) {
        resolve(Array.from(files));
      } else {
        reject(new Error('No file selected'));
      }
    };
    
    // Handle cancellation
    fileInput.oncancel = () => {
      reject(new Error('File selection cancelled'));
    };
    
    // Trigger file selection dialog
    fileInput.click();
  });
}

/**
 * Import keymap with file selection dialog
 * @returns Promise that resolves to the imported keymap data
 */
export async function importKeymapWithDialog(): Promise<ZmkKeymapExport> {
  try {
    // Show file selection dialog
    const files = await createFileInput('.json', false);
    const file = files[0];
    
    // Import the keymap
    return await simpleImportKeymap(file);
  } catch (error) {
    console.error('Import dialog failed:', error);
    throw error;
  }
}

/**
 * Extract keymap data from imported ZMK export for application use
 * @param importData - The imported ZMK keymap export data
 * @returns Extracted keymap data in the format expected by the application
 */
export function extractKeymapFromImport(importData: ZmkKeymapExport) {
  return {
    layers: importData.keymap.layers.map(layer => ({
      id: layer.id,
      name: layer.name,
      description: layer.description,
      bindings: layer.bindings.map(binding => ({
        behaviorId: typeof binding.behaviorId === 'string' 
          ? parseInt(binding.behaviorId, 10) 
          : binding.behaviorId,
        param1: binding.parameters?.param1 ?? undefined,
        param2: binding.parameters?.param2 ?? undefined,
      })),
    })),
    availableLayers: importData.keymap.layers.length,
  };
}
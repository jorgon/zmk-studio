/**
 * Simple test for the simplified import functionality
 */

import { simpleImportKeymap, extractKeymapFromImport } from "./simpleImport";
import { type ZmkKeymapExport } from "./keymapExport";

// Mock data for testing - matches the export format
const mockImportData: ZmkKeymapExport = {
  format: "zmk-keymap",
  version: "1.0.0",
  metadata: {
    name: "Test Keymap",
    description: "Test keymap for import",
    author: "Test User",
    created: "2023-12-02T04:28:00.000Z",
    modified: "2023-12-02T04:28:00.000Z",
    tags: ["test", "import"],
    exportOptions: {
      includeBehaviorDefinitions: true,
      includeDeviceInfo: true,
      partialExport: false,
    },
  },
  keymap: {
    layers: [
      {
        id: 0,
        name: "Base Layer",
        description: "Default layer",
        order: 0,
        bindings: [
          {
            behaviorId: 1,
            parameters: {
              param1: 4,
              param2: 0,
            },
          },
          {
            behaviorId: 1,
            parameters: {
              param1: 5,
              param2: 0,
            },
          },
        ],
        metadata: {
          default: true,
          hidden: false,
          readOnly: false,
        },
      },
      {
        id: 1,
        name: "Function Layer",
        description: "Function keys",
        order: 1,
        bindings: [
          {
            behaviorId: 2,
            parameters: {
              param1: 100,
              param2: 0,
            },
          },
        ],
        metadata: {
          default: false,
          hidden: false,
          readOnly: false,
        },
      },
    ],
    activePhysicalLayout: "test-layout",
    availablePhysicalLayouts: ["test-layout"],
    settings: {
      defaultLayer: 0,
    },
  },
};

/**
 * Test function to validate the import functionality
 * This would typically be run in a test environment, but we can call it manually
 */
export async function testSimpleImport() {
  try {
    console.log("Testing simplified import functionality...");
    
    // Test the extract function
    const extractedKeymap = extractKeymapFromImport(mockImportData);
    
    console.log("✅ Extract test completed successfully!");
    console.log("📋 Extracted keymap:", extractedKeymap);
    
    // Validate the extracted data
    if (extractedKeymap.layers.length !== 2) {
      throw new Error(`Expected 2 layers, got ${extractedKeymap.layers.length}`);
    }
    
    if (extractedKeymap.layers[0].bindings.length !== 2) {
      throw new Error(`Expected 2 bindings in first layer, got ${extractedKeymap.layers[0].bindings.length}`);
    }
    
    if (extractedKeymap.layers[0].bindings[0].behaviorId !== 1) {
      throw new Error(`Expected behaviorId 1, got ${extractedKeymap.layers[0].bindings[0].behaviorId}`);
    }
    
    console.log("✅ All validation tests passed!");
    
    return true;
  } catch (error) {
    console.error("❌ Import test failed:", error);
    return false;
  }
}

/**
 * Test file import with a mock file
 */
export async function testFileImport() {
  try {
    console.log("Testing file import functionality...");
    
    // Create a mock file from the test data
    const jsonString = JSON.stringify(mockImportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const file = new File([blob], 'test-keymap.json', { type: 'application/json' });
    
    // Test the import function
    const importData = await simpleImportKeymap(file);
    
    console.log("✅ File import test completed successfully!");
    console.log("📋 Imported keymap name:", importData.metadata.name);
    
    return true;
  } catch (error) {
    console.error("❌ File import test failed:", error);
    return false;
  }
}

// Export test data for manual testing
export { mockImportData };
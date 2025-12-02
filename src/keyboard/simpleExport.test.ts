/**
 * Simple test for the simplified export functionality
 */

import { simpleExportKeymap } from "./simpleExport";

// Mock data for testing
const mockKeymap = {
  layers: [
    {
      id: 0,
      name: "Base Layer",
      description: "Default layer",
      bindings: [
        { behaviorId: 1, param1: 4, param2: 0 }, // A key
        { behaviorId: 1, param1: 5, param2: 0 }, // B key
      ],
    },
    {
      id: 1,
      name: "Function Layer",
      description: "Function keys",
      bindings: [
        { behaviorId: 2, param1: 100, param2: 0 }, // F1 key
        { behaviorId: 2, param1: 101, param2: 0 }, // F2 key
      ],
    },
  ],
  availableLayers: 4,
};

const mockLayouts = [
  {
    id: "test-layout",
    name: "Test Layout",
    keys: [
      { x: 0, y: 0, width: 1, height: 1 },
      { x: 1, y: 0, width: 1, height: 1 },
    ],
  },
];

const mockBehaviors = {
  1: {
    id: 1,
    name: "key_press",
    displayName: "Key Press",
    description: "Press a key",
    category: "keyboard",
    parameters: [
      {
        name: "key_code",
        type: "integer",
        required: true,
        minValue: 0,
        maxValue: 255,
      },
    ],
  },
  2: {
    id: 2,
    name: "function_key",
    displayName: "Function Key",
    description: "Function key",
    category: "keyboard",
    parameters: [
      {
        name: "function_code",
        type: "integer",
        required: true,
        minValue: 0,
        maxValue: 255,
      },
    ],
  },
};

/**
 * Test function to validate the export functionality
 * This would typically be run in a test environment, but we can call it manually
 */
export async function testSimpleExport() {
  try {
    console.log("Testing simplified export functionality...");
    
    // Test the export function
    await simpleExportKeymap(
      mockKeymap,
      mockLayouts,
      0,
      mockBehaviors,
      "test-keymap"
    );
    
    console.log("✅ Export test completed successfully!");
    console.log("📁 Check your downloads folder for the exported keymap file.");
    
    return true;
  } catch (error) {
    console.error("❌ Export test failed:", error);
    return false;
  }
}

// Export test data for manual testing
export { mockKeymap, mockLayouts, mockBehaviors };
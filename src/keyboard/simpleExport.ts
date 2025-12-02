/**
 * Simplified keymap export functionality for ZMK Studio
 * Exports keymap data directly without UI complications
 */

import { downloadJsonFile, sanitizeFilename } from "../misc/fileDownload";
import { exportKeymap, type ExportOptions, type KeymapMetadata } from "./keymapExport";

// Local type definitions to avoid import issues during development
interface BehaviorBinding {
  behaviorId: number;
  param1?: number;
  param2?: number;
}

interface Layer {
  id: number;
  name?: string;
  description?: string;
  bindings: BehaviorBinding[];
}

interface Keymap {
  layers: Layer[];
  availableLayers: number;
}

interface PhysicalLayout {
  id: string;
  name: string;
  keys: Array<{
    x: number;
    y: number;
    width: number;
    height: number;
    r?: number;
    rx?: number;
    ry?: number;
  }>;
}

interface GetBehaviorDetailsResponse {
  id: number;
  name: string;
  displayName?: string;
  description?: string;
  category?: string;
  parameters?: Array<{
    name: string;
    type: string;
    required: boolean;
    defaultValue?: any;
    minValue?: number;
    maxValue?: number;
    enumValues?: string[];
  }>;
}

/**
 * Simplified export function that directly downloads the keymap with sensible defaults
 * @param keymap - The keymap to export
 * @param layouts - Available physical layouts
 * @param selectedLayoutIndex - Index of the currently selected layout
 * @param behaviors - Available behaviors
 * @param filename - Optional filename (defaults to "keymap-export")
 */
export async function simpleExportKeymap(
  keymap: Keymap,
  layouts: PhysicalLayout[] | undefined,
  selectedLayoutIndex: number,
  behaviors: Record<number, GetBehaviorDetailsResponse>,
  filename: string = "keymap-export"
): Promise<void> {
  try {
    // Create default metadata
    const metadata: KeymapMetadata = {
      name: "Exported Keymap",
      description: "Keymap exported from ZMK Studio",
      author: "",
      tags: [],
    };

    // Create export options with sensible defaults
    const exportOptions: ExportOptions = {
      includeBehaviorDefinitions: true,
      includeDeviceInfo: true,
      exportAllLayers: true,
      selectedLayerIds: [],
      metadata,
    };

    // Export the keymap
    const exportData = await exportKeymap(
      keymap,
      layouts,
      selectedLayoutIndex,
      behaviors,
      exportOptions
    );

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
    const finalFilename = `${sanitizeFilename(filename)}-${timestamp}`;

    // Download the file
    downloadJsonFile(exportData, finalFilename, 'json');
  } catch (error) {
    console.error('Export failed:', error);
    throw new Error(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
/**
 * Keymap export functionality for ZMK Studio
 * Converts keymap data to the JSON schema format
 */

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
 * Export options for the keymap
 */
export interface ExportOptions {
  /** Include behavior definitions in the export */
  includeBehaviorDefinitions: boolean;
  /** Include device-specific information in the export */
  includeDeviceInfo: boolean;
  /** Whether to export all layers or only selected ones */
  exportAllLayers: boolean;
  /** List of layer IDs to export (when exportAllLayers is false) */
  selectedLayerIds: number[];
  /** Metadata for the export */
  metadata: KeymapMetadata;
}

/**
 * Metadata for the keymap export
 */
export interface KeymapMetadata {
  /** Human-readable name for the keymap */
  name: string;
  /** Optional description of the keymap */
  description?: string;
  /** Author of the keymap */
  author?: string;
  /** Optional tags for categorizing the keymap */
  tags?: string[];
}

/**
 * Complete keymap export structure following the JSON schema
 */
export interface ZmkKeymapExport {
  /** Format identifier for ZMK keymap files */
  format: "zmk-keymap";
  /** Schema version following semantic versioning */
  version: string;
  /** Metadata about the keymap */
  metadata: {
    name: string;
    description?: string;
    author?: string;
    created: string;
    modified: string;
    tags?: string[];
    exportOptions: {
      includeBehaviorDefinitions: boolean;
      includeDeviceInfo: boolean;
      partialExport: boolean;
      exportedLayerIds?: number[];
    };
  };
  /** The keymap data */
  keymap: {
    layers: ExportLayer[];
    activePhysicalLayout?: string;
    availablePhysicalLayouts?: string[];
    settings?: {
      defaultLayer?: number;
      holdTapPreferred?: "hold" | "tap";
    };
  };
  /** Optional behavior definitions */
  behaviors?: {
    version: string;
    behaviors: Record<string, BehaviorDefinition>;
    idMappings?: Record<string, IdMapping>;
  };
  /** Optional device information */
  deviceInfo?: {
    deviceId?: string;
    deviceName?: string;
    manufacturer?: string;
    firmwareVersion?: string;
    zmkVersion?: string;
    capabilities?: {
      maxLayers?: number;
      maxKeys?: number;
      supportedBehaviors?: (string | number)[];
    };
  };
}

/**
 * Export layer structure
 */
export interface ExportLayer {
  id: number;
  name?: string;
  description?: string;
  order?: number;
  bindings: ExportBehaviorBinding[];
  metadata?: {
    default?: boolean;
    hidden?: boolean;
    readOnly?: boolean;
  };
}

/**
 * Export behavior binding structure
 */
export interface ExportBehaviorBinding {
  behaviorId: number | string;
  behaviorName?: string;
  parameters?: {
    param1?: number | string | null;
    param2?: number | string | null;
    param3?: number | string | null;
  };
  metadata?: {
    displayName?: string;
    notes?: string;
  };
}

/**
 * Behavior definition structure
 */
export interface BehaviorDefinition {
  name: string;
  description?: string;
  category?: string;
  parameters?: BehaviorParameter[];
  deprecated?: boolean;
  deprecatedInFavorOf?: string;
}

/**
 * Behavior parameter structure
 */
export interface BehaviorParameter {
  name: string;
  type: "integer" | "string" | "layer-id" | "keycode" | "enum";
  required: boolean;
  defaultValue?: any;
  minValue?: number;
  maxValue?: number;
  enumValues?: string[];
}

/**
 * ID mapping structure for backward compatibility
 */
export interface IdMapping {
  legacyId: number | string;
  currentId: number | string;
  mappingReason: string;
}

/**
 * Convert a keymap to the ZMK JSON export format
 * @param keymap - The keymap to export
 * @param layouts - Available physical layouts
 * @param selectedLayoutIndex - Index of the currently selected layout
 * @param behaviors - Available behaviors
 * @param options - Export options
 * @returns Promise that resolves to the export data
 */
export async function exportKeymap(
  keymap: Keymap,
  layouts: PhysicalLayout[] | undefined,
  selectedLayoutIndex: number,
  behaviors: Record<number, GetBehaviorDetailsResponse>,
  options: ExportOptions
): Promise<ZmkKeymapExport> {
  const now = new Date().toISOString();
  
  // Determine which layers to export
  const layersToExport = options.exportAllLayers 
    ? keymap.layers 
    : keymap.layers.filter((layer: Layer) => options.selectedLayerIds.includes(layer.id));

  // Convert layers to export format
  const exportLayers: ExportLayer[] = layersToExport.map((layer: Layer, index: number) => ({
    id: layer.id,
    name: layer.name || `Layer ${layer.id}`,
    description: layer.description,
    order: index,
    bindings: layer.bindings.map(convertBehaviorBinding),
    metadata: {
      default: index === 0, // First layer is typically the default
      hidden: false,
      readOnly: false,
    },
  }));

  // Build the export object
  const exportData: ZmkKeymapExport = {
    format: "zmk-keymap",
    version: "1.0.0",
    metadata: {
      name: options.metadata.name,
      description: options.metadata.description,
      author: options.metadata.author,
      created: now,
      modified: now,
      tags: options.metadata.tags,
      exportOptions: {
        includeBehaviorDefinitions: options.includeBehaviorDefinitions,
        includeDeviceInfo: options.includeDeviceInfo,
        partialExport: !options.exportAllLayers,
        exportedLayerIds: options.exportAllLayers ? undefined : options.selectedLayerIds,
      },
    },
    keymap: {
      layers: exportLayers,
      activePhysicalLayout: layouts?.[selectedLayoutIndex]?.id,
      availablePhysicalLayouts: layouts?.map(layout => layout.id),
      settings: {
        defaultLayer: keymap.layers[0]?.id,
      },
    },
  };

  // Add behavior definitions if requested
  if (options.includeBehaviorDefinitions) {
    exportData.behaviors = {
      version: "1.0.0",
      behaviors: convertBehaviors(behaviors),
    };
  }

  // Add device info if requested
  if (options.includeDeviceInfo) {
    exportData.deviceInfo = {
      capabilities: {
        maxLayers: keymap.availableLayers + keymap.layers.length,
        maxKeys: layouts?.[selectedLayoutIndex]?.keys.length,
        supportedBehaviors: Object.keys(behaviors),
      },
    };
  }

  return exportData;
}

/**
 * Convert a behavior binding to export format
 * @param binding - The behavior binding to convert
 * @returns The converted behavior binding
 */
function convertBehaviorBinding(binding: BehaviorBinding): ExportBehaviorBinding {
  const result: ExportBehaviorBinding = {
    behaviorId: binding.behaviorId,
  };

  // Add parameters if they exist
  if (binding.param1 !== undefined || binding.param2 !== undefined) {
    result.parameters = {
      param1: binding.param1 ?? null,
      param2: binding.param2 ?? null,
    };
  }

  return result;
}

/**
 * Convert behaviors to export format
 * @param behaviors - The behaviors to convert
 * @returns The converted behaviors
 */
function convertBehaviors(
  behaviors: Record<number, GetBehaviorDetailsResponse>
): Record<string, BehaviorDefinition> {
  const result: Record<string, BehaviorDefinition> = {};

  for (const [id, behavior] of Object.entries(behaviors)) {
    result[id] = {
      name: behavior.displayName || behavior.name,
      description: behavior.description,
      category: behavior.category,
      parameters: behavior.parameters?.map((param: any) => ({
        name: param.name,
        type: param.type as any,
        required: param.required,
        defaultValue: param.defaultValue,
        minValue: param.minValue,
        maxValue: param.maxValue,
        enumValues: param.enumValues,
      })),
    };
  }

  return result;
}

/**
 * Validate the export data against the schema requirements
 * @param exportData - The export data to validate
 * @returns True if valid, throws error if invalid
 */
export function validateExportData(exportData: ZmkKeymapExport): boolean {
  // Check required fields
  if (!exportData.format || exportData.format !== "zmk-keymap") {
    throw new Error("Invalid format: must be 'zmk-keymap'");
  }

  if (!exportData.version || !/^\d+\.\d+\.\d+$/.test(exportData.version)) {
    throw new Error("Invalid version: must follow semantic versioning (x.y.z)");
  }

  if (!exportData.metadata || !exportData.metadata.name) {
    throw new Error("Metadata with name is required");
  }

  if (!exportData.keymap || !exportData.keymap.layers || exportData.keymap.layers.length === 0) {
    throw new Error("Keymap with at least one layer is required");
  }

  // Check layer ID uniqueness
  const layerIds = exportData.keymap.layers.map(layer => layer.id);
  const uniqueLayerIds = new Set(layerIds);
  if (layerIds.length !== uniqueLayerIds.size) {
    throw new Error("Layer IDs must be unique");
  }

  return true;
}
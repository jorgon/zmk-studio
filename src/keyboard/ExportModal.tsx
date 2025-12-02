import React, { useState, useEffect } from "react";
import { Button } from "react-aria-components";
import { GenericModal } from "../GenericModal";
import { useModalRef } from "../misc/useModalRef";
import { Download, X } from "lucide-react";
import { downloadJsonFile, sanitizeFilename } from "../misc/fileDownload";
import { 
  exportKeymap, 
  validateExportData, 
  type ExportOptions, 
  type KeymapMetadata,
  type ZmkKeymapExport 
} from "./keymapExport";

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

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  keymap: Keymap;
  layouts: PhysicalLayout[] | undefined;
  selectedLayoutIndex: number;
  behaviors: Record<number, GetBehaviorDetailsResponse>;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  onClose,
  keymap,
  layouts,
  selectedLayoutIndex,
  behaviors,
}) => {
  const modalRef = useModalRef(open, true, true);
  
  // Form state
  const [metadata, setMetadata] = useState<KeymapMetadata>({
    name: "My Keymap",
    description: "",
    author: "",
    tags: [],
  });
  
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    includeBehaviorDefinitions: true,
    includeDeviceInfo: true,
    exportAllLayers: true,
    selectedLayerIds: [],
    metadata,
  });
  
  const [selectedLayers, setSelectedLayers] = useState<Set<number>>(new Set());
  const [filename, setFilename] = useState("my-keymap");
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  // Update export options when metadata changes
  useEffect(() => {
    setExportOptions(prev => ({
      ...prev,
      metadata,
    }));
  }, [metadata]);

  // Update selected layers when exportAllLayers changes
  useEffect(() => {
    if (exportOptions.exportAllLayers) {
      setSelectedLayers(new Set(keymap.layers.map(layer => layer.id)));
    } else {
      setSelectedLayers(new Set());
    }
  }, [exportOptions.exportAllLayers, keymap.layers]);

  const handleLayerToggle = (layerId: number) => {
    const newSelected = new Set(selectedLayers);
    if (newSelected.has(layerId)) {
      newSelected.delete(layerId);
    } else {
      newSelected.add(layerId);
    }
    setSelectedLayers(newSelected);
    
    // Update export options
    setExportOptions(prev => ({
      ...prev,
      selectedLayerIds: Array.from(newSelected),
    }));
  };

  const handleMetadataChange = (field: keyof KeymapMetadata, value: any) => {
    setMetadata(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleTagsChange = (value: string) => {
    const tags = value.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
    setMetadata(prev => ({
      ...prev,
      tags,
    }));
  };

  const handleExport = async () => {
    if (isExporting) return;
    
    setIsExporting(true);
    setExportError(null);
    
    try {
      // Validate that we have at least one layer selected if not exporting all
      if (!exportOptions.exportAllLayers && selectedLayers.size === 0) {
        throw new Error("Please select at least one layer to export");
      }
      
      // Create final export options
      const finalOptions: ExportOptions = {
        ...exportOptions,
        selectedLayerIds: exportOptions.exportAllLayers 
          ? keymap.layers.map(layer => layer.id)
          : Array.from(selectedLayers),
      };
      
      // Export the keymap
      const exportData = await exportKeymap(
        keymap,
        layouts,
        selectedLayoutIndex,
        behaviors,
        finalOptions
      );
      
      // Validate the export data
      validateExportData(exportData);
      
      // Download the file
      const sanitizedFilename = sanitizeFilename(filename);
      downloadJsonFile(exportData, sanitizedFilename, 'json');
      
      // Close the modal on successful export
      onClose();
    } catch (error) {
      console.error('Export failed:', error);
      setExportError(error instanceof Error ? error.message : 'Unknown error occurred');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportAllLayersChange = (value: boolean) => {
    setExportOptions(prev => ({
      ...prev,
      exportAllLayers: value,
    }));
  };

  return (
    <GenericModal ref={modalRef} onClose={onClose} className="max-w-2xl w-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Export Keymap</h2>
        <Button
          className="p-1 rounded hover:bg-base-200"
          onPress={onClose}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="space-y-6">
        {/* Metadata Section */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Metadata</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Name *</label>
              <input
                type="text"
                className="w-full p-2 border rounded border-base-content border-solid"
                value={metadata.name}
                onChange={(e) => handleMetadataChange('name', e.target.value)}
                placeholder="My Keymap"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                className="w-full p-2 border rounded border-base-content border-solid"
                rows={3}
                value={metadata.description}
                onChange={(e) => handleMetadataChange('description', e.target.value)}
                placeholder="Optional description of your keymap"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Author</label>
              <input
                type="text"
                className="w-full p-2 border rounded border-base-content border-solid"
                value={metadata.author}
                onChange={(e) => handleMetadataChange('author', e.target.value)}
                placeholder="Your name"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Tags</label>
              <input
                type="text"
                className="w-full p-2 border rounded border-base-content border-solid"
                value={metadata.tags?.join(', ') || ''}
                onChange={(e) => handleTagsChange(e.target.value)}
                placeholder="gaming, programming, ergo (comma-separated)"
              />
            </div>
          </div>
        </div>

        {/* Layer Selection */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Layers</h3>
          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={exportOptions.exportAllLayers}
                onChange={(e) => handleExportAllLayersChange(e.target.checked)}
                className="rounded"
              />
              <span>Export all layers</span>
            </label>
            
            {!exportOptions.exportAllLayers && (
              <div className="ml-6 space-y-2 max-h-40 overflow-y-auto border rounded p-2">
                {keymap.layers.map((layer) => (
                  <label key={layer.id} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={selectedLayers.has(layer.id)}
                      onChange={() => handleLayerToggle(layer.id)}
                      className="rounded"
                    />
                    <span>{layer.name || `Layer ${layer.id}`}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Export Options */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Export Options</h3>
          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={exportOptions.includeBehaviorDefinitions}
                onChange={(e) => setExportOptions(prev => ({
                  ...prev,
                  includeBehaviorDefinitions: e.target.checked,
                }))}
                className="rounded"
              />
              <span>Include behavior definitions</span>
            </label>
            
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={exportOptions.includeDeviceInfo}
                onChange={(e) => setExportOptions(prev => ({
                  ...prev,
                  includeDeviceInfo: e.target.checked,
                }))}
                className="rounded"
              />
              <span>Include device information</span>
            </label>
          </div>
        </div>

        {/* Filename */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Filename</h3>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              className="flex-1 p-2 border rounded border-base-content border-solid"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="my-keymap"
            />
            <span className="text-sm text-base-content/70">.json</span>
          </div>
        </div>

        {/* Error Display */}
        {exportError && (
          <div className="p-3 bg-error/10 border border-error/30 rounded text-error">
            {exportError}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Button
            className="px-4 py-2 rounded bg-base-200 hover:bg-base-300"
            onPress={onClose}
            isDisabled={isExporting}
          >
            Cancel
          </Button>
          <Button
            className="px-4 py-2 rounded bg-primary hover:bg-primary/90 text-primary-content flex items-center space-x-2"
            onPress={handleExport}
            isDisabled={isExporting || !metadata.name.trim()}
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? 'Exporting...' : 'Export'}</span>
          </Button>
        </div>
      </div>
    </GenericModal>
  );
};
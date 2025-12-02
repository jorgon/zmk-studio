import {
  Button,
  Menu,
  MenuItem,
  MenuTrigger,
  Popover,
} from "react-aria-components";
import { useConnectedDeviceData } from "./rpc/useConnectedDeviceData";
import { useSub } from "./usePubSub";
import { useContext, useEffect, useState } from "react";
import { useModalRef } from "./misc/useModalRef";
import { LockStateContext } from "./rpc/LockStateContext";
import { LockState } from "@zmkfirmware/zmk-studio-ts-client/core";
import { ConnectionContext } from "./rpc/ConnectionContext";
import { ChevronDown, Undo2, Redo2, Save, Trash2, Download, Upload } from "lucide-react";
import { Tooltip } from "./misc/Tooltip";
import { GenericModal } from "./GenericModal";
import { simpleExportKeymap } from "./keyboard/simpleExport";
import { importKeymapWithDialog, extractKeymapFromImport } from "./keyboard/simpleImport";

export interface AppHeaderProps {
  connectedDeviceLabel?: string;
  onSave?: () => void | Promise<void>;
  onDiscard?: () => void | Promise<void>;
  onUndo?: () => Promise<void>;
  onRedo?: () => Promise<void>;
  onResetSettings?: () => void | Promise<void>;
  onDisconnect?: () => void | Promise<void>;
  onImport?: (keymap: any) => void | Promise<void>;
  canUndo?: boolean;
  canRedo?: boolean;
}

export const AppHeader = ({
  connectedDeviceLabel,
  canRedo,
  canUndo,
  onRedo,
  onUndo,
  onSave,
  onDiscard,
  onDisconnect,
  onResetSettings,
  onImport,
}: AppHeaderProps) => {
  const [showSettingsReset, setShowSettingsReset] = useState(false);

  const lockState = useContext(LockStateContext);
  const connectionState = useContext(ConnectionContext);

  useEffect(() => {
    if (
      (!connectionState.conn ||
        lockState != LockState.ZMK_STUDIO_CORE_LOCK_STATE_UNLOCKED) &&
      showSettingsReset
    ) {
      setShowSettingsReset(false);
    }
  }, [lockState, showSettingsReset]);

  const showSettingsRef = useModalRef(showSettingsReset);
  const [unsaved, setUnsaved] = useConnectedDeviceData<boolean>(
    { keymap: { checkUnsavedChanges: true } },
    (r) => r.keymap?.checkUnsavedChanges
  );

  // Get keymap data for export
  const [keymap] = useConnectedDeviceData<any>(
    { keymap: { getKeymap: true } },
    (keymap) => {
      return keymap?.keymap?.getKeymap;
    },
    true
  );

  const [layouts] = useConnectedDeviceData<any>(
    { keymap: { getPhysicalLayouts: true } },
    (response) => response?.keymap?.getPhysicalLayouts?.layouts,
    true
  );

  const selectedLayoutIndex = 0;
  const [behaviors, setBehaviors] = useState<Record<number, any>>({});

  useEffect(() => {
    if (
      !connectionState.conn ||
      lockState != LockState.ZMK_STUDIO_CORE_LOCK_STATE_UNLOCKED
    ) {
      setBehaviors({});
      return;
    }

    async function fetchBehaviors() {
      setBehaviors({});

      if (!connectionState.conn) {
        return;
      }

      try {
        // Import the call_rpc function
        const { call_rpc } = await import("./rpc/logging");
        
        // Get list of all behaviors
        const get_behaviors = {
          behaviors: { listAllBehaviors: true },
          requestId: 0,
        };

        const behavior_list = await call_rpc(connectionState.conn, get_behaviors);
        const behavior_map: Record<number, any> = {};
        
        for (let behaviorId of behavior_list.behaviors?.listAllBehaviors?.behaviors || []) {
          const details_req = {
            behaviors: { getBehaviorDetails: { behaviorId } },
            requestId: 0,
          };
          const behavior_details = await call_rpc(connectionState.conn, details_req);
          const dets = behavior_details?.behaviors?.getBehaviorDetails;

          if (dets) {
            behavior_map[dets.id] = dets;
          }
        }

        setBehaviors(behavior_map);
      } catch (error) {
        console.error('Failed to fetch behaviors:', error);
      }
    }

    fetchBehaviors();
  }, [connectionState, lockState]);

  useSub("rpc_notification.keymap.unsavedChangesStatusChanged", (unsaved) =>
    setUnsaved(unsaved)
  );

  const handleSimpleExport = async () => {
    if (!keymap) return;
    
    try {
      await simpleExportKeymap(
        keymap,
        layouts,
        selectedLayoutIndex,
        behaviors,
        "zmk-keymap"
      );
    } catch (error) {
      console.error('Export failed:', error);
      // You could add a toast notification here if you have one
    }
  };

  const handleSimpleImport = async () => {
    try {
      const importData = await importKeymapWithDialog();
      const extractedKeymap = extractKeymapFromImport(importData);
      
      // Call the import callback if provided
      if (onImport) {
        await onImport(extractedKeymap);
      }
      
      console.log('Keymap imported successfully:', importData.metadata.name);
      // You could add a success toast notification here if you have one
    } catch (error) {
      console.error('Import failed:', error);
      // You could add an error toast notification here if you have one
    }
  };

  return (
    <header className="top-0 left-0 right-0 grid grid-cols-[1fr_auto_1fr] items-center justify-between h-10 max-w-full">
      <div className="flex px-3 items-center gap-1">
        <img src="/zmk.svg" alt="ZMK Logo" className="h-8 rounded" />
        <p>Studio</p>
      </div>
      <GenericModal ref={showSettingsRef} className="max-w-[50vw]">
        <h2 className="my-2 text-lg">Restore Stock Settings</h2>
        <div>
          <p>
            Settings reset will remove any customizations previously made in ZMK
            Studio and restore the stock keymap
          </p>
          <p>Continue?</p>
          <div className="flex justify-end my-2 gap-3">
            <Button
              className="rounded bg-base-200 hover:bg-base-300 px-3 py-2"
              onPress={() => setShowSettingsReset(false)}
            >
              Cancel
            </Button>
            <Button
              className="rounded bg-base-200 hover:bg-base-300 px-3 py-2"
              onPress={() => {
                setShowSettingsReset(false);
                onResetSettings?.();
              }}
            >
              Restore Stock Settings
            </Button>
          </div>
        </div>
      </GenericModal>
      <MenuTrigger>
        <Button
          className="text-center rac-disabled:opacity-0 hover:bg-base-300 transition-all duration-100 p-1 pl-2 rounded-lg"
          isDisabled={!connectedDeviceLabel}
        >
          {connectedDeviceLabel}
          <ChevronDown className="inline-block w-4" />
        </Button>
        <Popover>
          <Menu className="shadow-md rounded bg-base-100 text-base-content cursor-pointer overflow-hidden">
            <MenuItem
              className="px-2 py-1 hover:bg-base-200"
              onAction={onDisconnect}
            >
              Disconnect
            </MenuItem>
            <MenuItem
              className="px-2 py-1 hover:bg-base-200"
              onAction={() => setShowSettingsReset(true)}
            >
              Restore Stock Settings
            </MenuItem>
          </Menu>
        </Popover>
      </MenuTrigger>
      <div className="flex justify-end gap-1 px-2">
        {keymap && (
          <>
            <Tooltip label="Import Keymap">
              <Button
                className="flex items-center justify-center p-1.5 rounded enabled:hover:bg-base-300 disabled:opacity-50"
                onPress={handleSimpleImport}
              >
                <Upload className="inline-block w-4 mx-1" aria-label="Import" />
              </Button>
            </Tooltip>
            <Tooltip label="Export Keymap">
              <Button
                className="flex items-center justify-center p-1.5 rounded enabled:hover:bg-base-300 disabled:opacity-50"
                onPress={handleSimpleExport}
              >
                <Download className="inline-block w-4 mx-1" aria-label="Export" />
              </Button>
            </Tooltip>
          </>
        )}
        {onUndo && (
          <Tooltip label="Undo">
            <Button
              className="flex items-center justify-center p-1.5 rounded enabled:hover:bg-base-300 disabled:opacity-50"
              isDisabled={!canUndo}
              onPress={onUndo}
            >
              <Undo2 className="inline-block w-4 mx-1" aria-label="Undo" />
            </Button>
          </Tooltip>
        )}

        {onRedo && (
          <Tooltip label="Redo">
            <Button
              className="flex items-center justify-center p-1.5 rounded enabled:hover:bg-base-300 disabled:opacity-50"
              isDisabled={!canRedo}
              onPress={onRedo}
            >
              <Redo2 className="inline-block w-4 mx-1" aria-label="Redo" />
            </Button>
          </Tooltip>
        )}
        <Tooltip label="Save">
          <Button
            className="flex items-center justify-center p-1.5 rounded enabled:hover:bg-base-300 disabled:opacity-50"
            isDisabled={!unsaved}
            onPress={onSave}
          >
            <Save className="inline-block w-4 mx-1" aria-label="Save" />
          </Button>
        </Tooltip>
        <Tooltip label="Discard">
          <Button
            className="flex items-center justify-center p-1.5 rounded enabled:hover:bg-base-300 disabled:opacity-50"
            onPress={onDiscard}
            isDisabled={!unsaved}
          >
            <Trash2 className="inline-block w-4 mx-1" aria-label="Discard" />
          </Button>
        </Tooltip>
      </div>
      
    </header>
  );
};

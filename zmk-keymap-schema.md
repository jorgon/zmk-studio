# ZMK Studio Keymap Export/Import JSON Schema

## Overview

This document defines a comprehensive JSON schema for exporting and importing keymaps in ZMK Studio. The schema is designed to capture the complete keymap state while supporting version compatibility, validation, and future extensibility.

## Schema Design Principles

1. **Version Compatibility**: Support backward and forward compatibility through versioning
2. **Extensibility**: Allow for future additions without breaking existing implementations
3. **Validation**: Include comprehensive validation rules and constraints
4. **Human Readable**: Include metadata for better user experience
5. **Device Agnostic**: Support different devices with varying capabilities

## Core Schema Structure

### Root Object

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "ZMK Studio Keymap",
  "description": "A complete keymap definition for ZMK Studio",
  "type": "object",
  "required": ["format", "version", "metadata", "keymap"],
  "properties": {
    "format": {
      "type": "string",
      "const": "zmk-keymap",
      "description": "Format identifier for ZMK keymap files"
    },
    "version": {
      "type": "string",
      "pattern": "^\\d+\\.\\d+\\.\\d+$",
      "description": "Schema version following semantic versioning"
    },
    "metadata": { "$ref": "#/$defs/Metadata" },
    "keymap": { "$ref": "#/$defs/Keymap" },
    "behaviors": { "$ref": "#/$defs/BehaviorDefinitions" },
    "deviceInfo": { "$ref": "#/$defs/DeviceInfo" }
  },
  "additionalProperties": false
}
```

### Metadata Schema

```json
{
  "Metadata": {
    "type": "object",
    "required": ["name", "created"],
    "properties": {
      "name": {
        "type": "string",
        "minLength": 1,
        "maxLength": 100,
        "description": "Human-readable name for the keymap"
      },
      "description": {
        "type": "string",
        "maxLength": 500,
        "description": "Optional description of the keymap"
      },
      "author": {
        "type": "string",
        "maxLength": 100,
        "description": "Author of the keymap"
      },
      "created": {
        "type": "string",
        "format": "date-time",
        "description": "ISO 8601 timestamp when the keymap was created"
      },
      "modified": {
        "type": "string",
        "format": "date-time",
        "description": "ISO 8601 timestamp when the keymap was last modified"
      },
      "tags": {
        "type": "array",
        "items": {
          "type": "string",
          "minLength": 1,
          "maxLength": 50
        },
        "uniqueItems": true,
        "maxItems": 10,
        "description": "Optional tags for categorizing the keymap"
      },
      "exportOptions": {
        "type": "object",
        "properties": {
          "includeBehaviorDefinitions": {
            "type": "boolean",
            "default": true,
            "description": "Whether behavior definitions are included in the export"
          },
          "includeDeviceInfo": {
            "type": "boolean",
            "default": true,
            "description": "Whether device-specific information is included"
          },
          "partialExport": {
            "type": "boolean",
            "default": false,
            "description": "Whether this is a partial export (specific layers only)"
          },
          "exportedLayerIds": {
            "type": "array",
            "items": { "type": "integer" },
            "description": "List of layer IDs included in a partial export"
          }
        },
        "additionalProperties": false
      }
    },
    "additionalProperties": false
  }
}
```

### Physical Layout Schema

```json
{
  "PhysicalLayout": {
    "type": "object",
    "required": ["id", "name", "keys"],
    "properties": {
      "id": {
        "type": "string",
        "minLength": 1,
        "description": "Unique identifier for the physical layout"
      },
      "name": {
        "type": "string",
        "minLength": 1,
        "description": "Human-readable name of the layout"
      },
      "description": {
        "type": "string",
        "description": "Optional description of the layout"
      },
      "keys": {
        "type": "array",
        "items": { "$ref": "#/$defs/KeyPosition" },
        "minItems": 1,
        "description": "Array of key positions defining the physical layout"
      },
      "metadata": {
        "type": "object",
        "properties": {
          "source": {
            "type": "string",
            "description": "Source of the layout definition (e.g., device, custom)"
          },
          "version": {
            "type": "string",
            "description": "Version of the layout definition"
          }
        },
        "additionalProperties": true,
        "description": "Additional metadata about the layout"
      }
    },
    "additionalProperties": false
  },
  "KeyPosition": {
    "type": "object",
    "required": ["x", "y", "width", "height"],
    "properties": {
      "x": {
        "type": "number",
        "minimum": 0,
        "description": "X position in logical units (typically 0-100 per key)"
      },
      "y": {
        "type": "number",
        "minimum": 0,
        "description": "Y position in logical units (typically 0-100 per key)"
      },
      "width": {
        "type": "number",
        "minimum": 0.1,
        "description": "Width in logical units (typically 100 per 1U key)"
      },
      "height": {
        "type": "number",
        "minimum": 0.1,
        "description": "Height in logical units (typically 100 per 1U key)"
      },
      "r": {
        "type": "number",
        "description": "Rotation angle in degrees"
      },
      "rx": {
        "type": "number",
        "description": "Rotation point X coordinate"
      },
      "ry": {
        "type": "number",
        "description": "Rotation point Y coordinate"
      },
      "metadata": {
        "type": "object",
        "additionalProperties": true,
        "description": "Additional metadata about the key position"
      }
    },
    "additionalProperties": false
  }
}
```

### Behavior Binding Schema

```json
{
  "BehaviorBinding": {
    "type": "object",
    "required": ["behaviorId"],
    "properties": {
      "behaviorId": {
        "oneOf": [
          { "type": "integer" },
          { "type": "string" }
        ],
        "description": "ID of the behavior (can be numeric or string identifier)"
      },
      "behaviorName": {
        "type": "string",
        "description": "Human-readable name of the behavior for reference"
      },
      "parameters": {
        "type": "object",
        "properties": {
          "param1": {
            "oneOf": [
              { "type": "integer" },
              { "type": "string" },
              { "type": "null" }
            ],
            "description": "First parameter for the behavior"
          },
          "param2": {
            "oneOf": [
              { "type": "integer" },
              { "type": "string" },
              { "type": "null" }
            ],
            "description": "Second parameter for the behavior"
          },
          "param3": {
            "oneOf": [
              { "type": "integer" },
              { "type": "string" },
              { "type": "null" }
            ],
            "description": "Third parameter for the behavior (for future extensibility)"
          }
        },
        "additionalProperties": false,
        "description": "Parameters for the behavior"
      },
      "metadata": {
        "type": "object",
        "properties": {
          "displayName": {
            "type": "string",
            "description": "Display name for this specific binding"
          },
          "notes": {
            "type": "string",
            "description": "User notes about this binding"
          }
        },
        "additionalProperties": true,
        "description": "Additional metadata about the binding"
      }
    },
    "additionalProperties": false
  }
}
```

### Layer Schema

```json
{
  "Layer": {
    "type": "object",
    "required": ["id"],
    "properties": {
      "id": {
        "type": "integer",
        "description": "Unique identifier for the layer (arbitrary number)"
      },
      "name": {
        "type": "string",
        "maxLength": 50,
        "description": "Optional human-readable name for the layer"
      },
      "description": {
        "type": "string",
        "maxLength": 200,
        "description": "Optional description of the layer's purpose"
      },
      "order": {
        "type": "integer",
        "minimum": 0,
        "description": "Display order for the layer (0-based)"
      },
      "bindings": {
        "type": "array",
        "items": { "$ref": "#/$defs/BehaviorBinding" },
        "description": "Array of behavior bindings indexed by physical key position"
      },
      "metadata": {
        "type": "object",
        "properties": {
          "default": {
            "type": "boolean",
            "description": "Whether this is the default active layer"
          },
          "hidden": {
            "type": "boolean",
            "description": "Whether this layer should be hidden from UI"
          },
          "readOnly": {
            "type": "boolean",
            "description": "Whether this layer is read-only"
          }
        },
        "additionalProperties": true,
        "description": "Additional metadata about the layer"
      }
    },
    "additionalProperties": false
  }
}
```

### Keymap Schema

```json
{
  "Keymap": {
    "type": "object",
    "required": ["layers"],
    "properties": {
      "layers": {
        "type": "array",
        "items": { "$ref": "#/$defs/Layer" },
        "minItems": 1,
        "description": "Array of layers in the keymap"
      },
      "activePhysicalLayout": {
        "type": "string",
        "description": "ID of the currently active physical layout"
      },
      "availablePhysicalLayouts": {
        "type": "array",
        "items": { "type": "string" },
        "description": "List of available physical layout IDs"
      },
      "settings": {
        "type": "object",
        "properties": {
          "defaultLayer": {
            "type": "integer",
            "description": "ID of the default layer to activate"
          },
          "holdTapPreferred": {
            "type": "string",
            "enum": ["hold", "tap"],
            "description": "Default preference for hold-tap behaviors"
          }
        },
        "additionalProperties": true,
        "description": "Keymap-wide settings"
      },
      "metadata": {
        "type": "object",
        "additionalProperties": true,
        "description": "Additional metadata about the keymap"
      }
    },
    "additionalProperties": false
  }
}
```

### Behavior Definitions Schema

```json
{
  "BehaviorDefinitions": {
    "type": "object",
    "description": "Optional behavior definitions for reference and mapping",
    "properties": {
      "version": {
        "type": "string",
        "description": "Version of the behavior definitions"
      },
      "behaviors": {
        "type": "object",
        "patternProperties": {
          "^[0-9]+$|^[a-zA-Z][a-zA-Z0-9_]*$": {
            "$ref": "#/$defs/BehaviorDefinition"
          }
        },
        "description": "Map of behavior IDs to definitions"
      },
      "idMappings": {
        "type": "object",
        "patternProperties": {
          "^[0-9]+$|^[a-zA-Z][a-zA-Z0-9_]*$": {
            "type": "object",
            "properties": {
              "legacyId": {
                "oneOf": [
                  { "type": "integer" },
                  { "type": "string" }
                ]
              },
              "currentId": {
                "oneOf": [
                  { "type": "integer" },
                  { "type": "string" }
                ]
              },
              "mappingReason": {
                "type": "string"
              }
            }
          }
        },
        "description": "ID mappings for backward compatibility"
      }
    },
    "additionalProperties": false
  },
  "BehaviorDefinition": {
    "type": "object",
    "required": ["name"],
    "properties": {
      "name": {
        "type": "string",
        "description": "Human-readable name of the behavior"
      },
      "description": {
        "type": "string",
        "description": "Description of what the behavior does"
      },
      "category": {
        "type": "string",
        "description": "Category of the behavior (e.g., 'keycode', 'mod-tap', 'macro')"
      },
      "parameters": {
        "type": "array",
        "items": { "$ref": "#/$defs/BehaviorParameter" },
        "description": "Parameter definitions for this behavior"
      },
      "deprecated": {
        "type": "boolean",
        "description": "Whether this behavior is deprecated"
      },
      "deprecatedInFavorOf": {
        "type": "string",
        "description": "ID of the behavior that replaces this deprecated one"
      }
    },
    "additionalProperties": true
  },
  "BehaviorParameter": {
    "type": "object",
    "properties": {
      "name": {
        "type": "string",
        "description": "Name of the parameter"
      },
      "type": {
        "type": "string",
        "enum": ["integer", "string", "layer-id", "keycode", "enum"],
        "description": "Type of the parameter"
      },
      "required": {
        "type": "boolean",
        "description": "Whether this parameter is required"
      },
      "defaultValue": {
        "description": "Default value for the parameter"
      },
      "minValue": {
        "type": "number",
        "description": "Minimum value for numeric parameters"
      },
      "maxValue": {
        "type": "number",
        "description": "Maximum value for numeric parameters"
      },
      "enumValues": {
        "type": "array",
        "items": { "type": "string" },
        "description": "Possible values for enum parameters"
      }
    },
    "additionalProperties": false
  }
}
```

### Device Information Schema

```json
{
  "DeviceInfo": {
    "type": "object",
    "description": "Optional device-specific information",
    "properties": {
      "deviceId": {
        "type": "string",
        "description": "Unique identifier for the device"
      },
      "deviceName": {
        "type": "string",
        "description": "Human-readable name of the device"
      },
      "manufacturer": {
        "type": "string",
        "description": "Device manufacturer"
      },
      "firmwareVersion": {
        "type": "string",
        "description": "Firmware version the keymap was created for"
      },
      "zmkVersion": {
        "type": "string",
        "description": "ZMK version the keymap is compatible with"
      },
      "capabilities": {
        "type": "object",
        "properties": {
          "maxLayers": {
            "type": "integer",
            "minimum": 1,
            "description": "Maximum number of layers supported"
          },
          "maxKeys": {
            "type": "integer",
            "minimum": 1,
            "description": "Maximum number of physical keys"
          },
          "supportedBehaviors": {
            "type": "array",
            "items": {
              "oneOf": [
                { "type": "integer" },
                { "type": "string" }
              ]
            },
            "description": "List of supported behavior IDs"
          }
        },
        "additionalProperties": true,
        "description": "Device capabilities and constraints"
      }
    },
    "additionalProperties": false
  }
}
```

## Validation Rules and Constraints

### Cross-Field Validation

1. **Layer ID Uniqueness**: All layer IDs within a keymap must be unique
2. **Binding Array Length**: The length of bindings array should match the number of keys in the physical layout
3. **Behavior ID References**: All behavior IDs in bindings should either be defined in the behaviors section or be valid for the target device
4. **Layer Order Consistency**: If order is specified, it should be unique across layers
5. **Physical Layout Reference**: activePhysicalLayout should reference a valid layout ID

### Semantic Validation

1. **Parameter Validation**: Behavior parameters should match the expected types and ranges
2. **Layer ID Range**: Layer IDs should be within the device's supported range
3. **Date Consistency**: Modified timestamp should be after or equal to created timestamp
4. **Partial Export Validation**: If partialExport is true, exportedLayerIds should be specified and valid

## Example JSON Exports

### Simple Example - Basic 2-Layer Keymap

```json
{
  "format": "zmk-keymap",
  "version": "1.0.0",
  "metadata": {
    "name": "My Simple Keymap",
    "description": "A basic 2-layer keymap for testing",
    "author": "John Doe",
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-20T14:45:00Z",
    "tags": ["simple", "test"],
    "exportOptions": {
      "includeBehaviorDefinitions": true,
      "includeDeviceInfo": false,
      "partialExport": false
    }
  },
  "keymap": {
    "layers": [
      {
        "id": 0,
        "name": "Base",
        "order": 0,
        "bindings": [
          {
            "behaviorId": 1,
            "behaviorName": "Key Press",
            "parameters": {
              "param1": 4,
              "param2": 0
            }
          },
          {
            "behaviorId": 1,
            "behaviorName": "Key Press",
            "parameters": {
              "param1": 5,
              "param2": 0
            }
          }
        ]
      },
      {
        "id": 1,
        "name": "Symbols",
        "order": 1,
        "bindings": [
          {
            "behaviorId": 1,
            "behaviorName": "Key Press",
            "parameters": {
              "param1": 100,
              "param2": 0
            }
          },
          {
            "behaviorId": 1,
            "behaviorName": "Key Press",
            "parameters": {
              "param1": 101,
              "param2": 0
            }
          }
        ]
      }
    ],
    "activePhysicalLayout": "standard-60",
    "settings": {
      "defaultLayer": 0
    }
  },
  "behaviors": {
    "version": "1.0.0",
    "behaviors": {
      "1": {
        "name": "Key Press",
        "description": "Sends a keycode when pressed",
        "category": "keycode",
        "parameters": [
          {
            "name": "Usage Page",
            "type": "integer",
            "required": true
          },
          {
            "name": "Usage ID",
            "type": "integer",
            "required": true
          }
        ]
      }
    }
  }
}
```

### Complex Example - Advanced Keymap with Multiple Features

```json
{
  "format": "zmk-keymap",
  "version": "1.0.0",
  "metadata": {
    "name": "Advanced Programming Keyboard",
    "description": "A comprehensive keymap for programming with layers, macros, and custom behaviors",
    "author": "Jane Smith",
    "created": "2024-01-10T09:00:00Z",
    "modified": "2024-01-25T16:30:00Z",
    "tags": ["programming", "advanced", "macros"],
    "exportOptions": {
      "includeBehaviorDefinitions": true,
      "includeDeviceInfo": true,
      "partialExport": false
    }
  },
  "keymap": {
    "layers": [
      {
        "id": 0,
        "name": "QWERTY",
        "description": "Standard QWERTY layout",
        "order": 0,
        "bindings": [
          {
            "behaviorId": "kp",
            "behaviorName": "Key Press",
            "parameters": {
              "param1": 4,
              "param2": 4
            },
            "metadata": {
              "displayName": "A"
            }
          },
          {
            "behaviorId": "mt",
            "behaviorName": "Mod-Tap",
            "parameters": {
              "param1": 2,
              "param2": 4,
              "param3": 225
            },
            "metadata": {
              "displayName": "Ctrl+A",
              "notes": "Hold for Ctrl, tap for A"
            }
          },
          {
            "behaviorId": "mo",
            "behaviorName": "Momentary Layer",
            "parameters": {
              "param1": 1
            },
            "metadata": {
              "displayName": "Sym"
            }
          }
        ],
        "metadata": {
          "default": true
        }
      },
      {
        "id": 1,
        "name": "Symbols",
        "description": "Symbol and punctuation layer",
        "order": 1,
        "bindings": [
          {
            "behaviorId": "kp",
            "behaviorName": "Key Press",
            "parameters": {
              "param1": 4,
              "param2": 34
            },
            "metadata": {
              "displayName": "!"
            }
          },
          {
            "behaviorId": "kp",
            "behaviorName": "Key Press",
            "parameters": {
              "param1": 4,
              "param2": 35
            },
            "metadata": {
              "displayName": "@"
            }
          }
        ]
      },
      {
        "id": 2,
        "name": "Navigation",
        "description": "Navigation and media controls",
        "order": 2,
        "bindings": [
          {
            "behaviorId": "kp",
            "behaviorName": "Key Press",
            "parameters": {
              "param1": 1,
              "param2": 224
            },
            "metadata": {
              "displayName": "Left"
            }
          },
          {
            "behaviorId": "mc",
            "behaviorName": "Macro",
            "parameters": {
              "param1": "git_commit"
            },
            "metadata": {
              "displayName": "Git Commit",
              "notes": "Runs git commit command"
            }
          }
        ]
      }
    ],
    "activePhysicalLayout": "split-34",
    "availablePhysicalLayouts": ["split-34", "standard-60"],
    "settings": {
      "defaultLayer": 0,
      "holdTapPreferred": "hold"
    }
  },
  "behaviors": {
    "version": "1.2.0",
    "behaviors": {
      "kp": {
        "name": "Key Press",
        "description": "Sends a keycode when pressed",
        "category": "keycode",
        "parameters": [
          {
            "name": "Usage Page",
            "type": "integer",
            "required": true,
            "minValue": 0,
            "maxValue": 255
          },
          {
            "name": "Usage ID",
            "type": "integer",
            "required": true,
            "minValue": 0,
            "maxValue": 255
          }
        ]
      },
      "mt": {
        "name": "Mod-Tap",
        "description": "Sends modifier when held, keycode when tapped",
        "category": "mod-tap",
        "parameters": [
          {
            "name": "Modifiers",
            "type": "integer",
            "required": true
          },
          {
            "name": "Usage Page",
            "type": "integer",
            "required": true
          },
          {
            "name": "Usage ID",
            "type": "integer",
            "required": true
          }
        ]
      },
      "mo": {
        "name": "Momentary Layer",
        "description": "Activates layer when held",
        "category": "layer",
        "parameters": [
          {
            "name": "Layer",
            "type": "layer-id",
            "required": true
          }
        ]
      },
      "mc": {
        "name": "Macro",
        "description": "Executes a predefined sequence of actions",
        "category": "macro",
        "parameters": [
          {
            "name": "Macro ID",
            "type": "string",
            "required": true
          }
        ]
      }
    },
    "idMappings": {
      "1": {
        "legacyId": 1,
        "currentId": "kp",
        "mappingReason": "Migrated to string identifiers in v1.2.0"
      },
      "2": {
        "legacyId": 2,
        "currentId": "mt",
        "mappingReason": "Migrated to string identifiers in v1.2.0"
      }
    }
  },
  "deviceInfo": {
    "deviceId": "crkbd-rev1",
    "deviceName": "Corne Keyboard",
    "manufacturer": "Foostan",
    "firmwareVersion": "1.0.0",
    "zmkVersion": "3.2.0",
    "capabilities": {
      "maxLayers": 16,
      "maxKeys": 34,
      "supportedBehaviors": ["kp", "mt", "mo", "mc", "lt", "to"]
    }
  }
}
```

## Import Validation and Error Handling Strategy

### Validation Phases

1. **Schema Validation**
   - Validate against JSON Schema using standard validators
   - Check required fields and data types
   - Validate format constraints (dates, version patterns)

2. **Semantic Validation**
   - Validate cross-field dependencies
   - Check behavior ID references
   - Validate parameter ranges and types
   - Check layer ID uniqueness

3. **Device Compatibility Validation**
   - Verify device capabilities match keymap requirements
   - Check if all behaviors are supported by target device
   - Validate physical layout compatibility
   - Check layer count limits

4. **Migration Validation**
   - Apply behavior ID mappings for backward compatibility
   - Handle deprecated behaviors
   - Validate version compatibility

### Error Handling

1. **Error Categories**
   - **Fatal Errors**: Schema violations, missing required data
   - **Warning Errors**: Deprecated features, potential compatibility issues
   - **Info Messages**: Successful migrations, applied transformations

2. **Error Reporting Format**
```json
{
  "validationResult": "error|warning|success",
  "errors": [
    {
      "severity": "fatal|warning|info",
      "code": "SCHEMA_INVALID|BEHAVIOR_NOT_FOUND|LAYER_ID_DUPLICATE",
      "message": "Human-readable error message",
      "path": "JSON path to error location",
      "suggestion": "Optional suggestion for fixing the error"
    }
  ],
  "migrations": [
    {
      "type": "behavior_id_mapping",
      "description": "Mapped legacy behavior ID 1 to 'kp'",
      "affectedPaths": ["keymap.layers[0].bindings[0].behaviorId"]
    }
  ]
}
```

## Backward/Forward Compatibility Strategy

### Version Management

1. **Semantic Versioning**: Use semantic versioning for the schema format
2. **Compatibility Matrix**: Maintain a compatibility matrix between schema versions
3. **Migration Paths**: Define clear migration paths between versions

### Compatibility Features

1. **Behavior ID Mapping**
   - Include idMappings section for legacy behavior IDs
   - Support both numeric and string behavior identifiers
   - Provide automatic migration during import

2. **Optional Fields**
   - New fields are always optional with sensible defaults
   - Missing fields in older versions are handled gracefully

3. **Extensibility Points**
   - Use additionalProperties: true in metadata sections
   - Provide vendor-specific extension areas
   - Support custom behavior parameters

4. **Deprecation Handling**
   - Mark deprecated behaviors with clear migration paths
   - Provide warnings for deprecated features
   - Maintain backward compatibility for at least one major version

### Future Extensibility

1. **New Behavior Types**
   - Schema supports arbitrary behavior parameters
   - New behavior categories can be added without breaking changes

2. **Advanced Features**
   - Conditional bindings based on time or state
   - Complex macro definitions
   - Dynamic layer switching

3. **Device Integration**
   - Support for device-specific features
   - Vendor-defined extensions
   - Custom physical layout definitions

## Implementation Recommendations

1. **Validation Library**: Use a robust JSON Schema validator (e.g., Ajv for JavaScript)
2. **Migration Engine**: Implement a migration engine for handling version upgrades
3. **Error UI**: Provide clear, actionable error messages in the UI
4. **Testing**: Create comprehensive test suites with valid and invalid examples
5. **Documentation**: Maintain detailed documentation for each schema version

This schema provides a comprehensive foundation for ZMK Studio's keymap export/import functionality while ensuring compatibility, validation, and future extensibility.
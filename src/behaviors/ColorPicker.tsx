import React, { useState } from "react";

interface ColorPickerProps {
  selectedColor?: string;
  onColorChanged: (color: string) => void;
  label?: string;
}

const predefinedColors = [
  "#000000", // Black
  "#FFFFFF", // White
  "#FF0000", // Red
  "#00FF00", // Green
  "#0000FF", // Blue
  "#FFFF00", // Yellow
  "#FF00FF", // Magenta
  "#00FFFF", // Cyan
  "#FFA500", // Orange
  "#800080", // Purple
  "#FFC0CB", // Pink
  "#A52A2A", // Brown
  "#808080", // Gray
  "#90EE90", // Light Green
  "#87CEEB", // Sky Blue
  "#FFD700", // Gold
];

export const ColorPicker = ({
  selectedColor = "#000000",
  onColorChanged,
  label = "Color",
}: ColorPickerProps) => {
  const [customColor, setCustomColor] = useState(selectedColor);

  const handleColorSelect = (color: string) => {
    setCustomColor(color);
    onColorChanged(color);
  };

  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value;
    setCustomColor(color);
    onColorChanged(color);
  };

  return (
    <div className="flex flex-col gap-2">
      <label>{label}:</label>
      <div className="grid grid-cols-8 gap-1">
        {predefinedColors.map((color) => (
          <button
            key={color}
            className={`w-8 h-8 rounded border-2 transition-all hover:scale-110 ${
              selectedColor === color ? "border-primary" : "border-gray-300"
            }`}
            style={{ backgroundColor: color }}
            onClick={() => handleColorSelect(color)}
            aria-label={`Select color ${color}`}
          />
        ))}
      </div>
      <div className="flex items-center gap-2">
        <label className="text-sm">Custom:</label>
        <input
          type="color"
          value={customColor}
          onChange={handleCustomColorChange}
          className="w-16 h-8 border rounded cursor-pointer"
        />
        <input
          type="text"
          value={customColor}
          onChange={handleCustomColorChange}
          className="flex-1 h-8 px-2 border rounded text-sm"
          placeholder="#000000"
        />
      </div>
    </div>
  );
};
import React, { useEffect, useState } from 'react';
import { PALETTE_PRESETS } from '../utils/colors';

interface PaletteProps {
  currentColor: string;
  setCurrentColor: (color: string) => void;
  recentColors: string[];
}

// Helper functions for conversions
function hslToHex(h: number, s: number, l: number): string {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  // Strip # if present
  hex = hex.replace(/^#/, '');
  
  // Handle shorthand e.g. "03f"
  if (hex.length === 3) {
    hex = hex.split('').map(c => c + c).join('');
  }
  
  const r = parseInt(hex.slice(0, 2), 16) / 255;
  const g = parseInt(hex.slice(2, 4), 16) / 255;
  const b = parseInt(hex.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360) || 0,
    s: Math.round(s * 100) || 0,
    l: Math.round(l * 100) || 0
  };
}

export const Palette: React.FC<PaletteProps> = ({
  currentColor,
  setCurrentColor,
  recentColors,
}) => {
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const activePreset = PALETTE_PRESETS[selectedPresetIndex];

  // Sliders state
  const [h, setH] = useState(330);
  const [s, setS] = useState(100);
  const [l, setL] = useState(50);

  // Sync sliders when currentColor changes externally (e.g. from picker/eyedropper)
  useEffect(() => {
    if (currentColor.startsWith('#')) {
      try {
        const hsl = hexToHsl(currentColor);
        setH(hsl.h);
        setS(hsl.s);
        setL(hsl.l);
      } catch (err) {
        console.error('Error parsing hex to hsl', err);
      }
    }
  }, [currentColor]);

  const handleSliderChange = (type: 'h' | 's' | 'l', val: number) => {
    let nextH = h;
    let nextS = s;
    let nextL = l;

    if (type === 'h') { nextH = val; setH(val); }
    if (type === 's') { nextS = val; setS(val); }
    if (type === 'l') { nextL = val; setL(val); }

    const hex = hslToHex(nextH, nextS, nextL);
    setCurrentColor(hex);
  };

  return (
    <div className="sidebar glass-panel">
      <div className="panel-header">
        <h3 className="panel-title">Palette</h3>
      </div>

      <div className="panel-content">
        {/* Preset Dropdown */}
        <div className="settings-group">
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Presets</label>
          <select
            className="preset-selector"
            value={selectedPresetIndex}
            onChange={(e) => setSelectedPresetIndex(Number(e.target.value))}
          >
            {PALETTE_PRESETS.map((preset, idx) => (
              <option key={preset.name} value={idx}>
                {preset.name}
              </option>
            ))}
          </select>
        </div>

        {/* Preset Colors Grid */}
        <div className="palette-grid">
          {activePreset.colors.map((color) => (
            <button
              key={color}
              className={`color-swatch ${currentColor.toLowerCase() === color.toLowerCase() ? 'active' : ''}`}
              style={{ backgroundColor: color }}
              onClick={() => setCurrentColor(color)}
              title={color}
            />
          ))}
        </div>

        <hr style={{ border: '0', borderTop: '1px solid var(--border-subtle)', margin: '0.25rem 0' }} />

        {/* Custom Color HSL sliders */}
        <div className="custom-picker-container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
            <div 
              style={{ 
                width: '2.5rem', 
                height: '2.5rem', 
                borderRadius: '6px', 
                backgroundColor: currentColor,
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: `0 0 10px ${currentColor}33`
              }} 
            />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Current Hex</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: 'var(--neon-cyan)', fontWeight: 600 }}>
                {currentColor.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Hue */}
          <div className="slider-group">
            <div className="slider-label">
              <span>Hue</span>
              <span>{h}°</span>
            </div>
            <input
              type="range"
              min="0"
              max="360"
              value={h}
              onChange={(e) => handleSliderChange('h', Number(e.target.value))}
              className="custom-slider"
              style={{
                background: 'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)'
              }}
            />
          </div>

          {/* Saturation */}
          <div className="slider-group">
            <div className="slider-label">
              <span>Saturation</span>
              <span>{s}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={s}
              onChange={(e) => handleSliderChange('s', Number(e.target.value))}
              className="custom-slider"
              style={{
                background: `linear-gradient(to right, ${hslToHex(h, 0, 50)} 0%, ${hslToHex(h, 100, 50)} 100%)`
              }}
            />
          </div>

          {/* Lightness */}
          <div className="slider-group">
            <div className="slider-label">
              <span>Lightness</span>
              <span>{l}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={l}
              onChange={(e) => handleSliderChange('l', Number(e.target.value))}
              className="custom-slider"
              style={{
                background: `linear-gradient(to right, #000 0%, ${hslToHex(h, s, 50)} 50%, #fff 100%)`
              }}
            />
          </div>
        </div>

        {/* Recently Used Colors */}
        {recentColors.length > 0 && (
          <div className="settings-group" style={{ marginTop: 'auto' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' }}>
              Recently Used
            </label>
            <div className="palette-grid">
              {recentColors.map((color, idx) => (
                <button
                  key={`${color}-${idx}`}
                  className={`color-swatch ${currentColor.toLowerCase() === color.toLowerCase() ? 'active' : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setCurrentColor(color)}
                  title={color}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

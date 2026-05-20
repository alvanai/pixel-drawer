import React from 'react';
import { 
  Pencil, 
  Eraser, 
  PaintBucket, 
  Pipette, 
  Grid, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  RotateCw, 
  Trash2,
  Split
} from 'lucide-react';

export type ToolType = 'pencil' | 'eraser' | 'bucket' | 'picker';

interface ToolbarProps {
  selectedTool: ToolType;
  setSelectedTool: (tool: ToolType) => void;
  brushSize: number;
  setBrushSize: (size: number) => void;
  showGrid: boolean;
  setShowGrid: (show: boolean) => void;
  zoom: number;
  setZoom: (zoom: number | ((z: number) => number)) => void;
  symmetryX: boolean;
  setSymmetryX: (sym: boolean) => void;
  symmetryY: boolean;
  setSymmetryY: (sym: boolean) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  clearCanvas: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  selectedTool,
  setSelectedTool,
  brushSize,
  setBrushSize,
  showGrid,
  setShowGrid,
  setZoom,
  symmetryX,
  setSymmetryX,
  symmetryY,
  setSymmetryY,
  undo,
  redo,
  canUndo,
  canRedo,
  clearCanvas,
}) => {
  const tools = [
    { id: 'pencil' as ToolType, label: 'Pencil', icon: Pencil, shortcut: 'P' },
    { id: 'eraser' as ToolType, label: 'Eraser', icon: Eraser, shortcut: 'E' },
    { id: 'bucket' as ToolType, label: 'Fill Bucket', icon: PaintBucket, shortcut: 'G' },
    { id: 'picker' as ToolType, label: 'Color Picker', icon: Pipette, shortcut: 'I' },
  ];

  return (
    <div className="sidebar-narrow glass-panel">
      {/* Tools Section */}
      <div className="settings-group" style={{ width: '100%', padding: '0 0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Tools</span>
        {tools.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              className={`btn btn-icon-only ${selectedTool === t.id ? 'btn-active' : ''}`}
              onClick={() => setSelectedTool(t.id)}
              title={`${t.label} (${t.shortcut})`}
            >
              <Icon size={18} />
            </button>
          );
        })}
      </div>

      <hr style={{ width: '80%', border: '0', borderTop: '1px solid var(--border-subtle)', margin: '0.25rem 0' }} />

      {/* Brush Size Section */}
      <div className="settings-group" style={{ width: '100%', padding: '0 0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Size</span>
        {[1, 2, 3, 4].map((size) => (
          <button
            key={size}
            className={`btn btn-icon-only ${brushSize === size ? 'btn-active' : ''}`}
            onClick={() => setBrushSize(size)}
            style={{ position: 'relative', fontSize: '0.75rem', fontWeight: 600 }}
            title={`Brush size ${size}px`}
          >
            <div 
              style={{ 
                width: `${size * 3}px`, 
                height: `${size * 3}px`, 
                borderRadius: '50%', 
                backgroundColor: brushSize === size ? 'var(--bg-main)' : 'var(--text-primary)',
                boxShadow: brushSize === size ? 'none' : '0 0 2px rgba(255,255,255,0.5)'
              }} 
            />
          </button>
        ))}
      </div>

      <hr style={{ width: '80%', border: '0', borderTop: '1px solid var(--border-subtle)', margin: '0.25rem 0' }} />

      {/* View Options */}
      <div className="settings-group" style={{ width: '100%', padding: '0 0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>View</span>
        
        {/* Toggle Grid */}
        <button
          className={`btn btn-icon-only ${showGrid ? 'btn-active' : ''}`}
          onClick={() => setShowGrid(!showGrid)}
          title="Toggle Grid Lines"
        >
          <Grid size={18} />
        </button>

        {/* Zoom In */}
        <button
          className="btn btn-icon-only"
          onClick={() => setZoom((z) => Math.min(30, z + 2))}
          title="Zoom In"
        >
          <ZoomIn size={18} />
        </button>

        {/* Zoom Out */}
        <button
          className="btn btn-icon-only"
          onClick={() => setZoom((z) => Math.max(2, z - 2))}
          title="Zoom Out"
        >
          <ZoomOut size={18} />
        </button>
      </div>

      <hr style={{ width: '80%', border: '0', borderTop: '1px solid var(--border-subtle)', margin: '0.25rem 0' }} />

      {/* Symmetry / Guides */}
      <div className="settings-group" style={{ width: '100%', padding: '0 0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Guides</span>
        
        <button
          className={`btn btn-icon-only ${symmetryX ? 'btn-active' : ''}`}
          onClick={() => setSymmetryX(!symmetryX)}
          title="Horizontal Symmetry (X)"
          style={{ display: 'flex', gap: '2px' }}
        >
          <Split size={18} style={{ transform: 'rotate(90deg)' }} />
        </button>

        <button
          className={`btn btn-icon-only ${symmetryY ? 'btn-active' : ''}`}
          onClick={() => setSymmetryY(!symmetryY)}
          title="Vertical Symmetry (Y)"
        >
          <Split size={18} />
        </button>
      </div>

      <hr style={{ width: '80%', border: '0', borderTop: '1px solid var(--border-subtle)', margin: '0.25rem 0' }} />

      {/* History */}
      <div className="settings-group" style={{ width: '100%', padding: '0 0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem', marginTop: 'auto', marginBottom: '0.5rem' }}>
        <button
          className="btn btn-icon-only"
          onClick={undo}
          disabled={!canUndo}
          style={{ opacity: canUndo ? 1 : 0.4, cursor: canUndo ? 'pointer' : 'not-allowed' }}
          title="Undo (Ctrl+Z)"
        >
          <RotateCcw size={18} />
        </button>

        <button
          className="btn btn-icon-only"
          onClick={redo}
          disabled={!canRedo}
          style={{ opacity: canRedo ? 1 : 0.4, cursor: canRedo ? 'pointer' : 'not-allowed' }}
          title="Redo (Ctrl+Y)"
        >
          <RotateCw size={18} />
        </button>

        <button
          className="btn btn-icon-only"
          onClick={clearCanvas}
          title="Clear Frame"
          style={{ border: '1px solid rgba(255, 42, 133, 0.3)', color: 'rgba(255, 42, 133, 0.9)' }}
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

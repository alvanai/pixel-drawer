import React, { useState, useRef } from 'react';
import { Download, Upload, X, FileText, Image, Grid } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  frames: string[][];
  currentFrameIndex: number;
  width: number;
  height: number;
  fps: number;
  onImportProject: (data: { width: number; height: number; frames: string[][]; fps: number }) => void;
  showNotification: (msg: string) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  frames,
  currentFrameIndex,
  width,
  height,
  fps,
  onImportProject,
  showNotification,
}) => {
  const [scale, setScale] = useState(16); // Default 16x upscale for sharp viewing
  const [activeTab, setActiveTab] = useState<'png' | 'spritesheet' | 'json'>('png');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const scales = [1, 2, 4, 8, 16, 32];

  // 1. Export Active Frame PNG
  const exportPNG = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;

    const currentFrame = frames[currentFrameIndex];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const color = currentFrame[y * width + x];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x * scale, y * scale, scale, scale);
        }
      }
    }

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `pixel-art-frame-${currentFrameIndex + 1}-${scale}x.png`;
    a.click();
    showNotification(`Exported Frame ${currentFrameIndex + 1} at ${scale}x!`);
    onClose();
  };

  // 2. Export Sprite Sheet
  const exportSpriteSheet = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width * frames.length * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;

    frames.forEach((frame, frameIdx) => {
      const startX = frameIdx * width * scale;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const color = frame[y * width + x];
          if (color) {
            ctx.fillStyle = color;
            ctx.fillRect(startX + x * scale, y * scale, scale, scale);
          }
        }
      }
    });

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `pixel-art-spritesheet-${frames.length}-frames-${scale}x.png`;
    a.click();
    showNotification(`Exported sprite sheet with ${frames.length} frames!`);
    onClose();
  };

  // 3. Export Project JSON
  const exportJSON = () => {
    const data = {
      version: '1.0',
      width,
      height,
      fps,
      frames,
    };
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `pixel-art-project-${width}x${height}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Project JSON file downloaded!');
    onClose();
  };

  // 4. Import Project JSON
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (
          typeof json.width === 'number' &&
          typeof json.height === 'number' &&
          Array.isArray(json.frames)
        ) {
          onImportProject({
            width: json.width,
            height: json.height,
            frames: json.frames,
            fps: json.fps || 8,
          });
          showNotification('Project loaded successfully!');
          onClose();
        } else {
          alert('Invalid project format. Missing required fields.');
        }
      } catch (err) {
        alert('Failed to parse file. Ensure it is a valid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="panel-header">
          <h3 className="panel-title" style={{ color: 'var(--neon-pink)', fontWeight: 700 }}>
            Share & Backup
          </h3>
          <button 
            className="btn btn-icon-only" 
            onClick={onClose}
            style={{ width: '2rem', height: '2rem', border: 'none', background: 'transparent' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-subtle)', background: 'rgba(0, 0, 0, 0.2)' }}>
          <button
            className={`btn`}
            onClick={() => setActiveTab('png')}
            style={{
              flex: 1,
              borderRadius: 0,
              border: 'none',
              background: activeTab === 'png' ? 'var(--bg-panel-solid)' : 'transparent',
              color: activeTab === 'png' ? 'var(--neon-cyan)' : 'var(--text-muted)',
              borderBottom: activeTab === 'png' ? '2px solid var(--neon-cyan)' : 'none',
            }}
          >
            <Image size={14} />
            <span>Frame PNG</span>
          </button>
          
          <button
            className={`btn`}
            onClick={() => setActiveTab('spritesheet')}
            style={{
              flex: 1,
              borderRadius: 0,
              border: 'none',
              background: activeTab === 'spritesheet' ? 'var(--bg-panel-solid)' : 'transparent',
              color: activeTab === 'spritesheet' ? 'var(--neon-cyan)' : 'var(--text-muted)',
              borderBottom: activeTab === 'spritesheet' ? '2px solid var(--neon-cyan)' : 'none',
            }}
          >
            <Grid size={14} />
            <span>Sprite Sheet</span>
          </button>

          <button
            className={`btn`}
            onClick={() => setActiveTab('json')}
            style={{
              flex: 1,
              borderRadius: 0,
              border: 'none',
              background: activeTab === 'json' ? 'var(--bg-panel-solid)' : 'transparent',
              color: activeTab === 'json' ? 'var(--neon-cyan)' : 'var(--text-muted)',
              borderBottom: activeTab === 'json' ? '2px solid var(--neon-cyan)' : 'none',
            }}
          >
            <FileText size={14} />
            <span>Project File</span>
          </button>
        </div>

        {/* Content */}
        <div className="panel-content" style={{ padding: '1.5rem', gap: '1.25rem' }}>
          {/* PNG & Sprite Sheet Scaling options */}
          {(activeTab === 'png' || activeTab === 'spritesheet') && (
            <div className="settings-group">
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
                Upscale Factor (for crisp pixel rendering)
              </label>
              <div className="export-grid">
                {scales.map((s) => (
                  <button
                    key={s}
                    className={`export-option-card ${scale === s ? 'active' : ''}`}
                    onClick={() => setScale(s)}
                  >
                    <div className="export-option-title">{s}x</div>
                    <div className="export-option-desc">
                      {width * s} x {height * s} px
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tab Actions */}
          {activeTab === 'png' && (
            <div style={{ marginTop: '0.5rem' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Export the currently selected frame (Frame {currentFrameIndex + 1}) as a scaled, sharp PNG image.
              </p>
              <button className="btn btn-primary" onClick={exportPNG} style={{ width: '100%', height: '2.75rem' }}>
                <Download size={16} />
                <span>Export Frame PNG</span>
              </button>
            </div>
          )}

          {activeTab === 'spritesheet' && (
            <div style={{ marginTop: '0.5rem' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Export all {frames.length} animation frames stitched horizontally into a single, combined image sheet.
              </p>
              <button className="btn btn-primary" onClick={exportSpriteSheet} style={{ width: '100%', height: '2.75rem' }}>
                <Download size={16} />
                <span>Export Sprite Sheet PNG</span>
              </button>
            </div>
          )}

          {activeTab === 'json' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '0.5rem' }}>
              <div>
                <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.85rem', color: 'var(--text-primary)' }}>Export Backup</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Download the entire project configuration (dimensions, color palettes, and all animation frames) as a JSON file to resume editing later.
                </p>
                <button className="btn" onClick={exportJSON} style={{ width: '100%', border: '1px solid var(--neon-cyan)', color: 'var(--neon-cyan)' }}>
                  <Download size={14} />
                  <span>Download Project JSON</span>
                </button>
              </div>

              <hr style={{ border: '0', borderTop: '1px solid var(--border-subtle)', margin: '0' }} />

              <div>
                <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.85rem', color: 'var(--text-primary)' }}>Import Project</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Load a previously exported `.json` project file to replace your current canvas setup.
                </p>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImportJSON}
                  accept=".json"
                  style={{ display: 'none' }}
                />
                <button
                  className="btn"
                  onClick={() => fileInputRef.current?.click()}
                  style={{ width: '100%', border: '1px solid var(--neon-pink)', color: 'var(--neon-pink)' }}
                >
                  <Upload size={14} />
                  <span>Choose Project File</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

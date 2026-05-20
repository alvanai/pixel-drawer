import React, { useEffect, useRef, useState } from 'react';
import { 
  Play, 
  Pause, 
  Plus, 
  Copy, 
  Trash2, 
  Layers 
} from 'lucide-react';

interface FrameThumbnailProps {
  grid: string[];
  width: number;
  height: number;
}

const FrameThumbnail: React.FC<FrameThumbnailProps> = ({ grid, width, height }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cellW = canvas.width / width;
    const cellH = canvas.height / height;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const color = grid[y * width + x];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(Math.floor(x * cellW), Math.floor(y * cellH), Math.ceil(cellW), Math.ceil(cellH));
        }
      }
    }
  }, [grid, width, height]);

  return <canvas ref={canvasRef} width={64} height={64} className="frame-thumbnail-canvas" />;
};

interface TimelineProps {
  frames: string[][];
  currentFrameIndex: number;
  setCurrentFrameIndex: (idx: number) => void;
  width: number;
  height: number;
  onAddFrame: () => void;
  onDuplicateFrame: (idx: number) => void;
  onDeleteFrame: (idx: number) => void;
  onionSkin: boolean;
  setOnionSkin: (on: boolean) => void;
  fps: number;
  setFps: (fps: number) => void;
  isPlaying: boolean;
  setIsPlaying: (play: boolean) => void;
}

export const Timeline: React.FC<TimelineProps> = ({
  frames,
  currentFrameIndex,
  setCurrentFrameIndex,
  width,
  height,
  onAddFrame,
  onDuplicateFrame,
  onDeleteFrame,
  onionSkin,
  setOnionSkin,
  fps,
  setFps,
  isPlaying,
  setIsPlaying,
}) => {
  const [previewIndex, setPreviewIndex] = useState(0);

  // Playback timer for the real-time preview box
  useEffect(() => {
    if (!isPlaying) {
      setPreviewIndex(currentFrameIndex);
      return;
    }

    const interval = setInterval(() => {
      setPreviewIndex((prev) => (prev + 1) % frames.length);
    }, 1000 / fps);

    return () => clearInterval(interval);
  }, [isPlaying, fps, frames.length, currentFrameIndex]);

  return (
    <div className="timeline-bar glass-panel">
      {/* Playback Settings (Left Section) */}
      <div className="timeline-controls-left">
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button
            className={`btn btn-primary ${isPlaying ? 'btn-active' : ''}`}
            onClick={() => setIsPlaying(!isPlaying)}
            style={{ width: '3rem', height: '2.5rem', padding: 0 }}
            title={isPlaying ? 'Pause Animation' : 'Play Animation'}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>

          <button
            className={`btn ${onionSkin ? 'btn-active' : ''}`}
            onClick={() => setOnionSkin(!onionSkin)}
            title="Toggle Onion Skinning"
            style={{ height: '2.5rem' }}
          >
            <Layers size={16} />
            <span style={{ fontSize: '0.75rem' }}>Onion Skin</span>
          </button>
        </div>

        <div className="slider-group">
          <div className="slider-label" style={{ fontSize: '0.7rem' }}>
            <span>Speed</span>
            <span>{fps} FPS</span>
          </div>
          <input
            type="range"
            min="1"
            max="24"
            value={fps}
            onChange={(e) => setFps(Number(e.target.value))}
            className="custom-slider"
          />
        </div>
      </div>

      {/* Frame Thumbnails (Middle Section) */}
      <div className="timeline-frames-container">
        {frames.map((frame, idx) => (
          <div
            key={idx}
            className={`frame-thumbnail-card ${idx === currentFrameIndex ? 'active' : ''}`}
            onClick={() => {
              setIsPlaying(false); // Stop playing when manual selecting
              setCurrentFrameIndex(idx);
            }}
          >
            <FrameThumbnail grid={frame} width={width} height={height} />
            <span className="frame-number-badge">{idx + 1}</span>

            {/* Actions overlay */}
            <div className="frame-card-actions" onClick={(e) => e.stopPropagation()}>
              <button
                className="frame-action-mini-btn"
                onClick={() => onDuplicateFrame(idx)}
                title="Duplicate Frame"
              >
                <Copy size={10} />
              </button>
              {frames.length > 1 && (
                <button
                  className="frame-action-mini-btn"
                  onClick={() => onDeleteFrame(idx)}
                  style={{ backgroundColor: 'rgba(255, 42, 133, 0.8)' }}
                  title="Delete Frame"
                >
                  <Trash2 size={10} />
                </button>
              )}
            </div>
          </div>
        ))}

        <button
          className="btn"
          onClick={onAddFrame}
          style={{
            height: '5rem',
            width: '3.5rem',
            flexShrink: 0,
            borderStyle: 'dashed',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
          }}
          title="Add Empty Frame"
        >
          <Plus size={16} />
          <span style={{ fontSize: '0.65rem' }}>Add</span>
        </button>
      </div>

      {/* Real-time Preview Box (Right Section) */}
      <div className="timeline-controls-right">
        <div className="preview-box">
          <FrameThumbnail grid={frames[previewIndex]} width={width} height={height} />
        </div>
        <div className="preview-controls-stack">
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>PREVIEW</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--neon-cyan)' }}>
            Frame {previewIndex + 1} / {frames.length}
          </span>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
            {isPlaying ? 'Animating...' : 'Paused'}
          </span>
        </div>
      </div>
    </div>
  );
};

import { useState, useEffect, useCallback } from 'react';
import { Toolbar } from './components/Toolbar';
import type { ToolType } from './components/Toolbar';
import { Palette } from './components/Palette';
import { Canvas } from './components/Canvas';
import { Timeline } from './components/Timeline';
import { ExportModal } from './components/ExportModal';
import { floodFill } from './utils/colors';
import { Download, Sparkles, AlertCircle, Info } from 'lucide-react';

function App() {
  const [width, setWidth] = useState(32);
  const [height, setHeight] = useState(32);
  const [frames, setFrames] = useState<string[][]>([]);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);

  const [selectedTool, setSelectedTool] = useState<ToolType>('pencil');
  const [currentColor, setCurrentColor] = useState('#ff2a85');
  const [brushSize, setBrushSize] = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const [zoom, setZoom] = useState(16);
  const [symmetryX, setSymmetryX] = useState(false);
  const [symmetryY, setSymmetryY] = useState(false);

  const [onionSkin, setOnionSkin] = useState(false);
  const [fps, setFps] = useState(8);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const [recentColors, setRecentColors] = useState<string[]>([]);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // History Undo/Redo stack
  const [history, setHistory] = useState<string[][][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isLoaded, setIsLoaded] = useState(false);

  // Show status toasts
  const showToast = useCallback((msg: string) => {
    setNotification(msg);
  }, []);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('pixel-art-project');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.width && data.height && data.frames && data.frames.length > 0) {
          setWidth(data.width);
          setHeight(data.height);
          setFrames(data.frames);
          setHistory([data.frames]);
          setHistoryIndex(0);
          setFps(data.fps || 8);
          // Set appropriate zoom for size
          if (data.width === 16) setZoom(24);
          else if (data.width === 32) setZoom(16);
          else if (data.width === 64) setZoom(8);
          setIsLoaded(true);
          return;
        }
      } catch (e) {
        console.error('Failed to load saved project', e);
      }
    }

    // Default start
    const initialFrame = Array(32 * 32).fill('');
    setFrames([initialFrame]);
    setHistory([[initialFrame]]);
    setHistoryIndex(0);
    setIsLoaded(true);
  }, []);

  // Auto-save to local storage
  useEffect(() => {
    if (!isLoaded || frames.length === 0) return;
    const data = {
      width,
      height,
      frames,
      fps,
    };
    localStorage.setItem('pixel-art-project', JSON.stringify(data));
  }, [frames, width, height, fps, isLoaded]);

  // History managers
  const pushHistory = useCallback((newFrames: string[][]) => {
    setHistory((prev) => {
      const nextHistory = prev.slice(0, historyIndex + 1);
      nextHistory.push(JSON.parse(JSON.stringify(newFrames)));
      if (nextHistory.length > 50) nextHistory.shift();
      setHistoryIndex(nextHistory.length - 1);
      return nextHistory;
    });
  }, [historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const nextIdx = historyIndex - 1;
      setHistoryIndex(nextIdx);
      setFrames(JSON.parse(JSON.stringify(history[nextIdx])));
      showToast('Undo');
    }
  }, [history, historyIndex, showToast]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextIdx = historyIndex + 1;
      setHistoryIndex(nextIdx);
      setFrames(JSON.parse(JSON.stringify(history[nextIdx])));
      showToast('Redo');
    }
  }, [history, historyIndex, showToast]);

  // Paint events
  const onPaint = (pixels: [number, number][], color: string) => {
    if (frames.length === 0) return;

    const currentFrame = frames[currentFrameIndex];
    let newFrame = [...currentFrame];

    if (selectedTool === 'bucket') {
      const [startX, startY] = pixels[0];
      const targetColor = currentFrame[startY * width + startX] || '';
      newFrame = floodFill(currentFrame, startX, startY, targetColor, color, width, height);
    } else {
      pixels.forEach(([x, y]) => {
        newFrame[y * width + x] = color;
      });
    }

    const nextFrames = [...frames];
    nextFrames[currentFrameIndex] = newFrame;
    setFrames(nextFrames);

    // Keep track of recent colors (excluding transparent and duplicates)
    if (color && color !== '#00000000' && !recentColors.includes(color)) {
      setRecentColors((prev) => [color, ...prev.slice(0, 11)]);
    }
  };

  // When a drawing stroke finishes (mouse up), push current frame to history
  const onStrokeEnd = () => {
    pushHistory(frames);
  };

  // Color picker selection
  const onEyedrop = (color: string) => {
    if (color) {
      setCurrentColor(color);
      setSelectedTool('pencil');
      showToast(`Selected color: ${color}`);
    }
  };

  // Keyboard shortcut handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if focused on inputs
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'SELECT') {
        return;
      }

      const key = e.key.toLowerCase();

      // Undo / Redo shortcuts
      if ((e.ctrlKey || e.metaKey) && key === 'z') {
        e.preventDefault();
        undo();
      }
      if ((e.ctrlKey || e.metaKey) && key === 'y') {
        e.preventDefault();
        redo();
      }

      // Tools shortcuts
      if (key === 'p') setSelectedTool('pencil');
      if (key === 'e') setSelectedTool('eraser');
      if (key === 'g') setSelectedTool('bucket');
      if (key === 'i') setSelectedTool('picker');

      // Grid toggle shortcut
      if (key === 'h') setShowGrid((g) => !g);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  // Frame modifiers
  const handleAddFrame = () => {
    const newFrame = Array(width * height).fill('');
    const nextFrames = [...frames, newFrame];
    setFrames(nextFrames);
    setCurrentFrameIndex(nextFrames.length - 1);
    pushHistory(nextFrames);
    showToast('Frame added');
  };

  const handleDuplicateFrame = (idx: number) => {
    const frameToCopy = frames[idx];
    const copiedFrame = [...frameToCopy];
    const nextFrames = [...frames];
    nextFrames.splice(idx + 1, 0, copiedFrame);
    setFrames(nextFrames);
    setCurrentFrameIndex(idx + 1);
    pushHistory(nextFrames);
    showToast('Frame duplicated');
  };

  const handleDeleteFrame = (idx: number) => {
    if (frames.length === 1) return;
    const nextFrames = frames.filter((_, i) => i !== idx);
    setFrames(nextFrames);
    setCurrentFrameIndex(Math.max(0, currentFrameIndex - 1));
    pushHistory(nextFrames);
    showToast('Frame deleted');
  };

  const handleClearFrame = () => {
    const clearedFrame = Array(width * height).fill('');
    const nextFrames = [...frames];
    nextFrames[currentFrameIndex] = clearedFrame;
    setFrames(nextFrames);
    pushHistory(nextFrames);
    showToast('Cleared canvas');
  };

  // Change project dimensions
  const handleResize = (newW: number, newH: number) => {
    if (newW === width && newH === height) return;
    
    const confirmMsg = `Changing canvas size to ${newW}x${newH} will delete your current drawing. Do you want to proceed?`;
    if (confirm(confirmMsg)) {
      setWidth(newW);
      setHeight(newH);
      const initialFrame = Array(newW * newH).fill('');
      setFrames([initialFrame]);
      setHistory([[initialFrame]]);
      setHistoryIndex(0);
      setCurrentFrameIndex(0);
      
      // Auto adjust zoom
      if (newW === 16) setZoom(24);
      else if (newW === 32) setZoom(16);
      else if (newW === 64) setZoom(8);
      
      showToast(`Canvas resized to ${newW}x${newH}`);
    }
  };

  // Handle JSON project import
  const handleImportProject = (importedData: { width: number; height: number; frames: string[][]; fps: number }) => {
    setWidth(importedData.width);
    setHeight(importedData.height);
    setFrames(importedData.frames);
    setHistory([importedData.frames]);
    setHistoryIndex(0);
    setCurrentFrameIndex(0);
    setFps(importedData.fps);
    
    if (importedData.width === 16) setZoom(24);
    else if (importedData.width === 32) setZoom(16);
    else if (importedData.width === 64) setZoom(8);
  };

  // Previous frame calculations for Onion Skinning
  const getPrevFrameGrid = () => {
    if (!onionSkin || currentFrameIndex === 0) return null;
    return frames[currentFrameIndex - 1];
  };

  if (!isLoaded || frames.length === 0) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-main)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div className="logo" style={{ fontSize: '2.5rem' }}>
            PIXELATE<span>BETA</span>
          </div>
          <p style={{ color: 'var(--text-muted)' }}>Booting pixel engine...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Top Navbar */}
      <header className="top-bar">
        <div className="logo">
          <Sparkles size={20} style={{ color: 'var(--neon-pink)' }} />
          PIXELATE<span>v1.0</span>
        </div>

        {/* Sizes presets */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginRight: '0.25rem' }}>
            Grid Size
          </span>
          {[16, 32, 64].map((size) => (
            <button
              key={size}
              className={`btn ${width === size ? 'btn-active' : ''}`}
              onClick={() => handleResize(size, size)}
              style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem', minWidth: '3.25rem' }}
            >
              {size}²
            </button>
          ))}
        </div>

        {/* Action Controls */}
        <div className="top-bar-controls">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', marginRight: '1rem' }} title="P = Pencil | E = Eraser | G = Fill | I = Color Picker | Ctrl+Z = Undo | Ctrl+Y = Redo | H = Grid lines">
            <Info size={14} style={{ color: 'var(--neon-cyan)' }} />
            <span style={{ fontSize: '0.75rem' }}>Keys Info</span>
          </div>

          <button 
            className="btn btn-primary" 
            onClick={() => setIsExportOpen(true)}
            style={{ padding: '0.45rem 1rem' }}
          >
            <Download size={16} />
            <span>Share & Export</span>
          </button>
        </div>
      </header>

      {/* Main workspace editor */}
      <main className="workspace">
        <Toolbar
          selectedTool={selectedTool}
          setSelectedTool={setSelectedTool}
          brushSize={brushSize}
          setBrushSize={setBrushSize}
          showGrid={showGrid}
          setShowGrid={setShowGrid}
          zoom={zoom}
          setZoom={setZoom}
          symmetryX={symmetryX}
          setSymmetryX={setSymmetryX}
          symmetryY={symmetryY}
          setSymmetryY={setSymmetryY}
          undo={undo}
          redo={redo}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < history.length - 1}
          clearCanvas={handleClearFrame}
        />

        <Canvas
          width={width}
          height={height}
          grid={frames[currentFrameIndex]}
          prevGrid={getPrevFrameGrid()}
          onPaint={onPaint}
          onEyedrop={onEyedrop}
          onStrokeEnd={onStrokeEnd}
          selectedTool={selectedTool}
          currentColor={currentColor}
          brushSize={brushSize}
          showGrid={showGrid}
          zoom={zoom}
          symmetryX={symmetryX}
          symmetryY={symmetryY}
        />

        <Palette
          currentColor={currentColor}
          setCurrentColor={setCurrentColor}
          recentColors={recentColors}
        />
      </main>

      {/* Animation timeline bottom bar */}
      <Timeline
        frames={frames}
        currentFrameIndex={currentFrameIndex}
        setCurrentFrameIndex={setCurrentFrameIndex}
        width={width}
        height={height}
        onAddFrame={handleAddFrame}
        onDuplicateFrame={handleDuplicateFrame}
        onDeleteFrame={handleDeleteFrame}
        onionSkin={onionSkin}
        setOnionSkin={setOnionSkin}
        fps={fps}
        setFps={setFps}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
      />

      {/* Backup and export modals */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        frames={frames}
        currentFrameIndex={currentFrameIndex}
        width={width}
        height={height}
        fps={fps}
        onImportProject={handleImportProject}
        showNotification={showToast}
      />

      {/* Notifications toast */}
      {notification && (
        <div className="notification">
          <AlertCircle size={14} style={{ color: 'var(--neon-cyan)' }} />
          <span>{notification}</span>
        </div>
      )}
    </div>
  );
}

export default App;

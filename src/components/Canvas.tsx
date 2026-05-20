import React, { useRef, useEffect, useState } from 'react';
import type { ToolType } from './Toolbar';

interface CanvasProps {
  width: number;
  height: number;
  grid: string[];
  prevGrid: string[] | null;
  onPaint: (pixels: [number, number][], color: string) => void;
  onEyedrop: (color: string) => void;
  selectedTool: ToolType;
  currentColor: string;
  brushSize: number;
  showGrid: boolean;
  zoom: number;
  symmetryX: boolean;
  symmetryY: boolean;
  onStrokeEnd: () => void;
}

// Helpers for brush and symmetry calculations
const getBrushPixels = (x: number, y: number, brushSize: number, w: number, h: number): [number, number][] => {
  const pixels: [number, number][] = [];
  const radius = Math.floor(brushSize / 2);
  const isEven = brushSize % 2 === 0;

  for (let dy = -radius; dy < radius + (isEven ? 0 : 1); dy++) {
    for (let dx = -radius; dx < radius + (isEven ? 0 : 1); dx++) {
      const px = x + dx + (isEven ? 1 : 0);
      const py = y + dy + (isEven ? 1 : 0);
      if (px >= 0 && px < w && py >= 0 && py < h) {
        pixels.push([px, py]);
      }
    }
  }
  return pixels;
};

const applySymmetry = (pixels: [number, number][], w: number, h: number, symX: boolean, symY: boolean): [number, number][] => {
  const result = [...pixels];
  const seen = new Set(pixels.map(([x, y]) => `${x},${y}`));

  const add = (px: number, py: number) => {
    const key = `${px},${py}`;
    if (!seen.has(key) && px >= 0 && px < w && py >= 0 && py < h) {
      seen.add(key);
      result.push([px, py]);
    }
  };

  pixels.forEach(([x, y]) => {
    if (symX) {
      const sx = w - 1 - x;
      add(sx, y);
      if (symY) {
        add(sx, h - 1 - y);
      }
    }
    if (symY) {
      add(x, h - 1 - y);
    }
  });

  return result;
};

export const Canvas: React.FC<CanvasProps> = ({
  width,
  height,
  grid,
  prevGrid,
  onPaint,
  onEyedrop,
  selectedTool,
  currentColor,
  brushSize,
  showGrid,
  zoom,
  symmetryX,
  symmetryY,
  onStrokeEnd,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hoveredCell, setHoveredCell] = useState<{ x: number; y: number } | null>(null);

  // Redraw canvas whenever data or visual settings change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear previous drawing
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Draw Onion Skin (Previous frame) if enabled and exists
    if (prevGrid) {
      ctx.globalAlpha = 0.3;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const color = prevGrid[y * width + x];
          if (color) {
            ctx.fillStyle = color;
            ctx.fillRect(x * zoom, y * zoom, zoom, zoom);
          }
        }
      }
      ctx.globalAlpha = 1.0;
    }

    // 2. Draw Active Grid Pixels
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const color = grid[y * width + x];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x * zoom, y * zoom, zoom, zoom);
        }
      }
    }

    // 3. Draw Brush Hover Preview
    if (hoveredCell && !isDrawing) {
      const brushPixels = getBrushPixels(hoveredCell.x, hoveredCell.y, brushSize, width, height);
      const symmetryPixels = applySymmetry(brushPixels, width, height, symmetryX, symmetryY);
      
      ctx.fillStyle = selectedTool === 'eraser' ? '#ff2a85' : currentColor;
      ctx.globalAlpha = 0.4;
      
      symmetryPixels.forEach(([px, py]) => {
        ctx.fillRect(px * zoom, py * zoom, zoom, zoom);
      });
      ctx.globalAlpha = 1.0;
    }

    // 4. Draw Grid Lines
    if (showGrid) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;

      // Vertical lines
      for (let x = 0; x <= width; x++) {
        ctx.beginPath();
        ctx.moveTo(x * zoom, 0);
        ctx.lineTo(x * zoom, height * zoom);
        ctx.stroke();
      }

      // Horizontal lines
      for (let y = 0; y <= height; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * zoom);
        ctx.lineTo(width * zoom, y * zoom);
        ctx.stroke();
      }
    }

    // 5. Draw Symmetry Guidelines
    ctx.strokeStyle = 'rgba(255, 42, 133, 0.5)';
    ctx.lineWidth = 1.5;
    
    if (symmetryX) {
      ctx.beginPath();
      ctx.moveTo((width * zoom) / 2, 0);
      ctx.lineTo((width * zoom) / 2, height * zoom);
      ctx.stroke();
    }

    if (symmetryY) {
      ctx.beginPath();
      ctx.moveTo(0, (height * zoom) / 2);
      ctx.lineTo(width * zoom, (height * zoom) / 2);
      ctx.stroke();
    }

  }, [width, height, grid, prevGrid, zoom, showGrid, currentColor, brushSize, hoveredCell, isDrawing, symmetryX, symmetryY, selectedTool]);

  // Translate mouse event to grid coordinates
  const getCoords = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((clientX - rect.left) / zoom);
    const y = Math.floor((clientY - rect.top) / zoom);

    if (x >= 0 && x < width && y >= 0 && y < height) {
      return { x, y };
    }
    return null;
  };

  const handleAction = (x: number, y: number) => {
    if (selectedTool === 'picker') {
      const color = grid[y * width + x] || '';
      if (color) {
        onEyedrop(color);
      }
      return;
    }

    const drawColor = selectedTool === 'eraser' ? '' : currentColor;
    
    if (selectedTool === 'bucket') {
      onPaint([[x, y]], drawColor); // Pass single point; flood fill logic handles expansion in App.tsx
    } else {
      // Pencil / Eraser
      const brushPixels = getBrushPixels(x, y, brushSize, width, height);
      const targetPixels = applySymmetry(brushPixels, width, height, symmetryX, symmetryY);
      onPaint(targetPixels, drawColor);
    }
  };

  const onMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return; // Only allow left-clicks
    const coords = getCoords(e.clientX, e.clientY);
    if (!coords) return;

    setIsDrawing(true);
    handleAction(coords.x, coords.y);
  };

  const onMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCoords(e.clientX, e.clientY);
    setHoveredCell(coords);

    if (isDrawing && coords) {
      handleAction(coords.x, coords.y);
    }
  };

  const onMouseUpOrLeave = () => {
    if (isDrawing) {
      setIsDrawing(false);
      onStrokeEnd();
    }
  };

  // Touch Events for Mobile support
  const onTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 0) return;
    const touch = e.touches[0];
    const coords = getCoords(touch.clientX, touch.clientY);
    if (!coords) return;

    setIsDrawing(true);
    handleAction(coords.x, coords.y);
  };

  const onTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || e.touches.length === 0) return;
    const touch = e.touches[0];
    const coords = getCoords(touch.clientX, touch.clientY);
    if (coords) {
      handleAction(coords.x, coords.y);
    }
  };

  return (
    <div className="canvas-panel glass-panel">
      <div 
        style={{ 
          overflow: 'auto', 
          width: '100%', 
          height: '100%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          padding: '1.5rem'
        }}
      >
        <div className="canvas-container" style={{ width: width * zoom, height: height * zoom }}>
          <canvas
            ref={canvasRef}
            width={width * zoom}
            height={height * zoom}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUpOrLeave}
            onMouseLeave={onMouseUpOrLeave}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onMouseUpOrLeave}
            style={{ display: 'block' }}
          />
        </div>
      </div>
    </div>
  );
};

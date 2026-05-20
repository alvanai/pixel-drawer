// Retro Color Presets for Pixel Art

export interface PalettePreset {
  name: string;
  colors: string[];
}

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    name: 'PICO-8',
    colors: [
      '#000000', // Black
      '#1D2B53', // Dark Blue
      '#7E2553', // Dark Purple
      '#008751', // Dark Green
      '#AB5236', // Brown
      '#5F574F', // Dark Grey
      '#C2C3C7', // Light Grey
      '#FFF1E8', // White
      '#FF004D', // Red
      '#FFA300', // Orange
      '#FFEC27', // Yellow
      '#00E436', // Green
      '#29ADFF', // Blue
      '#83769C', // Lavender
      '#FF77A8', // Pink
      '#FFCCAA', // Peach
    ],
  },
  {
    name: 'GameBoy DMG',
    colors: [
      '#0f380f', // Darkest green
      '#306230', // Dark green
      '#8bac0f', // Light green
      '#9bbc0f', // Lightest green
    ],
  },
  {
    name: 'NES Classic',
    colors: [
      '#fc9838', // Orange
      '#fc74b4', // Pink
      '#bcbcbc', // Grey
      '#0070ec', // Blue
      '#00bc3c', // Green
      '#d82800', // Red
      '#fcfcfc', // White
      '#a4e4fc', // Sky Blue
      '#0000bc', // Navy Blue
      '#4428bc', // Indigo
      '#940084', // Magenta
      '#a80020', // Maroon
      '#503000', // Dark Brown
      '#007800', // Emerald Green
      '#3cbcfc', // Cyan
      '#000000', // Black
    ],
  },
  {
    name: 'Sweetie 16',
    colors: [
      '#1a1c2c',
      '#5d275d',
      '#b13d53',
      '#ef7d57',
      '#ffcd75',
      '#a7f070',
      '#38b764',
      '#257179',
      '#29366f',
      '#3b5dc9',
      '#41a6f6',
      '#73eff7',
      '#f4f4f4',
      '#94b0c2',
      '#566c86',
      '#333c57',
    ],
  },
  {
    name: 'Synthwave',
    colors: [
      '#2b0f54', // Dark Purple
      '#ab1f65', // Neon Pink
      '#f0597b', // Hot Pink
      '#f7abe8', // Soft Pink
      '#ffe79a', // Warm Yellow
      '#fe9632', // Neon Orange
      '#a21636', // Neon Red
      '#051937', // Deep Cyan
      '#004d7a', // Ocean Blue
      '#008793', // Teal
      '#00bf72', // Neon Green
      '#a8eb12', // Lime Green
    ],
  },
];

/**
 * Flood fill algorithm for the paint bucket tool
 */
export function floodFill(
  grid: string[],
  startX: number,
  startY: number,
  targetColor: string,
  replacementColor: string,
  width: number,
  height: number
): string[] {
  if (targetColor === replacementColor) return grid;
  
  const newGrid = [...grid];
  const queue: [number, number][] = [[startX, startY]];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const [x, y] = queue.shift()!;
    const key = `${x},${y}`;
    if (visited.has(key)) continue;
    visited.add(key);

    const idx = y * width + x;
    if (newGrid[idx] === targetColor) {
      newGrid[idx] = replacementColor;

      // Add neighbors
      if (x > 0) queue.push([x - 1, y]);
      if (x < width - 1) queue.push([x + 1, y]);
      if (y > 0) queue.push([x, y - 1]);
      if (y < height - 1) queue.push([x, y + 1]);
    }
  }

  return newGrid;
}

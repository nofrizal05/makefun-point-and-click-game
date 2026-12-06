// Every tuning number and colour in one place. The scene is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule depends on screen size.
export const FIELD = { width: 1280, height: 720 };

export const PALETTE = {
  wall: '#7a5230',
  wallDark: '#5d3c22',
  floor: '#4a2f1c',
  floorLight: '#5d3d24',
  rug: '#8e2f3c',
  rugTrim: '#d9a441',
  wood: '#6b4423',
  woodLight: '#8a5a30',
  brass: '#d9a441',
  brassDark: '#a67c2e',
  clockFace: '#f5eeda',
  ink: '#2b2118',
  text: '#f5eeda',
  muted: '#c9b48f',
  panel: '#2b1d12',
  panelEdge: '#d9a441',
  night: '#101a33',
  star: '#ffe9a8',
  moon: '#f4ead0',
  miraDress: '#2e7d6b',
  miraSkin: '#f2c9a0',
  miraHair: '#4a2c14',
  cat: '#c97e2e',
  glow: '#ffd76a',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Hotspot rectangles in logical coordinates, drawn in this order (later = on top). */
export const HOTSPOTS = {
  window: { x: 1010, y: 52, w: 210, h: 190, label: 'Round window' },
  clock: { x: 88, y: 96, w: 190, h: 500, label: 'The Great Clock' },
  shelf: { x: 960, y: 250, w: 270, h: 120, label: 'Shelf' },
  oilcan: { x: 1062, y: 268, w: 74, h: 62, label: 'Oil can' },
  bench: { x: 560, y: 380, w: 380, h: 180, label: 'Workbench' },
  key: { x: 628, y: 402, w: 64, h: 34, label: 'Brass key' },
  drawer: { x: 700, y: 452, w: 150, h: 88, label: 'Locked drawer' },
  cat: { x: 800, y: 302, w: 170, h: 78, label: 'Momo the cat' },
  mira: { x: 452, y: 250, w: 110, h: 330, label: 'Mira' },
};

/** Inventory strip geometry (bottom bar). */
export const INVENTORY = { x: 24, y: 636, w: 1232, h: 64, slots: 6, slot: 76, gap: 12 };
/** Dialogue box geometry (above the inventory strip). */
export const DIALOGUE = { x: 24, y: 556, w: 1232, h: 68 };

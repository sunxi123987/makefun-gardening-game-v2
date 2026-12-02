// Mosslight Garden — layout.js
// Where everything sits on the 1280x720 canvas. The beds are the hero and
// stay in the same place every day; the right panel holds the tools, the
// weather, the seed pouch and the harvest basket; the top bar holds the
// season calendar. render.js and input.js both read these numbers, so a
// click and a drawing can never disagree about where a button is.

import { CANVAS_WIDTH, CANVAS_HEIGHT, PLOT_ROWS, PLOT_COLS } from './config.js';

export const W = CANVAS_WIDTH;
export const H = CANVAS_HEIGHT;

export const TOP_BAR = { x: 0, y: 0, w: W, h: 64 };
export const BOTTOM_BAR = { x: 0, y: 648, w: W, h: 72 };

// The garden beds: 4 columns x 3 rows of big plots.
export const BEDS = { x: 16, y: 76, plotW: 208, plotH: 168, gapX: 12, gapY: 12 };
export const BEDS_W = PLOT_COLS * BEDS.plotW + (PLOT_COLS - 1) * BEDS.gapX;
export const BEDS_H = PLOT_ROWS * BEDS.plotH + (PLOT_ROWS - 1) * BEDS.gapY;

// The right panel, stacked top to bottom.
export const PANEL = { x: 900, y: 76, w: 364, h: 560 };
export const TOOLS = { x: 900, y: 76, w: 364, h: 78 };
export const WEATHER = { x: 900, y: 162, w: 364, h: 44 };
export const SEEDS = { x: 900, y: 214, w: 364, h: 288 };
export const HARVEST = { x: 900, y: 510, w: 364, h: 52 };
export const ACTIONS = { x: 900, y: 570, w: 364, h: 66 };

export const TOOL_NAMES = ['can', 'trowel', 'basket'];

export function toolRect(index) {
  const w = (TOOLS.w - 2 * 8) / 3;
  return { x: TOOLS.x + index * (w + 8), y: TOOLS.y, w, h: TOOLS.h };
}

export function plotRect(index) {
  const row = Math.floor(index / PLOT_COLS);
  const col = index % PLOT_COLS;
  return {
    x: BEDS.x + col * (BEDS.plotW + BEDS.gapX),
    y: BEDS.y + row * (BEDS.plotH + BEDS.gapY),
    w: BEDS.plotW,
    h: BEDS.plotH,
  };
}

export function seedRowRect(index) {
  const rowH = 36;
  return { x: SEEDS.x, y: SEEDS.y + index * rowH, w: SEEDS.w, h: rowH };
}

export function wellButtonRect() {
  return { x: ACTIONS.x, y: ACTIONS.y, w: 172, h: 66 };
}

export function endDayButtonRect() {
  return { x: ACTIONS.x + 180, y: ACTIONS.y, w: 184, h: 66 };
}

// The season calendar in the top bar: one cell per day of the season.
export function calendarRect() {
  const cell = 24;
  const gap = 3;
  const w = 10 * cell + 9 * gap;
  return { x: W - w - 16, y: 20, w, h: cell };
}

export function pointIn(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

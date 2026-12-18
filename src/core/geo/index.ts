import { WORLD_GRID } from './world-dots';

export { WORLD_GRID };

export interface GridPoint {
  col: number;
  row: number;
}

/** Land cells of the world grid. `step` > 1 samples fewer dots (lighter on phones). */
export function landDots(step = 1): GridPoint[] {
  const dots: GridPoint[] = [];
  WORLD_GRID.mask.forEach((line, row) => {
    if (row % step !== 0) return;
    for (let col = 0; col < line.length; col += step) {
      if (line[col] === '#') dots.push({ col: col / step, row: row / step });
    }
  });
  return dots;
}

/** Grid size for a given sampling step. */
export function gridSize(step = 1): { cols: number; rows: number } {
  return { cols: Math.ceil(WORLD_GRID.cols / step), rows: Math.ceil(WORLD_GRID.rows / step) };
}

/**
 * Where a coordinate sits on the grid (same projection as the mask).
 * Country coordinates come from the `countries` table.
 */
export function gridPoint(position: { lat: number; lon: number }, step = 1): GridPoint {
  const { cols, rows, latTop, latBottom } = WORLD_GRID;
  const col = ((position.lon + 180) / 360) * cols - 0.5;
  const row = ((latTop - position.lat) / (latTop - latBottom)) * rows - 0.5;
  return { col: Math.round(col / step), row: Math.round(row / step) };
}

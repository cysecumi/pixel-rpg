import type { TileChar } from './types';

const TILE = 16;

// Biome palette for 240x240 minimap & WorldMapModal
export const BIOME_MINIMAP_COLORS: Record<TileChar, string> = {
  '.': '#689e4f',
  ',': '#78ad58',
  p: '#cfb486',
  c: '#b5ab99',
  u: '#e8dfc8',
  w: '#3b88bd',
  b: '#9e6b3f',
  T: '#2e6334',
  P: '#244d35',
  H: '#3a703e',
  S: '#6d665c',
  F: '#855832',
  d: '#a87444',
  f: '#754e2e',
  '=': '#9a9387',
  I: '#b07b4a',
  W: '#4f3524',
  R: '#b83c3c',
  m: '#3f693e',
  k: '#857968',
  s: '#e6cf99',
  o: '#1c5c8c',
  K: '#59544e',
  h: '#62d1d4',
  A: '#f59cb4',
  q: '#7b8a9e',
  t: '#e8d8d5',
  v: '#8d5db0', // Amethyst North violet turf
  g: '#767a80', // Ironcrag highland grey rock
  n: '#eef4fa', // Snow peaks
  i: '#69d9d5', // Frostbloom cyan ice turf
  r: '#b8532a', // Amberwood autumn red-orange turf
};

// Amethyst North ('v') - mystic purple turf with lilac blossoms
export function drawAmethystTurfTile(ctx: CanvasRenderingContext2D, v: number) {
  ctx.fillStyle = '#8b5aae';
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = '#7a4b9c';
  ctx.fillRect(1, 2, 4, 3);
  ctx.fillRect(9, 8, 5, 4);
  ctx.fillRect(3, 11, 3, 2);
  ctx.fillStyle = '#a372c7';
  ctx.fillRect(6, 3, 3, 2);
  ctx.fillRect(11, 13, 3, 2);
  if (v % 2 === 0) {
    ctx.fillStyle = '#e0b3ff';
    ctx.fillRect((v * 5 + 2) % 13, (v * 7 + 3) % 13, 2, 2);
    ctx.fillStyle = '#f8e6ff';
    ctx.fillRect((v * 5 + 2) % 13, (v * 7 + 3) % 13, 1, 1);
  }
}

// Ironcrag Highlands ('g') - slate grey highland stone turf
export function drawHighlandRockTile(ctx: CanvasRenderingContext2D, v: number) {
  ctx.fillStyle = '#747880';
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = '#60646b';
  ctx.fillRect(0, 4, 6, 5);
  ctx.fillRect(8, 1, 7, 5);
  ctx.fillRect(5, 10, 8, 5);
  ctx.fillStyle = '#8c9099';
  ctx.fillRect(1, 4, 4, 1);
  ctx.fillRect(9, 1, 5, 1);
  ctx.fillRect(6, 10, 5, 1);
  ctx.fillStyle = '#4e5259';
  ctx.fillRect((v * 3 + 4) % 12, (v * 5 + 6) % 12, 2, 1);
}

// Snow Peaks ('n') - alpine snow with pale icy shadow drifts
export function drawSnowTile(ctx: CanvasRenderingContext2D, v: number) {
  ctx.fillStyle = '#eef5fc';
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = '#d3e3f2';
  ctx.fillRect(1, 3, 6, 3);
  ctx.fillRect(8, 9, 6, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(2, 2, 5, 2);
  ctx.fillRect(9, 8, 5, 2);
  if (v % 3 === 0) {
    ctx.fillStyle = '#b4d2eb';
    ctx.fillRect((v * 4 + 3) % 13, (v * 6 + 5) % 13, 2, 1);
  }
}

// Frostbloom Glade ('i') - crisp cyan tundra & ice crystals
export function drawFrostTurfTile(ctx: CanvasRenderingContext2D, v: number) {
  ctx.fillStyle = '#68d4d0';
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = '#53bdb9';
  ctx.fillRect(2, 2, 5, 3);
  ctx.fillRect(9, 9, 5, 4);
  ctx.fillStyle = '#8ef0ec';
  ctx.fillRect(6, 5, 4, 2);
  ctx.fillRect(1, 11, 3, 2);
  if (v % 2 === 0) {
    ctx.fillStyle = '#e0ffff';
    ctx.fillRect((v * 5 + 4) % 12, (v * 3 + 7) % 12, 2, 2);
  }
}

// Amberwood Frontier ('r') - autumn rust-orange & crimson woodland floor
export function drawAmberTurfTile(ctx: CanvasRenderingContext2D, v: number) {
  ctx.fillStyle = '#b8532a';
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = '#9e411d';
  ctx.fillRect(1, 3, 5, 4);
  ctx.fillRect(9, 8, 6, 4);
  ctx.fillStyle = '#d16b38';
  ctx.fillRect(7, 2, 4, 2);
  ctx.fillRect(2, 11, 4, 2);
  if (v % 2 === 0) {
    ctx.fillStyle = '#f09b46';
    ctx.fillRect((v * 7 + 1) % 13, (v * 5 + 2) % 13, 2, 1);
    ctx.fillStyle = '#e04838';
    ctx.fillRect((v * 3 + 8) % 13, (v * 9 + 4) % 13, 2, 1);
  }
}

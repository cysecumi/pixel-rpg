import type {
  BuildingDef,
  CropPlot,
  Direction,
  EmoteType,
  FurnitureId,
  IngredientId,
  MaterialId,
  NpcSpriteRole,
  PuzzleEntity,
  ResourceNodeDef,
  StationDef,
} from './types';

// All base art uses crisp 16x16 pixel grids rendered onto a canvas with imageSmoothingEnabled = false.
export const TILE = 16;

export function drawGrass(ctx: CanvasRenderingContext2D, px: number, py: number, variant: number) {
  ctx.fillStyle = '#6da653';
  ctx.fillRect(px, py, TILE, TILE);
  // Subtle mossy patches
  ctx.fillStyle = '#619948';
  const ox = (variant * 7) % 10;
  const oy = (variant * 5) % 10;
  ctx.fillRect(px + ox, py + oy, 3, 2);
  ctx.fillRect(px + ((ox + 6) % 12), py + ((oy + 7) % 12), 2, 2);
  // Bright blades
  ctx.fillStyle = '#82bd66';
  ctx.fillRect(px + ((variant * 3 + 2) % 13), py + ((variant * 9 + 1) % 13), 1, 2);
  ctx.fillRect(px + ((variant * 11 + 5) % 13), py + ((variant * 4 + 8) % 13), 1, 2);
}

export function drawWildflowerGrass(ctx: CanvasRenderingContext2D, px: number, py: number, variant: number) {
  drawGrass(ctx, px, py, variant);
  const fx = px + 3 + (variant * 5) % 9;
  const fy = py + 3 + (variant * 3) % 9;
  ctx.fillStyle = variant % 3 === 0 ? '#ffd866' : variant % 3 === 1 ? '#fff6dc' : '#f7a8b8';
  ctx.fillRect(fx, fy, 2, 2);
  ctx.fillStyle = '#e59a24';
  ctx.fillRect(fx, fy + 1, 1, 1);
  if (variant % 2 === 0) {
    const fx2 = px + ((variant * 7 + 9) % 11) + 2;
    const fy2 = py + ((variant * 11 + 3) % 11) + 2;
    ctx.fillStyle = '#fff9ec';
    ctx.fillRect(fx2, fy2, 2, 1);
    ctx.fillRect(fx2, fy2 - 1, 1, 3);
  }
}

export function drawDirtPath(ctx: CanvasRenderingContext2D, px: number, py: number, variant: number) {
  ctx.fillStyle = '#cfb486';
  ctx.fillRect(px, py, TILE, TILE);
  ctx.fillStyle = '#bfa171';
  ctx.fillRect(px + ((variant * 5) % 12), py + ((variant * 3) % 12), 3, 2);
  ctx.fillRect(px + ((variant * 9 + 4) % 13), py + ((variant * 7 + 6) % 13), 2, 1);
  ctx.fillStyle = '#dec69b';
  ctx.fillRect(px + ((variant * 3 + 2) % 12), py + ((variant * 11 + 4) % 12), 2, 1);
}

export function drawCobble(ctx: CanvasRenderingContext2D, px: number, py: number, variant: number) {
  ctx.fillStyle = '#9e9788';
  ctx.fillRect(px, py, TILE, TILE);
  const stones = [
    [1, 1, 6, 6],
    [8, 1, 7, 6],
    [1, 8, 8, 7],
    [10, 8, 5, 7],
  ];
  stones.forEach(([sx, sy, sw, sh], i) => {
    const shade = (variant + i) % 3 === 0 ? '#c7c1b3' : (variant + i) % 3 === 1 ? '#bdb7a8' : '#b2ab9c';
    ctx.fillStyle = shade;
    ctx.fillRect(px + sx, py + sy, sw, sh);
    ctx.fillStyle = '#d6d1c5';
    ctx.fillRect(px + sx, py + sy, sw - 1, 1);
    ctx.fillStyle = '#827c6e';
    ctx.fillRect(px + sx, py + sy + sh - 1, sw, 1);
  });
}

export function drawWater(ctx: CanvasRenderingContext2D, px: number, py: number, time: number, variant: number) {
  ctx.fillStyle = '#3f86b8';
  ctx.fillRect(px, py, TILE, TILE);
  ctx.fillStyle = '#3272a1';
  ctx.fillRect(px, py + 4, TILE, 3);
  ctx.fillRect(px, py + 11, TILE, 3);
  const shift = Math.floor(time * 3 + variant) % 16;
  ctx.fillStyle = '#73bce8';
  ctx.fillRect(px + (shift % 12), py + 2, 4, 1);
  ctx.fillRect(px + ((shift + 7) % 11), py + 9, 5, 1);
  ctx.fillStyle = '#d9f3ff';
  if ((Math.floor(time * 2 + variant) % 4) === 0) {
    ctx.fillRect(px + ((shift + 3) % 13), py + 6, 2, 1);
  }
}

export function drawBridge(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.fillStyle = '#7d5434';
  ctx.fillRect(px, py, TILE, TILE);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#a87447' : '#9c693e';
    ctx.fillRect(px + 1 + i * 4, py, 3, TILE);
    ctx.fillStyle = '#c48f5a';
    ctx.fillRect(px + 1 + i * 4, py, 2, 1);
  }
  ctx.fillStyle = '#4d321c';
  ctx.fillRect(px, py, TILE, 2);
  ctx.fillRect(px, py + TILE - 2, TILE, 2);
}

export function drawDock(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.fillStyle = '#6e492c';
  ctx.fillRect(px, py, TILE, TILE);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#b07b4a' : '#9e6b3f';
    ctx.fillRect(px, py + i * 4, TILE, 3);
    ctx.fillStyle = '#4a2f1a';
    ctx.fillRect(px + 2, py + i * 4 + 1, 1, 1);
    ctx.fillRect(px + 13, py + i * 4 + 1, 1, 1);
  }
}

export function drawTilledSoil(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.fillStyle = '#6e4c2e';
  ctx.fillRect(px, py, TILE, TILE);
  ctx.fillStyle = '#855c39';
  for (let r = 0; r < 4; r++) {
    ctx.fillRect(px + 1, py + 1 + r * 4, TILE - 2, 2);
  }
  ctx.fillStyle = '#593b22';
  for (let r = 0; r < 4; r++) {
    ctx.fillRect(px + 1, py + 3 + r * 4, TILE - 2, 1);
  }
}

export function drawStoneSteps(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.fillStyle = '#b5afa0';
  ctx.fillRect(px, py, TILE, TILE);
  for (let r = 0; r < 3; r++) {
    ctx.fillStyle = '#cfc9ba';
    ctx.fillRect(px, py + r * 5, TILE, 3);
    ctx.fillStyle = '#756f62';
    ctx.fillRect(px, py + r * 5 + 3, TILE, 2);
  }
}

export function drawOakTree(ctx: CanvasRenderingContext2D, px: number, py: number, variant: number) {
  drawGrass(ctx, px, py, variant);
  // shadow
  ctx.fillStyle = 'rgba(24, 42, 20, 0.34)';
  ctx.fillRect(px + 2, py + 11, 12, 4);
  // trunk
  ctx.fillStyle = '#6e472c';
  ctx.fillRect(px + 6, py + 9, 4, 6);
  ctx.fillStyle = '#52321c';
  ctx.fillRect(px + 9, py + 9, 1, 6);
  // canopy
  ctx.fillStyle = '#2d6336';
  ctx.fillRect(px + 2, py + 2, 12, 9);
  ctx.fillRect(px + 1, py + 4, 14, 6);
  ctx.fillStyle = '#3f8545';
  ctx.fillRect(px + 2, py + 1, 12, 7);
  ctx.fillRect(px + 4, py + 0, 8, 2);
  ctx.fillStyle = '#62ab57';
  ctx.fillRect(px + 3, py + 2, 5, 3);
  ctx.fillRect(px + 8, py + 1, 3, 2);
  // warm autumn berry highlight on alternate trees
  if (variant % 4 === 0) {
    ctx.fillStyle = '#e8684d';
    ctx.fillRect(px + 5, py + 6, 1, 1);
    ctx.fillRect(px + 11, py + 4, 1, 1);
  }
}

export function drawPineTree(ctx: CanvasRenderingContext2D, px: number, py: number, variant: number) {
  drawGrass(ctx, px, py, variant);
  ctx.fillStyle = 'rgba(20, 35, 22, 0.35)';
  ctx.fillRect(px + 3, py + 12, 10, 3);
  ctx.fillStyle = '#5c3c24';
  ctx.fillRect(px + 7, py + 11, 2, 4);
  ctx.fillStyle = '#1f4d3b';
  ctx.fillRect(px + 2, py + 8, 12, 4);
  ctx.fillRect(px + 3, py + 5, 10, 4);
  ctx.fillRect(px + 5, py + 2, 6, 4);
  ctx.fillRect(px + 7, py + 0, 2, 3);
  ctx.fillStyle = '#2f6e52';
  ctx.fillRect(px + 4, py + 8, 6, 2);
  ctx.fillRect(px + 5, py + 5, 5, 2);
  ctx.fillRect(px + 6, py + 2, 3, 2);
}

export function drawFence(ctx: CanvasRenderingContext2D, px: number, py: number) {
  drawGrass(ctx, px, py, 1);
  ctx.fillStyle = 'rgba(30,20,12,0.22)';
  ctx.fillRect(px, py + 11, TILE, 3);
  ctx.fillStyle = '#855832';
  ctx.fillRect(px, py + 5, TILE, 2);
  ctx.fillRect(px, py + 9, TILE, 2);
  ctx.fillStyle = '#633d20';
  ctx.fillRect(px + 1, py + 3, 3, 10);
  ctx.fillRect(px + 12, py + 3, 3, 10);
  ctx.fillStyle = '#ad7b4c';
  ctx.fillRect(px + 1, py + 3, 2, 2);
  ctx.fillRect(px + 12, py + 3, 2, 2);
}

export function drawHedge(ctx: CanvasRenderingContext2D, px: number, py: number) {
  drawGrass(ctx, px, py, 2);
  ctx.fillStyle = 'rgba(20,38,18,0.3)';
  ctx.fillRect(px + 1, py + 12, 14, 3);
  ctx.fillStyle = '#2a5c30';
  ctx.fillRect(px + 1, py + 3, 14, 10);
  ctx.fillStyle = '#3f7d41';
  ctx.fillRect(px + 2, py + 2, 12, 7);
  ctx.fillStyle = '#62a854';
  ctx.fillRect(px + 3, py + 3, 4, 2);
  ctx.fillRect(px + 9, py + 4, 3, 2);
}

export function drawStoneWall(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.fillStyle = '#5e584e';
  ctx.fillRect(px, py, TILE, TILE);
  ctx.fillStyle = '#827a6d';
  ctx.fillRect(px + 1, py + 1, 6, 6);
  ctx.fillRect(px + 8, py + 1, 7, 6);
  ctx.fillRect(px + 1, py + 8, 9, 7);
  ctx.fillRect(px + 11, py + 8, 4, 7);
  ctx.fillStyle = '#a39b8d';
  ctx.fillRect(px + 1, py + 1, 6, 2);
  ctx.fillRect(px + 8, py + 1, 7, 2);
  // moss tuft
  ctx.fillStyle = '#4e8544';
  ctx.fillRect(px + 2, py + 7, 3, 2);
}

export function drawCrate(ctx: CanvasRenderingContext2D, px: number, py: number, style: 'crate' | 'barrel', active: boolean) {
  ctx.fillStyle = 'rgba(24, 16, 10, 0.35)';
  ctx.fillRect(px + 2, py + 12, 12, 3);

  if (style === 'barrel') {
    ctx.fillStyle = '#52321b';
    ctx.fillRect(px + 3, py + 2, 10, 12);
    ctx.fillStyle = '#a67041';
    ctx.fillRect(px + 4, py + 3, 8, 10);
    ctx.fillStyle = '#c48f5a';
    ctx.fillRect(px + 5, py + 3, 3, 10);
    ctx.fillStyle = '#4d5459';
    ctx.fillRect(px + 3, py + 5, 10, 2);
    ctx.fillRect(px + 3, py + 10, 10, 2);
    ctx.fillStyle = '#f2e6c9';
    ctx.fillRect(px + 5, py + 2, 6, 2);
  } else {
    ctx.fillStyle = '#472c18';
    ctx.fillRect(px + 2, py + 2, 12, 12);
    ctx.fillStyle = active ? '#c9934c' : '#a8703e';
    ctx.fillRect(px + 3, py + 3, 10, 10);
    ctx.fillStyle = '#6b4322';
    ctx.fillRect(px + 3, py + 7, 10, 1);
    // cross brace
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(px + 4 + i, py + 4 + i, 1, 1);
    }
    ctx.fillStyle = '#d9ab72';
    ctx.fillRect(px + 3, py + 3, 9, 1);
  }
  if (active) {
    ctx.fillStyle = '#f5c049';
    ctx.fillRect(px + 6, py + 1, 4, 1);
  }
}

export function drawPlate(ctx: CanvasRenderingContext2D, px: number, py: number, pressed: boolean) {
  ctx.fillStyle = '#5c5549';
  ctx.fillRect(px + 2, py + 2, 12, 12);
  ctx.fillStyle = pressed ? '#3e9c6f' : '#d1a858';
  ctx.fillRect(px + 3, py + (pressed ? 4 : 3), 10, pressed ? 9 : 10);
  ctx.fillStyle = pressed ? '#78e0a9' : '#ffe299';
  ctx.fillRect(px + 5, py + (pressed ? 6 : 5), 6, 6);
  ctx.fillStyle = '#3b3329';
  ctx.fillRect(px + 7, py + (pressed ? 8 : 7), 2, 2);
}

export function drawGate(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  w: number,
  h: number,
  style: 'wood' | 'iron' | 'hedge',
  open: boolean
) {
  if (open) {
    // Low golden flower petals / open hinges cue
    if (style === 'hedge') {
      ctx.fillStyle = '#f5c049';
      ctx.fillRect(px + 2, py + 4, 3, 3);
      ctx.fillRect(px + w * TILE - 5, py + 8, 3, 3);
    } else {
      ctx.fillStyle = '#6b4d33';
      ctx.fillRect(px, py + 2, 2, h * TILE - 4);
      ctx.fillRect(px + w * TILE - 2, py + 2, 2, h * TILE - 4);
    }
    return;
  }

  if (style === 'hedge') {
    for (let dx = 0; dx < w; dx++) {
      const gx = px + dx * TILE;
      drawHedge(ctx, gx, py);
      // Giant sleeping sunflower heads!
      ctx.fillStyle = '#d98a1c';
      ctx.fillRect(gx + 5, py + 4, 6, 6);
      ctx.fillStyle = '#f5c049';
      ctx.fillRect(gx + 6, py + 3, 4, 8);
      ctx.fillRect(gx + 4, py + 5, 8, 4);
      ctx.fillStyle = '#5c3415';
      ctx.fillRect(gx + 6, py + 5, 4, 4);
    }
    return;
  }

  const widthPx = w * TILE;
  const heightPx = h * TILE;
  if (style === 'iron') {
    ctx.fillStyle = '#2d333b';
    ctx.fillRect(px + 1, py + 2, widthPx - 2, heightPx - 4);
    ctx.fillStyle = '#576270';
    for (let bx = px + 3; bx < px + widthPx - 2; bx += 5) {
      ctx.fillRect(bx, py + 1, 2, heightPx - 2);
    }
    // gold lock clasp
    ctx.fillStyle = '#e59a24';
    ctx.fillRect(px + Math.floor(widthPx / 2) - 3, py + Math.floor(heightPx / 2) - 3, 6, 6);
    ctx.fillStyle = '#ffe599';
    ctx.fillRect(px + Math.floor(widthPx / 2) - 1, py + Math.floor(heightPx / 2) - 1, 2, 2);
  } else {
    ctx.fillStyle = '#472c18';
    ctx.fillRect(px + 1, py + 2, widthPx - 2, heightPx - 3);
    ctx.fillStyle = '#9e683b';
    ctx.fillRect(px + 2, py + 3, widthPx - 4, heightPx - 5);
    ctx.fillStyle = '#c48f5a';
    ctx.fillRect(px + 2, py + 3, widthPx - 4, 2);
    ctx.fillStyle = '#3d2a1f';
    ctx.fillRect(px + Math.floor(widthPx / 2) - 1, py + 3, 2, heightPx - 5);
  }
}

export function drawLantern(ctx: CanvasRenderingContext2D, px: number, py: number, lit: boolean, time: number) {
  ctx.fillStyle = 'rgba(20, 14, 10, 0.28)';
  ctx.fillRect(px + 4, py + 13, 8, 2);
  ctx.fillStyle = '#47362b';
  ctx.fillRect(px + 7, py + 6, 2, 8);
  ctx.fillRect(px + 5, py + 13, 6, 2);
  ctx.fillStyle = '#2d231c';
  ctx.fillRect(px + 5, py + 2, 6, 6);
  if (lit) {
    const flicker = Math.sin(time * 9 + px) * 0.5 + 0.5;
    ctx.fillStyle = flicker > 0.4 ? '#ffd25a' : '#f59f24';
    ctx.fillRect(px + 6, py + 3, 4, 4);
    ctx.fillStyle = '#fff9d6';
    ctx.fillRect(px + 7, py + 4, 2, 2);
  } else {
    ctx.fillStyle = '#6b6f75';
    ctx.fillRect(px + 6, py + 3, 4, 4);
  }
}

export function drawStation(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  kind: StationDef['kind'],
  time: number
) {
  if (kind === 'notice_board') {
    ctx.fillStyle = 'rgba(20,14,10,0.3)';
    ctx.fillRect(px + 2, py + 12, 12, 3);
    ctx.fillStyle = '#4d3018';
    ctx.fillRect(px + 2, py + 8, 2, 6);
    ctx.fillRect(px + 12, py + 8, 2, 6);
    ctx.fillStyle = '#3d2412';
    ctx.fillRect(px + 1, py + 1, 14, 9);
    ctx.fillStyle = '#a37142';
    ctx.fillRect(px + 2, py + 2, 12, 7);
    // Pinned parchment notes
    ctx.fillStyle = '#fff5d9';
    ctx.fillRect(px + 3, py + 3, 4, 4);
    ctx.fillRect(px + 8, py + 3, 5, 3);
    ctx.fillStyle = '#d9483b';
    ctx.fillRect(px + 4, py + 3, 1, 1);
    ctx.fillRect(px + 10, py + 3, 1, 1);
    ctx.fillStyle = '#e59a24';
    ctx.fillRect(px + 9, py + 6, 3, 2);
    return;
  }

  if (kind === 'house_sign') {
    ctx.fillStyle = 'rgba(20,14,10,0.28)';
    ctx.fillRect(px + 4, py + 12, 8, 3);
    ctx.fillStyle = '#5c3a20';
    ctx.fillRect(px + 7, py + 7, 2, 7);
    ctx.fillStyle = '#2d4739';
    ctx.fillRect(px + 2, py + 2, 12, 7);
    ctx.fillStyle = '#4f8a6b';
    ctx.fillRect(px + 3, py + 3, 10, 5);
    ctx.fillStyle = '#ffe599';
    ctx.fillRect(px + 5, py + 4, 6, 1);
    ctx.fillRect(px + 4, py + 6, 8, 1);
    return;
  }

  if (kind === 'house_door') {
    // Subtle shimmering doormat cue right in front of cottage door
    const pulse = Math.sin(time * 3) * 0.2 + 0.55;
    ctx.fillStyle = `rgba(255, 226, 130, ${pulse})`;
    ctx.fillRect(px + 3, py + 6, 10, 5);
    ctx.fillStyle = '#85532c';
    ctx.fillRect(px + 4, py + 7, 8, 3);
    return;
  }

  if (kind === 'house_exit') {
    ctx.fillStyle = '#d99e4e';
    ctx.fillRect(px + 2, py + 4, 12, 8);
    ctx.fillStyle = '#ffe699';
    ctx.fillRect(px + 5, py + 6, 6, 4);
    return;
  }

  if (kind === 'campfire') {
    ctx.fillStyle = 'rgba(20,14,10,0.35)';
    ctx.fillRect(px + 2, py + 10, 12, 4);
    ctx.fillStyle = '#6e6a63';
    ctx.fillRect(px + 2, py + 9, 3, 3);
    ctx.fillRect(px + 11, py + 9, 3, 3);
    ctx.fillRect(px + 5, py + 11, 6, 2);
    ctx.fillStyle = '#5c361a';
    ctx.fillRect(px + 4, py + 8, 8, 3);
    const flicker = Math.floor(time * 8) % 2;
    ctx.fillStyle = '#d9483b';
    ctx.fillRect(px + 5, py + 4 + flicker, 6, 6 - flicker);
    ctx.fillStyle = '#f5a623';
    ctx.fillRect(px + 6, py + 5, 4, 4);
    ctx.fillStyle = '#fff5c2';
    ctx.fillRect(px + 7, py + 6 + (1 - flicker), 2, 2);
    return;
  }

  if (kind === 'mirror_receptor') {
    ctx.fillStyle = 'rgba(20,14,10,0.3)';
    ctx.fillRect(px + 3, py + 11, 10, 3);
    ctx.fillStyle = '#5e584e';
    ctx.fillRect(px + 4, py + 7, 8, 6);
    ctx.fillStyle = '#999284';
    ctx.fillRect(px + 5, py + 6, 6, 4);
    const glow = Math.sin(time * 5) > 0 ? '#ffe582' : '#8cd8ff';
    ctx.fillStyle = '#2979b8';
    ctx.fillRect(px + 5, py + 2, 6, 6);
    ctx.fillStyle = glow;
    ctx.fillRect(px + 6, py + 3, 4, 4);
    return;
  }
  if (kind === 'waystone') {
    // Fast-travel wooden compass signpost with glowing gold crystal diamond!
    ctx.fillStyle = 'rgba(20,14,10,0.34)';
    ctx.fillRect(px + 3, py + 12, 10, 3);
    ctx.fillStyle = '#5c5549';
    ctx.fillRect(px + 4, py + 10, 8, 4);
    ctx.fillStyle = '#5c3a20';
    ctx.fillRect(px + 7, py + 5, 2, 7);
    ctx.fillStyle = '#3b2312';
    ctx.fillRect(px + 2, py + 2, 12, 5);
    ctx.fillStyle = '#c48f5a';
    ctx.fillRect(px + 3, py + 3, 10, 3);
    const glow = Math.sin(time * 5 + px) > 0 ? '#9ef0ff' : '#ffd866';
    ctx.fillStyle = '#2979b8';
    ctx.fillRect(px + 6, py - 1, 4, 4);
    ctx.fillStyle = glow;
    ctx.fillRect(px + 7, py, 2, 2);
    return;
  }

  if (kind === 'royal_banner') {
    ctx.fillStyle = 'rgba(20,14,10,0.28)';
    ctx.fillRect(px + 5, py + 12, 6, 3);
    ctx.fillStyle = '#5c3a20';
    ctx.fillRect(px + 7, py + 1, 2, 13);
    ctx.fillStyle = '#e59a24';
    ctx.fillRect(px + 6, py, 4, 2);
    const wave = Math.sin(time * 4 + px) > 0 ? 1 : 0;
    ctx.fillStyle = '#2c538c';
    ctx.fillRect(px + 9, py + 2, 5 + wave, 8);
    ctx.fillStyle = '#f5c049';
    ctx.fillRect(px + 10, py + 4, 3, 3);
    return;
  }

  if (kind === 'signpost') {
    ctx.fillStyle = 'rgba(20,14,10,0.28)';
    ctx.fillRect(px + 4, py + 12, 8, 3);
    ctx.fillStyle = '#5c3a20';
    ctx.fillRect(px + 7, py + 7, 2, 7);
    ctx.fillStyle = '#3b2312';
    ctx.fillRect(px + 2, py + 2, 12, 7);
    ctx.fillStyle = '#b07b48';
    ctx.fillRect(px + 3, py + 3, 10, 5);
    ctx.fillStyle = '#f2e0b6';
    ctx.fillRect(px + 4, py + 4, 6, 1);
    ctx.fillRect(px + 4, py + 6, 8, 1);
    return;
  }

  ctx.fillStyle = 'rgba(20,14,10,0.34)';
  ctx.fillRect(px + 1, py + 11, 14, 4);

  if (kind === 'alembic') {
    ctx.fillStyle = '#6b3e1b';
    ctx.fillRect(px + 2, py + 9, 12, 5);
    ctx.fillStyle = '#c4833d';
    ctx.fillRect(px + 3, py + 4, 10, 6);
    ctx.fillStyle = '#7ed9ff';
    ctx.fillRect(px + 5, py + 5, 6, 4);
    ctx.fillStyle = '#e59a24';
    ctx.fillRect(px + 6, py + 1, 4, 4);
    if (Math.sin(time * 6) > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 7, py + 2, 1, 2);
    }
    return;
  }

  if (kind === 'shrine_basin') {
    ctx.fillStyle = '#6e695c';
    ctx.fillRect(px + 1, py + 5, 14, 9);
    ctx.fillStyle = '#a8a293';
    ctx.fillRect(px + 2, py + 3, 12, 7);
    const glow = Math.sin(time * 5) > 0 ? '#ffd866' : '#c89eff';
    ctx.fillStyle = '#5c3b9c';
    ctx.fillRect(px + 3, py + 4, 10, 4);
    ctx.fillStyle = glow;
    ctx.fillRect(px + 5, py + 5, 6, 2);
    return;
  }

  // Cauldron / Master cauldron
  const liquid = kind === 'master_cauldron' ? '#a26ae8' : '#4ec986';
  const bubble = kind === 'master_cauldron' ? '#ecd4ff' : '#c6ffe0';
  ctx.fillStyle = '#232429';
  ctx.fillRect(px + 2, py + 5, 12, 9);
  ctx.fillRect(px + 1, py + 6, 14, 6);
  ctx.fillStyle = '#3c404a';
  ctx.fillRect(px + 3, py + 4, 10, 3);
  ctx.fillStyle = liquid;
  ctx.fillRect(px + 3, py + 4, 10, 3);
  ctx.fillStyle = '#525763';
  ctx.fillRect(px + 3, py + 8, 3, 3);
  // bubbles
  const by = Math.floor(time * 4) % 3;
  ctx.fillStyle = bubble;
  ctx.fillRect(px + 5 + by, py + 2 - (by === 2 ? 1 : 0), 2, 2);
  ctx.fillRect(px + 10 - by, py + 4, 1, 1);
  // ember under pot
  ctx.fillStyle = Math.sin(time * 11) > 0 ? '#f59f24' : '#d9483b';
  ctx.fillRect(px + 5, py + 13, 6, 2);
}

export function drawBuilding(ctx: CanvasRenderingContext2D, b: BuildingDef, time: number, houseLevel: 1 | 2 | 3 = 1) {
  const px = b.x * TILE;
  const py = b.y * TILE;
  const pw = b.w * TILE;
  const ph = b.h * TILE;

  if (b.kind === 'echo_well') {
    ctx.fillStyle = 'rgba(18, 22, 20, 0.35)';
    ctx.fillRect(px + 2, py + ph - 3, pw - 4, 5);
    ctx.fillStyle = '#57534a';
    ctx.fillRect(px + 3, py + 10, pw - 6, ph - 12);
    ctx.fillStyle = '#878277';
    ctx.fillRect(px + 4, py + 9, pw - 8, ph - 14);
    ctx.fillStyle = '#2c5875';
    ctx.fillRect(px + 7, py + 12, pw - 14, ph - 19);
    const shimmer = Math.sin(time * 4) > 0 ? '#9de2ff' : '#58a8d4';
    ctx.fillStyle = shimmer;
    ctx.fillRect(px + 10, py + 14, 5, 2);
    // Wooden roof posts
    ctx.fillStyle = '#54351c';
    ctx.fillRect(px + 4, py + 3, 2, 12);
    ctx.fillRect(px + pw - 6, py + 3, 2, 12);
    ctx.fillStyle = '#2f5e4d';
    ctx.fillRect(px + 1, py + 1, pw - 2, 6);
    ctx.fillStyle = '#4f8f76';
    ctx.fillRect(px + 3, py + 2, pw - 6, 3);
    return;
  }

  if (b.kind === 'castle_keep') {
    drawCastleKeep(ctx, px, py, pw, ph, time);
    return;
  }
  if (b.kind === 'clock_tower') {
    drawClockTower(ctx, px, py, pw, ph, time);
    return;
  }
  if (b.kind === 'guild_hall') {
    drawGuildHall(ctx, px, py, pw, ph);
    return;
  }
  if (b.kind === 'royal_fountain') {
    drawRoyalFountain(ctx, px, py, pw, ph, time);
    return;
  }
  if (b.kind === 'market_stall_red' || b.kind === 'market_stall_blue' || b.kind === 'market_stall_gold') {
    drawMarketStall(ctx, px, py, pw, ph, b.kind);
    return;
  }
  if (b.kind === 'ranger_cabin') {
    drawRangerCabin(ctx, px, py, pw, ph, time);
    return;
  }

  if (b.kind === 'player_house') {
    drawPlayerHouse(ctx, px, py, pw, ph, houseLevel, time);
    return;
  }

  if (b.kind === 'fountain') {
    ctx.fillStyle = 'rgba(20,25,28,0.28)';
    ctx.fillRect(px + 1, py + ph - 3, pw - 2, 5);
    ctx.fillStyle = '#736f65';
    ctx.fillRect(px + 1, py + 2, pw - 2, ph - 4);
    ctx.fillStyle = '#b8b2a4';
    ctx.fillRect(px + 2, py + 3, pw - 4, ph - 6);
    ctx.fillStyle = '#3d8bc2';
    ctx.fillRect(px + 5, py + 6, pw - 10, ph - 12);
    // center spout
    ctx.fillStyle = '#d4cec0';
    ctx.fillRect(px + pw / 2 - 3, py + ph / 2 - 5, 6, 8);
    const wave = Math.floor(time * 6) % 3;
    ctx.fillStyle = '#bceaff';
    ctx.fillRect(px + pw / 2 - 2, py + ph / 2 - 7 - wave, 4, 3);
    ctx.fillRect(px + 8 + wave * 2, py + 10, 4, 1);
    ctx.fillRect(px + pw - 13 - wave * 2, py + ph - 10, 4, 1);
    return;
  }

  if (b.kind === 'shrine_arch') {
    // Grand ceremonial arch with golden sun crest
    ctx.fillStyle = 'rgba(20, 16, 12, 0.32)';
    ctx.fillRect(px + 2, py + ph - 2, pw - 4, 4);
    ctx.fillStyle = '#635d52';
    ctx.fillRect(px + 4, py + 6, 8, ph - 6);
    ctx.fillRect(px + pw - 12, py + 6, 8, ph - 6);
    ctx.fillStyle = '#b85d43';
    ctx.fillRect(px, py + 2, pw, 8);
    ctx.fillStyle = '#d97655';
    ctx.fillRect(px + 2, py + 3, pw - 4, 3);
    // Golden sun emblem
    ctx.fillStyle = '#e59a24';
    ctx.fillRect(px + pw / 2 - 6, py, 12, 10);
    ctx.fillStyle = '#ffe28a';
    ctx.fillRect(px + pw / 2 - 3, py + 2, 6, 6);
    return;
  }

  if (b.kind === 'windmill') {
    ctx.fillStyle = 'rgba(20,16,12,0.32)';
    ctx.fillRect(px + 4, py + ph - 2, pw - 8, 5);
    // Tapered stone tower
    ctx.fillStyle = '#e8dcc3';
    ctx.fillRect(px + 9, py + 12, pw - 18, ph - 12);
    ctx.fillStyle = '#cfc0a1';
    ctx.fillRect(px + pw - 14, py + 12, 5, ph - 12);
    // Wooden roof cap
    ctx.fillStyle = '#8f4733';
    ctx.fillRect(px + 7, py + 6, pw - 14, 9);
    ctx.fillRect(px + 12, py + 2, pw - 24, 5);
    // Door
    ctx.fillStyle = '#4d2f1a';
    ctx.fillRect(px + pw / 2 - 4, py + ph - 11, 8, 11);
    // Rotating sails
    const cx = px + pw / 2;
    const cy = py + 18;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * 0.9);
    ctx.fillStyle = '#5c381c';
    ctx.fillRect(-18, -1, 36, 2);
    ctx.fillRect(-1, -18, 2, 36);
    ctx.fillStyle = '#fff5dc';
    ctx.fillRect(4, -5, 13, 4);
    ctx.fillRect(-17, 1, 13, 4);
    ctx.fillRect(1, 4, 4, 13);
    ctx.fillRect(-5, -17, 4, 13);
    ctx.restore();
    return;
  }

  if (b.kind === 'greenhouse') {
    ctx.fillStyle = 'rgba(20,30,18,0.28)';
    ctx.fillRect(px + 2, py + ph - 2, pw - 4, 4);
    ctx.fillStyle = '#4f3a29';
    ctx.fillRect(px + 2, py + 14, pw - 4, ph - 14);
    ctx.fillStyle = '#92d4db';
    ctx.fillRect(px + 4, py + 6, pw - 8, ph - 10);
    ctx.fillStyle = '#c8f2f5';
    ctx.fillRect(px + 6, py + 8, 8, ph - 18);
    // wooden ribs
    ctx.fillStyle = '#5e432e';
    ctx.fillRect(px + 2, py + 5, pw - 4, 3);
    ctx.fillRect(px + pw / 2 - 1, py + 5, 2, ph - 5);
    ctx.fillRect(px + 4, py + 18, pw - 8, 2);
    // plants inside
    ctx.fillStyle = '#3f8a48';
    ctx.fillRect(px + 8, py + ph - 14, 10, 8);
    ctx.fillRect(px + pw - 18, py + ph - 13, 8, 7);
    return;
  }

  // Cozy cottage (apothecary / bakery)
  const roofMain = b.kind === 'apothecary' ? '#3d7d63' : '#b8543d';
  const roofLight = b.kind === 'apothecary' ? '#57a685' : '#d67456';
  ctx.fillStyle = 'rgba(22, 16, 12, 0.3)';
  ctx.fillRect(px + 2, py + ph - 2, pw - 4, 5);
  // walls
  ctx.fillStyle = '#f2e6cc';
  ctx.fillRect(px + 4, py + 18, pw - 8, ph - 18);
  ctx.fillStyle = '#d9c9a9';
  ctx.fillRect(px + pw - 10, py + 18, 6, ph - 18);
  // timber frame
  ctx.fillStyle = '#5e3d24';
  ctx.fillRect(px + 4, py + 18, 3, ph - 18);
  ctx.fillRect(px + pw - 7, py + 18, 3, ph - 18);
  // roof
  ctx.fillStyle = roofMain;
  ctx.fillRect(px + 1, py + 6, pw - 2, 16);
  ctx.fillRect(px + 5, py + 2, pw - 10, 6);
  ctx.fillStyle = roofLight;
  ctx.fillRect(px + 3, py + 7, pw - 6, 4);
  ctx.fillRect(px + 7, py + 3, pw - 14, 2);
  // chimney + gentle puff of smoke
  ctx.fillStyle = '#6e5f54';
  ctx.fillRect(px + pw - 14, py - 2, 6, 10);
  const puff = (time * 8) % 10;
  ctx.fillStyle = 'rgba(255, 250, 240, 0.55)';
  ctx.fillRect(px + pw - 13, py - 6 - puff * 0.6, 4, 3);
  // door & glowing window
  ctx.fillStyle = '#472c18';
  ctx.fillRect(px + pw / 2 - 5, py + ph - 13, 10, 13);
  ctx.fillStyle = '#754929';
  ctx.fillRect(px + pw / 2 - 4, py + ph - 12, 8, 12);
  ctx.fillStyle = '#f5c049';
  ctx.fillRect(px + pw / 2 + 2, py + ph - 7, 1, 1);
  // window
  ctx.fillStyle = '#3b2b1e';
  ctx.fillRect(px + 10, py + ph - 15, 9, 8);
  ctx.fillStyle = '#ffe082';
  ctx.fillRect(px + 11, py + ph - 14, 7, 6);
  ctx.fillStyle = '#3b2b1e';
  ctx.fillRect(px + 14, py + ph - 14, 1, 6);
  ctx.fillRect(px + 11, py + ph - 11, 7, 1);
}

export function drawPickup(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  kind: 'herb' | 'relic' | 'coin' | 'material' | 'bread' | 'toolbox',
  ingredient: IngredientId | undefined,
  time: number,
  material?: MaterialId
) {
  const bob = Math.round(Math.sin(time * 4.5 + px) * 1.4);
  ctx.fillStyle = 'rgba(20, 18, 12, 0.25)';
  ctx.fillRect(px + 4, py + 12, 8, 2);

  if (kind === 'toolbox') {
    ctx.fillStyle = 'rgba(255, 224, 102, 0.35)';
    ctx.fillRect(px + 1, py + 3 + bob, 14, 10);
    ctx.fillStyle = '#3d2412';
    ctx.fillRect(px + 2, py + 5 + bob, 12, 8);
    ctx.fillStyle = '#b86832';
    ctx.fillRect(px + 3, py + 6 + bob, 10, 6);
    ctx.fillStyle = '#e59a24';
    ctx.fillRect(px + 6, py + 8 + bob, 4, 2);
    ctx.fillStyle = '#754621';
    ctx.fillRect(px + 5, py + 3 + bob, 6, 2);
    return;
  }

  if (kind === 'bread') {
    ctx.fillStyle = '#754319';
    ctx.fillRect(px + 3, py + 5 + bob, 10, 6);
    ctx.fillStyle = '#e09d4c';
    ctx.fillRect(px + 4, py + 6 + bob, 8, 4);
    ctx.fillStyle = '#ffd88a';
    ctx.fillRect(px + 5, py + 6 + bob, 5, 2);
    return;
  }

  if (kind === 'material') {
    const col =
      material === 'stone'
        ? ['#464a4f', '#8f9499', '#d4d9de']
        : material === 'clay'
        ? ['#61321f', '#b86a4b', '#e09a7c']
        : material === 'glass_shard'
        ? ['#296578', '#6ec0d9', '#e0faff']
        : material === 'iron_hinge'
        ? ['#262d36', '#566270', '#b8c6d6']
        : ['#4d2f18', '#9c6639', '#d19a66'];
    ctx.fillStyle = col[0];
    ctx.fillRect(px + 4, py + 4 + bob, 8, 8);
    ctx.fillStyle = col[1];
    ctx.fillRect(px + 5, py + 5 + bob, 6, 6);
    ctx.fillStyle = col[2];
    ctx.fillRect(px + 5, py + 5 + bob, 3, 2);
    return;
  }

  if (kind === 'coin') {
    ctx.fillStyle = '#c47b14';
    ctx.fillRect(px + 5, py + 4 + bob, 6, 7);
    ctx.fillStyle = '#ffd859';
    ctx.fillRect(px + 6, py + 5 + bob, 4, 5);
    ctx.fillStyle = '#fff9d6';
    ctx.fillRect(px + 6, py + 5 + bob, 2, 2);
    return;
  }

  if (kind === 'relic') {
    // Glowing golden sparkle halo
    ctx.fillStyle = 'rgba(255, 224, 102, 0.45)';
    ctx.fillRect(px + 2, py + 2 + bob, 12, 11);
    ctx.fillStyle = '#855312';
    ctx.fillRect(px + 4, py + 3 + bob, 8, 9);
    ctx.fillStyle = '#ffd24c';
    ctx.fillRect(px + 5, py + 4 + bob, 6, 7);
    ctx.fillStyle = '#fff9d9';
    ctx.fillRect(px + 6, py + 5 + bob, 4, 2);
    return;
  }

  // Herb pickup by ingredient
  const cy = py + 3 + bob;
  switch (ingredient) {
    case 'sunberry':
      ctx.fillStyle = '#337a43';
      ctx.fillRect(px + 5, cy, 6, 3);
      ctx.fillStyle = '#7d2018';
      ctx.fillRect(px + 4, cy + 2, 8, 7);
      ctx.fillStyle = '#d9483b';
      ctx.fillRect(px + 5, cy + 3, 6, 5);
      ctx.fillStyle = '#ff9c80';
      ctx.fillRect(px + 6, cy + 3, 2, 2);
      break;
    case 'moonleaf':
      ctx.fillStyle = '#194d34';
      ctx.fillRect(px + 4, cy + 1, 8, 8);
      ctx.fillStyle = '#329666';
      ctx.fillRect(px + 5, cy + 2, 6, 6);
      ctx.fillStyle = '#87f0b7';
      ctx.fillRect(px + 6, cy + 2, 2, 4);
      break;
    case 'wild_honey':
      ctx.fillStyle = '#7d4d0c';
      ctx.fillRect(px + 4, cy + 2, 8, 7);
      ctx.fillStyle = '#e59a24';
      ctx.fillRect(px + 5, cy + 3, 6, 5);
      ctx.fillStyle = '#ffe582';
      ctx.fillRect(px + 6, cy + 3, 2, 2);
      break;
    case 'river_crystal':
      ctx.fillStyle = '#174469';
      ctx.fillRect(px + 5, cy, 6, 9);
      ctx.fillStyle = '#398bc4';
      ctx.fillRect(px + 6, cy + 1, 4, 7);
      ctx.fillStyle = '#a8e6ff';
      ctx.fillRect(px + 6, cy + 2, 2, 3);
      break;
    case 'ember_spice':
      ctx.fillStyle = '#6e2d08';
      ctx.fillRect(px + 4, cy + 1, 8, 8);
      ctx.fillStyle = '#d96926';
      ctx.fillRect(px + 5, cy + 2, 6, 6);
      ctx.fillStyle = '#ffc97a';
      ctx.fillRect(px + 6, cy + 2, 2, 3);
      break;
    case 'star_blossom':
      ctx.fillStyle = '#41236b';
      ctx.fillRect(px + 3, cy + 2, 10, 6);
      ctx.fillRect(px + 5, cy, 6, 10);
      ctx.fillStyle = '#a370e8';
      ctx.fillRect(px + 4, cy + 3, 8, 4);
      ctx.fillRect(px + 6, cy + 1, 4, 8);
      ctx.fillStyle = '#fff099';
      ctx.fillRect(px + 7, cy + 4, 2, 2);
      break;
  }
}

export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  dir: Direction,
  role: 'player' | NpcSpriteRole,
  walkFrame: number,
  time: number
) {
  const stepOffset = walkFrame > 0 ? Math.round(Math.sin(walkFrame * Math.PI) * 1.2) : 0;
  const breathe = walkFrame === 0 ? Math.round(Math.sin(time * 2.5 + px) * 0.5) : 0;
  const y = py - stepOffset + breathe;

  ctx.fillStyle = 'rgba(20, 14, 10, 0.34)';
  ctx.fillRect(px + 4, py + 13, 8, 3);

  const palettes: Record<'player' | NpcSpriteRole, { hair: string; coat: string; accent: string; skin: string; hat: string }> = {
    player: { hair: '#5e351e', coat: '#328263', accent: '#f0b843', skin: '#f2ccb0', hat: '#2c6950' },
    elder: { hair: '#d9d4c7', coat: '#634c82', accent: '#e59a24', skin: '#ecc3a4', hat: '' },
    baker: { hair: '#8a5632', coat: '#f2ece1', accent: '#c85038', skin: '#f0c5a5', hat: '#ffffff' },
    gardener: { hair: '#a84e2e', coat: '#4f8a4b', accent: '#f5c049', skin: '#f2ccb0', hat: '#d9b566' },
    miller: { hair: '#4a3d33', coat: '#4e7396', accent: '#d9c49c', skin: '#e8bc9c', hat: '#7d5738' },
    explorer: { hair: '#2e3842', coat: '#3d5e59', accent: '#d97643', skin: '#e8be9e', hat: '#29403c' },
    guard: { hair: '#3b332c', coat: '#395a8a', accent: '#d4dce6', skin: '#ecc3a4', hat: '#738294' },
    florist: { hair: '#7d3a4b', coat: '#d97b93', accent: '#fff0d6', skin: '#f5d2ba', hat: '' },
    smith: { hair: '#29221d', coat: '#52443b', accent: '#c86032', skin: '#e0b08d', hat: '' },
    bard: { hair: '#b87a2e', coat: '#734599', accent: '#ffd866', skin: '#f2ccb0', hat: '#502f6b' },
    ranger: { hair: '#473624', coat: '#2d5c40', accent: '#c48f5a', skin: '#e6b896', hat: '#21422e' },
    merchant: { hair: '#3d281c', coat: '#a63838', accent: '#ffd859', skin: '#ebb994', hat: '#7a2525' },
    captain: { hair: '#383029', coat: '#214266', accent: '#f0b843', skin: '#e6b694', hat: '#1a324d' },
    miner: { hair: '#523424', coat: '#6e5847', accent: '#7ce3ff', skin: '#e3b28f', hat: '#b8861e' },
    shrine_keeper: { hair: '#2e2030', coat: '#f7f2eb', accent: '#d94848', skin: '#f7d8c6', hat: '#f29eb3' },
  };
  const pal = palettes[role];

  // Boots
  const lFoot = walkFrame === 1 ? -1 : 0;
  const rFoot = walkFrame === 2 ? -1 : 0;
  ctx.fillStyle = '#3b2416';
  ctx.fillRect(px + 5, py + 12 + lFoot, 2, 2);
  ctx.fillRect(px + 9, py + 12 + rFoot, 2, 2);

  // Body / tunic
  ctx.fillStyle = pal.coat;
  ctx.fillRect(px + 4, y + 7, 8, 6);
  // apron / scarf
  ctx.fillStyle = pal.accent;
  if (dir === 'up') {
    ctx.fillRect(px + 5, y + 7, 6, 2);
  } else {
    ctx.fillRect(px + 6, y + 8, 4, 4);
  }

  // Head
  ctx.fillStyle = pal.skin;
  ctx.fillRect(px + 4, y + 2, 8, 6);

  // Hair
  ctx.fillStyle = pal.hair;
  if (dir === 'up') {
    ctx.fillRect(px + 4, y + 1, 8, 6);
  } else {
    ctx.fillRect(px + 4, y + 1, 8, 2);
    if (dir === 'left') ctx.fillRect(px + 9, y + 2, 3, 4);
    else if (dir === 'right') ctx.fillRect(px + 4, y + 2, 3, 4);
  }

  // Hat
  if (pal.hat) {
    ctx.fillStyle = pal.hat;
    ctx.fillRect(px + 3, y + 0, 10, 2);
    ctx.fillRect(px + 5, y - 2, 6, 2);
  }

  // Eyes (unless facing up)
  if (dir !== 'up') {
    ctx.fillStyle = '#241811';
    if (dir === 'down') {
      ctx.fillRect(px + 5, y + 5, 1, 2);
      ctx.fillRect(px + 10, y + 5, 1, 2);
    } else if (dir === 'left') {
      ctx.fillRect(px + 5, y + 5, 1, 2);
    } else {
      ctx.fillRect(px + 10, y + 5, 1, 2);
    }
  }
}

// =========================================================================
// V2.0 OPEN-WORLD TILES, HOUSING, PUZZLES, RESOURCES & FURNITURE
// =========================================================================

export function drawMossFloor(ctx: CanvasRenderingContext2D, px: number, py: number, variant: number) {
  ctx.fillStyle = '#4f7a49';
  ctx.fillRect(px, py, TILE, TILE);
  ctx.fillStyle = '#41693d';
  ctx.fillRect(px + ((variant * 7) % 10), py + ((variant * 5) % 10), 4, 3);
  ctx.fillStyle = '#629459';
  ctx.fillRect(px + ((variant * 3 + 2) % 12), py + ((variant * 11 + 3) % 12), 2, 2);
  if (variant % 5 === 0) {
    // tiny glowing mushroom speck
    ctx.fillStyle = '#d9b88f';
    ctx.fillRect(px + 6, py + 9, 2, 2);
    ctx.fillStyle = '#c45b47';
    ctx.fillRect(px + 5, py + 8, 4, 1);
  }
}

export function drawInteriorFloor(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.fillStyle = '#a87447';
  ctx.fillRect(px, py, TILE, TILE);
  for (let r = 0; r < 4; r++) {
    ctx.fillStyle = r % 2 === 0 ? '#bd8755' : '#b07b4a';
    ctx.fillRect(px, py + r * 4, TILE, 3);
    ctx.fillStyle = '#87572d';
    ctx.fillRect(px, py + r * 4 + 3, TILE, 1);
  }
}

export function drawInteriorWall(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.fillStyle = '#4a311f';
  ctx.fillRect(px, py, TILE, TILE);
  ctx.fillStyle = '#6e492e';
  ctx.fillRect(px + 1, py + 2, TILE - 2, TILE - 4);
  ctx.fillStyle = '#e8d8b7';
  ctx.fillRect(px + 1, py + 4, TILE - 2, 6);
  ctx.fillStyle = '#5c3b23';
  ctx.fillRect(px, py + 11, TILE, 3);
}

export function drawInteriorRugTile(ctx: CanvasRenderingContext2D, px: number, py: number) {
  drawInteriorFloor(ctx, px, py);
  ctx.fillStyle = '#9c3a2b';
  ctx.fillRect(px, py, TILE, TILE);
  ctx.fillStyle = '#c45b43';
  ctx.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
  ctx.fillStyle = '#e5b34c';
  ctx.fillRect(px + 3, py + 3, TILE - 6, 1);
  ctx.fillRect(px + 3, py + TILE - 4, TILE - 6, 1);
}

function drawPlayerHouse(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  pw: number,
  ph: number,
  level: 1 | 2 | 3,
  time: number
) {
  ctx.fillStyle = 'rgba(20, 14, 10, 0.34)';
  ctx.fillRect(px + 1, py + ph - 2, pw - 2, 5);

  const roofMain = level === 1 ? '#8c5332' : level === 2 ? '#347364' : '#3a5796';
  const roofLight = level === 1 ? '#b07046' : level === 2 ? '#529c8a' : '#5e82cc';
  const wallColor = level === 1 ? '#e3cfa8' : level === 2 ? '#f5ecd7' : '#fff7e6';

  // Walls
  ctx.fillStyle = wallColor;
  ctx.fillRect(px + 4, py + 18, pw - 8, ph - 18);
  ctx.fillStyle = '#cbb68e';
  ctx.fillRect(px + pw - 9, py + 18, 5, ph - 18);
  // Timber beams
  ctx.fillStyle = '#52341e';
  ctx.fillRect(px + 4, py + 18, 3, ph - 18);
  ctx.fillRect(px + pw - 7, py + 18, 3, ph - 18);

  // Roof
  ctx.fillStyle = roofMain;
  ctx.fillRect(px + 1, py + 6, pw - 2, 16);
  ctx.fillRect(px + 5, py + 2, pw - 10, 6);
  ctx.fillStyle = roofLight;
  ctx.fillRect(px + 3, py + 7, pw - 6, 4);
  if (level >= 2) {
    // Golden ridge trim
    ctx.fillStyle = '#e5b34c';
    ctx.fillRect(px + 5, py + 2, pw - 10, 2);
  }
  if (level === 3) {
    // Glowing conservatory glass skylight + lantern crest!
    ctx.fillStyle = '#9fe2f2';
    ctx.fillRect(px + 12, py + 8, 12, 8);
    ctx.fillStyle = '#e6fbff';
    ctx.fillRect(px + 14, py + 9, 4, 6);
    ctx.fillStyle = '#f5c049';
    ctx.fillRect(px + pw / 2 - 3, py - 2, 6, 5);
  }

  // Chimney smoke
  ctx.fillStyle = '#6e5f54';
  ctx.fillRect(px + pw - 14, py - 2, 6, 10);
  const puff = (time * 7) % 10;
  ctx.fillStyle = 'rgba(255, 250, 240, 0.52)';
  ctx.fillRect(px + pw - 13, py - 6 - puff * 0.6, 4, 3);

  // Door
  ctx.fillStyle = '#472c18';
  ctx.fillRect(px + 32 - 5, py + ph - 13, 10, 13);
  ctx.fillStyle = '#754929';
  ctx.fillRect(px + 32 - 4, py + ph - 12, 8, 12);
  ctx.fillStyle = '#f5c049';
  ctx.fillRect(px + 32 + 2, py + ph - 7, 1, 1);

  // Glowing warm window(s)
  ctx.fillStyle = '#3b2b1e';
  ctx.fillRect(px + 10, py + ph - 15, 9, 8);
  ctx.fillStyle = '#ffe082';
  ctx.fillRect(px + 11, py + ph - 14, 7, 6);
  if (level >= 2) {
    ctx.fillStyle = '#3b2b1e';
    ctx.fillRect(px + pw - 20, py + ph - 15, 9, 8);
    ctx.fillStyle = '#ffe082';
    ctx.fillRect(px + pw - 19, py + ph - 14, 7, 6);
  }
}

export function drawResourceNode(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  node: ResourceNodeDef,
  time: number
) {
  ctx.fillStyle = 'rgba(20, 14, 10, 0.3)';
  ctx.fillRect(px + 2, py + 11, 12, 4);

  if (node.kind === 'tree_stump') {
    ctx.fillStyle = '#4f3018';
    ctx.fillRect(px + 3, py + 6, 10, 8);
    ctx.fillStyle = '#7d4d27';
    ctx.fillRect(px + 4, py + 7, 8, 6);
    ctx.fillStyle = '#cfa06e';
    ctx.fillRect(px + 4, py + 4, 8, 4);
    ctx.fillStyle = '#9c6d3e';
    ctx.fillRect(px + 6, py + 5, 4, 2);
    return;
  }

  if (node.kind === 'pine_log') {
    ctx.fillStyle = '#472c18';
    ctx.fillRect(px + 1, py + 6, 14, 7);
    ctx.fillStyle = '#784826';
    ctx.fillRect(px + 2, py + 7, 12, 5);
    ctx.fillStyle = '#d1a473';
    ctx.fillRect(px + 2, py + 7, 2, 5);
    ctx.fillStyle = '#629459';
    ctx.fillRect(px + 8, py + 6, 3, 2);
    return;
  }

  if (node.kind === 'clay_mound') {
    ctx.fillStyle = '#6e3722';
    ctx.fillRect(px + 2, py + 8, 12, 6);
    ctx.fillStyle = '#b86a4b';
    ctx.fillRect(px + 3, py + 6, 10, 6);
    ctx.fillStyle = '#db9172';
    ctx.fillRect(px + 5, py + 6, 5, 3);
    return;
  }

  if (node.kind === 'crystal_rock') {
    ctx.fillStyle = '#464b52';
    ctx.fillRect(px + 2, py + 7, 12, 7);
    ctx.fillStyle = '#7d858f';
    ctx.fillRect(px + 3, py + 6, 10, 6);
    const sparkle = Math.sin(time * 4 + px) > 0 ? '#d9f8ff' : '#70c5e8';
    ctx.fillStyle = '#2979b8';
    ctx.fillRect(px + 4, py + 3, 4, 6);
    ctx.fillRect(px + 9, py + 4, 3, 5);
    ctx.fillStyle = sparkle;
    ctx.fillRect(px + 5, py + 4, 2, 3);
    ctx.fillRect(px + 10, py + 5, 1, 2);
    return;
  }

  // stone_rock
  ctx.fillStyle = '#464a4f';
  ctx.fillRect(px + 2, py + 6, 12, 8);
  ctx.fillStyle = '#858b91';
  ctx.fillRect(px + 3, py + 5, 10, 7);
  ctx.fillStyle = '#b8bec4';
  ctx.fillRect(px + 4, py + 5, 6, 3);
}

export function drawPuzzleEntity(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  entity: PuzzleEntity,
  state: number,
  solved: boolean,
  time: number
) {
  ctx.fillStyle = 'rgba(20, 14, 10, 0.3)';
  ctx.fillRect(px + 3, py + 12, 10, 3);

  if (entity.type === 'torch_sequence') {
    // Stone brazier + order pip runes (1..4)
    ctx.fillStyle = '#4f4a41';
    ctx.fillRect(px + 4, py + 6, 8, 8);
    ctx.fillStyle = '#7d7669';
    ctx.fillRect(px + 3, py + 5, 10, 3);
    const count = entity.order ?? 1;
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = solved || state > 0 ? '#ffd866' : '#c9b796';
      ctx.fillRect(px + 4 + i * 2, py + 11, 1, 2);
    }
    if (state > 0 || solved) {
      const f = Math.floor(time * 9 + px) % 2;
      ctx.fillStyle = '#e86a2c';
      ctx.fillRect(px + 5, py + 1 + f, 6, 5 - f);
      ctx.fillStyle = '#ffe582';
      ctx.fillRect(px + 6, py + 2, 4, 3);
    }
    return;
  }

  if (entity.type === 'sun_mirror') {
    // Stone swivel pedestal with angled shiny mirror facing N/E/S/W
    ctx.fillStyle = '#5c5549';
    ctx.fillRect(px + 3, py + 8, 10, 6);
    ctx.fillStyle = '#877d6d';
    ctx.fillRect(px + 4, py + 6, 8, 4);
    ctx.fillStyle = solved ? '#ffe582' : '#9ee5ff';
    const dir = state % 4;
    if (dir === 0) {
      // North facing
      ctx.fillRect(px + 4, py + 2, 8, 3);
      ctx.fillStyle = '#e59a24';
      ctx.fillRect(px + 7, py + 0, 2, 2);
    } else if (dir === 1) {
      // East facing
      ctx.fillRect(px + 9, py + 2, 3, 8);
      ctx.fillStyle = '#e59a24';
      ctx.fillRect(px + 13, py + 5, 2, 2);
    } else if (dir === 2) {
      // South facing
      ctx.fillRect(px + 4, py + 8, 8, 3);
      ctx.fillStyle = '#e59a24';
      ctx.fillRect(px + 7, py + 12, 2, 2);
    } else {
      // West facing
      ctx.fillRect(px + 4, py + 2, 3, 8);
      ctx.fillStyle = '#e59a24';
      ctx.fillRect(px + 1, py + 5, 2, 2);
    }
    return;
  }

  if (entity.type === 'sluice_gate') {
    // Wooden winch lever on stone base
    ctx.fillStyle = '#47433c';
    ctx.fillRect(px + 3, py + 8, 10, 6);
    ctx.fillStyle = '#756f64';
    ctx.fillRect(px + 4, py + 7, 8, 5);
    // Lever arm tilted left (off) or right (on)
    ctx.fillStyle = solved ? '#42b87b' : '#b86832';
    if (solved || state > 0) {
      ctx.fillRect(px + 8, py + 3, 2, 6);
      ctx.fillRect(px + 9, py + 2, 3, 3);
    } else {
      ctx.fillRect(px + 6, py + 3, 2, 6);
      ctx.fillRect(px + 4, py + 2, 3, 3);
    }
    return;
  }

  // chime_stone
  ctx.fillStyle = solved || state > 0 ? '#5c4b8a' : '#4e5459';
  ctx.fillRect(px + 4, py + 3, 8, 11);
  ctx.fillStyle = solved || state > 0 ? '#b494f5' : '#858f99';
  ctx.fillRect(px + 5, py + 4, 6, 8);
  const pips = entity.order ?? 1;
  for (let i = 0; i < pips; i++) {
    ctx.fillStyle = solved || state > 0 ? '#ffe582' : '#d6dce3';
    ctx.fillRect(px + 4 + i * 3, py + 6, 2, 2);
  }
}

export function drawCrop(ctx: CanvasRenderingContext2D, px: number, py: number, crop: CropPlot, time: number) {
  if (crop.watered) {
    ctx.fillStyle = 'rgba(28, 38, 52, 0.35)';
    ctx.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
  }
  if (!crop.seedId) return;

  if (crop.growthStage === 0) {
    ctx.fillStyle = '#d9be82';
    ctx.fillRect(px + 5, py + 8, 2, 2);
    ctx.fillRect(px + 9, py + 6, 2, 2);
  } else if (crop.growthStage === 1) {
    ctx.fillStyle = '#388749';
    ctx.fillRect(px + 7, py + 7, 2, 5);
    ctx.fillStyle = '#62bf6e';
    ctx.fillRect(px + 5, py + 7, 2, 2);
    ctx.fillRect(px + 9, py + 6, 2, 2);
  } else if (crop.growthStage === 2) {
    ctx.fillStyle = '#2a6b38';
    ctx.fillRect(px + 6, py + 5, 4, 7);
    ctx.fillStyle = '#6bd175';
    ctx.fillRect(px + 4, py + 6, 8, 3);
    ctx.fillRect(px + 6, py + 4, 4, 2);
  } else {
    // Stage 3: Ready to harvest with golden sparkle!
    drawPickup(ctx, px, py, 'herb', crop.seedId, time);
    ctx.fillStyle = Math.sin(time * 8) > 0 ? '#fff5b8' : '#ffd859';
    ctx.fillRect(px + 2, py + 2, 2, 2);
    ctx.fillRect(px + 12, py + 3, 2, 2);
  }
}

export function drawFurniture(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  id: FurnitureId,
  time: number
) {
  if (id === 'stone_path') {
    drawCobble(ctx, px, py, 2);
    return;
  }
  if (id === 'wood_fence') {
    ctx.fillStyle = 'rgba(20,14,10,0.22)';
    ctx.fillRect(px, py + 11, TILE, 3);
    ctx.fillStyle = '#855832';
    ctx.fillRect(px, py + 5, TILE, 2);
    ctx.fillRect(px, py + 9, TILE, 2);
    ctx.fillStyle = '#5c381c';
    ctx.fillRect(px + 1, py + 3, 3, 10);
    ctx.fillRect(px + 12, py + 3, 3, 10);
    return;
  }
  if (id === 'cozy_rug') {
    ctx.fillStyle = '#386e66';
    ctx.fillRect(px + 1, py + 2, 14, 12);
    ctx.fillStyle = '#579c90';
    ctx.fillRect(px + 2, py + 3, 12, 10);
    ctx.fillStyle = '#f2cc6b';
    ctx.fillRect(px + 4, py + 5, 8, 6);
    ctx.fillStyle = '#386e66';
    ctx.fillRect(px + 5, py + 6, 6, 4);
    return;
  }
  if (id === 'planter_box') {
    ctx.fillStyle = '#52341c';
    ctx.fillRect(px + 1, py + 2, 14, 12);
    ctx.fillStyle = '#9e6b3f';
    ctx.fillRect(px + 2, py + 3, 12, 10);
    ctx.fillStyle = '#593b22';
    ctx.fillRect(px + 3, py + 4, 10, 8);
    return;
  }

  // Ground shadow for solid furniture
  ctx.fillStyle = 'rgba(20, 14, 10, 0.3)';
  ctx.fillRect(px + 2, py + 12, 12, 3);

  if (id === 'wooden_bed') {
    ctx.fillStyle = '#52321b';
    ctx.fillRect(px + 1, py + 2, 14, 12);
    ctx.fillStyle = '#f5ecd7';
    ctx.fillRect(px + 2, py + 3, 12, 4); // pillow
    ctx.fillStyle = '#c85038';
    ctx.fillRect(px + 2, py + 7, 12, 6); // cozy red quilt
    ctx.fillStyle = '#e07a60';
    ctx.fillRect(px + 3, py + 8, 10, 2);
    return;
  }
  if (id === 'alchemy_table') {
    ctx.fillStyle = '#52321b';
    ctx.fillRect(px + 1, py + 6, 14, 8);
    ctx.fillStyle = '#8f5e35';
    ctx.fillRect(px + 2, py + 5, 12, 4);
    // Tiny potion bottles
    ctx.fillStyle = '#4ec986';
    ctx.fillRect(px + 3, py + 2, 3, 4);
    ctx.fillStyle = '#b485f0';
    ctx.fillRect(px + 7, py + 3, 3, 3);
    ctx.fillStyle = '#ffd866';
    ctx.fillRect(px + 11, py + 2, 2, 4);
    return;
  }
  if (id === 'herb_rack') {
    ctx.fillStyle = '#4d2f18';
    ctx.fillRect(px + 2, py + 1, 12, 13);
    ctx.fillStyle = '#8f5e35';
    ctx.fillRect(px + 3, py + 2, 10, 11);
    ctx.fillStyle = '#3b2412';
    ctx.fillRect(px + 3, py + 6, 10, 1);
    ctx.fillRect(px + 3, py + 10, 10, 1);
    // Hanging dried herbs & jars
    ctx.fillStyle = '#469e52';
    ctx.fillRect(px + 4, py + 3, 2, 3);
    ctx.fillRect(px + 8, py + 3, 2, 3);
    ctx.fillStyle = '#d9483b';
    ctx.fillRect(px + 11, py + 3, 2, 2);
    ctx.fillStyle = '#ffd866';
    ctx.fillRect(px + 4, py + 7, 3, 3);
    ctx.fillStyle = '#8cd8ff';
    ctx.fillRect(px + 9, py + 7, 3, 3);
    return;
  }
  if (id === 'bakery_oven') {
    ctx.fillStyle = '#5e564e';
    ctx.fillRect(px + 2, py + 2, 12, 12);
    ctx.fillStyle = '#9e533c';
    ctx.fillRect(px + 3, py + 3, 10, 10);
    ctx.fillStyle = '#241812';
    ctx.fillRect(px + 5, py + 7, 6, 5);
    const f = Math.sin(time * 9) > 0 ? '#ffd25a' : '#e86a2c';
    ctx.fillStyle = f;
    ctx.fillRect(px + 6, py + 9, 4, 3);
    return;
  }
  if (id === 'garden_lantern') {
    drawLantern(ctx, px, py, true, time);
    return;
  }
  // crystal_prism
  ctx.fillStyle = '#5c5850';
  ctx.fillRect(px + 4, py + 9, 8, 5);
  ctx.fillStyle = '#398bc4';
  ctx.fillRect(px + 5, py + 3, 6, 7);
  ctx.fillStyle = Math.sin(time * 5) > 0 ? '#e6fbff' : '#9fe2f2';
  ctx.fillRect(px + 6, py + 2, 4, 6);
}

// =========================================================================
// V3.0 GRAND REALM: ROYAL CITY, DEEP FOREST, MERCHANT CARAVAN & BUBBLES
// =========================================================================

export function drawRoyalPaving(ctx: CanvasRenderingContext2D, px: number, py: number, variant: number) {
  ctx.fillStyle = '#cbc1ae';
  ctx.fillRect(px, py, TILE, TILE);
  const tint = variant % 3 === 0 ? '#e8dfcd' : variant % 3 === 1 ? '#e2d8c5' : '#dad0bd';
  ctx.fillStyle = tint;
  ctx.fillRect(px + 1, py + 1, 6, 6);
  ctx.fillRect(px + 8, py + 1, 7, 6);
  ctx.fillRect(px + 1, py + 8, 7, 7);
  ctx.fillRect(px + 9, py + 8, 6, 7);
  ctx.fillStyle = '#f5efe2';
  ctx.fillRect(px + 1, py + 1, 5, 1);
  ctx.fillRect(px + 8, py + 1, 6, 1);
}

function drawCastleKeep(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  pw: number,
  ph: number,
  time: number
) {
  ctx.fillStyle = 'rgba(20, 16, 14, 0.36)';
  ctx.fillRect(px + 2, py + ph - 3, pw - 4, 6);
  // Twin side turrets
  ctx.fillStyle = '#cfc7b8';
  ctx.fillRect(px + 4, py + 14, 22, ph - 14);
  ctx.fillRect(px + pw - 26, py + 14, 22, ph - 14);
  // Main stone wall
  ctx.fillStyle = '#e3dbcc';
  ctx.fillRect(px + 20, py + 18, pw - 40, ph - 18);
  // Royal blue spire roofs
  ctx.fillStyle = '#2d4d80';
  ctx.fillRect(px + 2, py + 4, 26, 14);
  ctx.fillRect(px + pw - 28, py + 4, 26, 14);
  ctx.fillRect(px + pw / 2 - 20, py + 2, 40, 18);
  ctx.fillStyle = '#4770b0';
  ctx.fillRect(px + 5, py + 6, 12, 6);
  ctx.fillRect(px + pw - 25, py + 6, 12, 6);
  ctx.fillRect(px + pw / 2 - 14, py + 5, 22, 6);
  // Golden flags waving at the crest
  const wave = Math.sin(time * 5) > 0 ? 1 : 0;
  ctx.fillStyle = '#f5c049';
  ctx.fillRect(px + 14, py - 6, 2, 10);
  ctx.fillRect(px + 16, py - 6, 7 + wave, 4);
  ctx.fillRect(px + pw - 16, py - 6, 2, 10);
  ctx.fillRect(px + pw - 14, py - 6, 7 - wave, 4);
  ctx.fillRect(px + pw / 2 - 1, py - 10, 2, 12);
  ctx.fillRect(px + pw / 2 + 1, py - 10, 9 + wave, 5);
  // Grand arched oak gate
  ctx.fillStyle = '#3d2412';
  ctx.fillRect(px + pw / 2 - 12, py + ph - 26, 24, 26);
  ctx.fillStyle = '#6b4224';
  ctx.fillRect(px + pw / 2 - 10, py + ph - 24, 20, 24);
  ctx.fillStyle = '#e59a24';
  ctx.fillRect(px + pw / 2 - 10, py + ph - 16, 20, 2);
  // Glowing stained glass rose window above gate
  ctx.fillStyle = '#ffe582';
  ctx.fillRect(px + pw / 2 - 6, py + ph - 40, 12, 10);
  ctx.fillStyle = '#7ed9ff';
  ctx.fillRect(px + pw / 2 - 4, py + ph - 38, 8, 6);
}

function drawClockTower(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  pw: number,
  ph: number,
  time: number
) {
  ctx.fillStyle = 'rgba(20, 16, 14, 0.34)';
  ctx.fillRect(px + 4, py + ph - 2, pw - 8, 5);
  ctx.fillStyle = '#d9d0c0';
  ctx.fillRect(px + 8, py + 12, pw - 16, ph - 12);
  ctx.fillStyle = '#b8ae9e';
  ctx.fillRect(px + pw - 16, py + 12, 8, ph - 12);
  // Roof spire
  ctx.fillStyle = '#8a3232';
  ctx.fillRect(px + 6, py + 4, pw - 12, 14);
  ctx.fillRect(px + 12, py - 4, pw - 24, 10);
  ctx.fillStyle = '#e5b34c';
  ctx.fillRect(px + pw / 2 - 2, py - 10, 4, 6);
  // Glowing golden clock face
  const cx = px + pw / 2;
  const cy = py + 32;
  ctx.fillStyle = '#3b2b1e';
  ctx.fillRect(cx - 10, cy - 10, 20, 20);
  ctx.fillStyle = '#fff5d6';
  ctx.fillRect(cx - 8, cy - 8, 16, 16);
  // Animated clock hand
  ctx.fillStyle = '#2e2017';
  const hand = Math.floor(time * 0.6) % 4;
  ctx.fillRect(cx - 1, cy - 6, 2, 6);
  if (hand === 0) ctx.fillRect(cx, cy - 1, 6, 2);
  else if (hand === 1) ctx.fillRect(cx - 1, cy, 2, 6);
  else if (hand === 2) ctx.fillRect(cx - 6, cy - 1, 6, 2);
  else ctx.fillRect(cx, cy - 4, 4, 2);
  // Arched door
  ctx.fillStyle = '#472c18';
  ctx.fillRect(cx - 6, py + ph - 16, 12, 16);
}

function drawGuildHall(ctx: CanvasRenderingContext2D, px: number, py: number, pw: number, ph: number) {
  ctx.fillStyle = 'rgba(20, 16, 14, 0.34)';
  ctx.fillRect(px + 2, py + ph - 2, pw - 4, 5);
  ctx.fillStyle = '#ede3cf';
  ctx.fillRect(px + 4, py + 20, pw - 8, ph - 20);
  ctx.fillStyle = '#5e3d24';
  ctx.fillRect(px + 4, py + 20, 4, ph - 20);
  ctx.fillRect(px + pw - 8, py + 20, 4, ph - 20);
  // Deep plum/slate roof
  ctx.fillStyle = '#4d3a66';
  ctx.fillRect(px + 1, py + 6, pw - 2, 18);
  ctx.fillStyle = '#6b538a';
  ctx.fillRect(px + 4, py + 8, pw - 8, 6);
  ctx.fillStyle = '#e5b34c';
  ctx.fillRect(px + pw / 2 - 8, py + 22, 16, 7);
  ctx.fillStyle = '#3b2412';
  ctx.fillRect(px + pw / 2 - 7, py + ph - 16, 14, 16);
  // Warm windows
  ctx.fillStyle = '#ffe082';
  ctx.fillRect(px + 12, py + ph - 24, 10, 8);
  ctx.fillRect(px + pw - 22, py + ph - 24, 10, 8);
}

function drawRoyalFountain(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  pw: number,
  ph: number,
  time: number
) {
  ctx.fillStyle = 'rgba(20,25,28,0.28)';
  ctx.fillRect(px + 2, py + ph - 3, pw - 4, 5);
  ctx.fillStyle = '#9e9788';
  ctx.fillRect(px + 2, py + 3, pw - 4, ph - 6);
  ctx.fillStyle = '#e8dfcd';
  ctx.fillRect(px + 4, py + 5, pw - 8, ph - 10);
  ctx.fillStyle = '#398bc4';
  ctx.fillRect(px + 8, py + 9, pw - 16, ph - 18);
  // Marble tiered spout
  ctx.fillStyle = '#f5efe2';
  ctx.fillRect(px + pw / 2 - 5, py + ph / 2 - 8, 10, 12);
  ctx.fillStyle = '#e5b34c';
  ctx.fillRect(px + pw / 2 - 3, py + ph / 2 - 11, 6, 4);
  const w = Math.floor(time * 6) % 3;
  ctx.fillStyle = '#c2f0ff';
  ctx.fillRect(px + pw / 2 - 2, py + ph / 2 - 14 - w, 4, 4);
  ctx.fillRect(px + 10 + w * 2, py + 14, 5, 1);
  ctx.fillRect(px + pw - 16 - w * 2, py + ph - 14, 5, 1);
}

function drawMarketStall(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  pw: number,
  ph: number,
  kind: 'market_stall_red' | 'market_stall_blue' | 'market_stall_gold'
) {
  const c1 = kind === 'market_stall_red' ? '#b84232' : kind === 'market_stall_blue' ? '#325b8f' : '#c98b24';
  const c2 = '#fff5e0';
  ctx.fillStyle = 'rgba(20,14,10,0.28)';
  ctx.fillRect(px + 2, py + ph - 2, pw - 4, 4);
  // Counter wood
  ctx.fillStyle = '#633c1e';
  ctx.fillRect(px + 3, py + 16, pw - 6, 12);
  ctx.fillStyle = '#a87447';
  ctx.fillRect(px + 4, py + 15, pw - 8, 6);
  // Little goods crates on counter
  ctx.fillStyle = '#d9483b';
  ctx.fillRect(px + 8, py + 14, 5, 4);
  ctx.fillStyle = '#4ec986';
  ctx.fillRect(px + 18, py + 14, 5, 4);
  ctx.fillStyle = '#ffd866';
  ctx.fillRect(px + 28, py + 14, 5, 4);
  // Poles
  ctx.fillStyle = '#472c18';
  ctx.fillRect(px + 4, py + 6, 2, 16);
  ctx.fillRect(px + pw - 6, py + 6, 2, 16);
  // Striped canopy awning
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? c1 : c2;
    ctx.fillRect(px + 2 + i * 7, py + 2, 7, 10);
  }
}

function drawRangerCabin(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  pw: number,
  ph: number,
  time: number
) {
  ctx.fillStyle = 'rgba(20,14,10,0.34)';
  ctx.fillRect(px + 2, py + ph - 2, pw - 4, 5);
  ctx.fillStyle = '#754c29';
  ctx.fillRect(px + 4, py + 18, pw - 8, ph - 18);
  ctx.fillStyle = '#5c3b1e';
  ctx.fillRect(px + 4, py + 24, pw - 8, 2);
  ctx.fillRect(px + 4, py + 32, pw - 8, 2);
  ctx.fillStyle = '#2a593f';
  ctx.fillRect(px + 1, py + 6, pw - 2, 15);
  ctx.fillRect(px + 5, py + 2, pw - 10, 6);
  ctx.fillStyle = '#427d5b';
  ctx.fillRect(px + 4, py + 7, pw - 8, 4);
  // Chimney smoke
  ctx.fillStyle = '#6e5f54';
  ctx.fillRect(px + pw - 12, py - 2, 5, 9);
  const puff = (time * 7) % 9;
  ctx.fillStyle = 'rgba(255,250,240,0.5)';
  ctx.fillRect(px + pw - 11, py - 6 - puff * 0.5, 4, 3);
  // Door & glowing window
  ctx.fillStyle = '#3b2412';
  ctx.fillRect(px + pw / 2 - 4, py + ph - 12, 8, 12);
  ctx.fillStyle = '#ffe082';
  ctx.fillRect(px + 10, py + ph - 14, 8, 7);
}

export function drawMerchantWagon(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  time: number
) {
  // Festive traveling merchant caravan wagon with striped cloth canopy & glowing lantern!
  ctx.fillStyle = 'rgba(20,14,10,0.38)';
  ctx.fillRect(px - 10, py + 10, 38, 6);
  // Wooden wheels
  ctx.fillStyle = '#3b2412';
  ctx.fillRect(px - 7, py + 8, 7, 7);
  ctx.fillRect(px + 18, py + 8, 7, 7);
  ctx.fillStyle = '#8f5e35';
  ctx.fillRect(px - 5, py + 10, 3, 3);
  ctx.fillRect(px + 20, py + 10, 3, 3);
  // Wagon body
  ctx.fillStyle = '#5c381c';
  ctx.fillRect(px - 9, py + 1, 36, 10);
  ctx.fillStyle = '#9e6b3f';
  ctx.fillRect(px - 8, py + 2, 34, 7);
  // Arched festive canopy (crimson & cream stripes)
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#a63838' : '#fff2d6';
    ctx.fillRect(px - 10 + i * 6, py - 11, 6, 13);
  }
  ctx.fillStyle = '#f5c049';
  ctx.fillRect(px - 10, py - 12, 36, 2);
  // Glowing hanging lantern on wagon front
  const sway = Math.sin(time * 4) > 0 ? 1 : 0;
  ctx.fillStyle = '#ffe582';
  ctx.fillRect(px + 25 + sway, py - 2, 4, 5);
  // Rare goods sparkling on front mat
  ctx.fillStyle = '#8958c9';
  ctx.fillRect(px - 4, py + 4, 3, 3);
  ctx.fillStyle = '#7ed9ff';
  ctx.fillRect(px + 2, py + 4, 3, 3);
  ctx.fillStyle = '#ffd859';
  ctx.fillRect(px + 8, py + 4, 3, 3);
}

export function drawEmoteBubble(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  emote: EmoteType,
  time: number
) {
  const bob = Math.sin(time * 6) * 1.5;
  const bx = Math.round(px + 2);
  const by = Math.round(py - 14 + bob);

  // Small pixel speech bubble
  ctx.fillStyle = '#2e1f16';
  ctx.fillRect(bx, by, 12, 10);
  ctx.fillRect(bx + 4, by + 10, 3, 2);
  ctx.fillStyle = '#fff9eb';
  ctx.fillRect(bx + 1, by + 1, 10, 8);
  ctx.fillRect(bx + 5, by + 9, 1, 2);

  if (emote === 'heart') {
    ctx.fillStyle = '#d9483b';
    ctx.fillRect(bx + 3, by + 3, 2, 2);
    ctx.fillRect(bx + 7, by + 3, 2, 2);
    ctx.fillRect(bx + 4, by + 4, 4, 2);
    ctx.fillRect(bx + 5, by + 6, 2, 1);
  } else if (emote === 'music') {
    ctx.fillStyle = '#5c3b9c';
    ctx.fillRect(bx + 4, by + 2, 4, 1);
    ctx.fillRect(bx + 4, by + 3, 1, 4);
    ctx.fillRect(bx + 7, by + 3, 1, 4);
    ctx.fillRect(bx + 3, by + 6, 2, 2);
    ctx.fillRect(bx + 6, by + 6, 2, 2);
  } else if (emote === 'spark') {
    ctx.fillStyle = '#e59a24';
    ctx.fillRect(bx + 5, by + 2, 2, 6);
    ctx.fillRect(bx + 3, by + 4, 6, 2);
  } else if (emote === 'coin') {
    ctx.fillStyle = '#c47b14';
    ctx.fillRect(bx + 4, by + 2, 4, 6);
    ctx.fillStyle = '#ffd859';
    ctx.fillRect(bx + 5, by + 3, 2, 4);
  } else if (emote === 'leaf') {
    ctx.fillStyle = '#329666';
    ctx.fillRect(bx + 4, by + 3, 4, 4);
    ctx.fillRect(bx + 5, by + 2, 2, 1);
  } else {
    // question
    ctx.fillStyle = '#2e2017';
    ctx.fillRect(bx + 4, by + 2, 4, 1);
    ctx.fillRect(bx + 7, by + 3, 1, 2);
    ctx.fillRect(bx + 5, by + 4, 2, 1);
    ctx.fillRect(bx + 5, by + 6, 2, 1);
  }
}

export function drawChatterBubble(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  text: string,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = 'bold 5.5px "DM Sans", sans-serif';
  const metrics = ctx.measureText(text);
  const w = Math.min(82, Math.max(24, Math.ceil(metrics.width) + 7));
  const h = 10;
  const bx = Math.round(px + TILE / 2 - w / 2);
  const by = Math.round(py - 14);

  ctx.fillStyle = '#2e1f16';
  ctx.fillRect(bx - 1, by - 1, w + 2, h + 2);
  ctx.fillStyle = '#fff9ec';
  ctx.fillRect(bx, by, w, h);
  // Speech pointer
  ctx.fillStyle = '#2e1f16';
  ctx.fillRect(Math.round(px + TILE / 2 - 1), by + h, 3, 2);
  ctx.fillStyle = '#fff9ec';
  ctx.fillRect(Math.round(px + TILE / 2), by + h - 1, 1, 2);

  ctx.fillStyle = '#2e2017';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, Math.round(px + TILE / 2), by + h / 2 + 0.5, w - 4);
  ctx.restore();
}

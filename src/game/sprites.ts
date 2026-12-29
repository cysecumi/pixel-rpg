import type {
  Direction,
  EmoteType,
  IngredientId,
  MaterialId,
  NpcSpriteRole,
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

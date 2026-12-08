import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  GROUND_Y,
  type CharacterId,
  type Cloud,
  type Collectible,
  type MapId,
  type Obstacle,
} from './types';

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export interface CharacterRenderState {
  frame: number;
  isDucking: boolean;
  isJumping: boolean;
  isCrashed: boolean;
  shieldActive?: boolean;
  tick?: number;
}

export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  id: CharacterId,
  x: number,
  y: number,
  state: CharacterRenderState
) {
  const { frame, isDucking, isJumping, isCrashed, shieldActive, tick = 0 } = state;

  ctx.save();

  // Temporary Arepa Shield Aura
  if (shieldActive && !isCrashed) {
    const pulse = Math.floor(tick / 4) % 2 === 0;
    ctx.strokeStyle = pulse ? '#fde047' : '#fb923c';
    ctx.lineWidth = 3;
    const h = isDucking ? 34 : 60;
    const w = isDucking ? 52 : 44;
    ctx.strokeRect(Math.round(x - 4), Math.round(y - 3), w, h);
  }

  // Ground shadow
  const groundDist = Math.max(0, GROUND_Y - (y + (isDucking ? 30 : 56)));
  const shadowW = Math.max(18, 36 - groundDist * 0.14);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(Math.round(x + 20 - shadowW / 2), GROUND_Y + 1, Math.round(shadowW), 5);

  const skin = id === 'sifrino' ? '#fde6c4' : '#e0a97d';
  const skinDark = id === 'sifrino' ? '#eab689' : '#be8356';
  const stride = isJumping ? 1 : frame % 2;

  if (isDucking) {
    // Low crouched running pose (approx 46w x 30h)
    const bob = stride === 0 ? 0 : 2;
    const bx = x;
    const by = y + bob;

    // Legs crouched
    if (stride === 0) {
      px(ctx, bx + 6, by + 20, 10, 8, '#1e293b');
      px(ctx, bx + 24, by + 20, 10, 8, '#0f172a');
    } else {
      px(ctx, bx + 10, by + 20, 10, 8, '#0f172a');
      px(ctx, bx + 28, by + 18, 10, 10, '#1e293b');
    }

    // Torso horizontal
    const torsoColor =
      id === 'comandante'
        ? '#4d7c0f'
        : id === 'motorizado'
          ? '#dc2626'
          : id === 'sifrino'
            ? '#0284c7'
            : '#16a34a';
    px(ctx, bx + 8, by + 8, 28, 14, torsoColor);

    if (id === 'comandante') {
      px(ctx, bx + 14, by + 10, 4, 8, '#facc15');
      px(ctx, bx + 18, by + 10, 4, 8, '#2563eb');
      px(ctx, bx + 22, by + 10, 4, 8, '#dc2626');
    } else if (id === 'dona') {
      px(ctx, bx + 10, by + 11, 16, 10, '#fb923c');
    }

    // Head forward
    px(ctx, bx + 30, by + 2, 16, 15, skin);
    px(ctx, bx + 42, by + 6, 3, 3, '#0f172a'); // eye

    if (id === 'comandante') {
      px(ctx, bx + 28, by - 2, 18, 6, '#dc2626'); // beret
      px(ctx, bx + 40, by + 11, 6, 3, '#1e293b'); // mustache
    } else if (id === 'motorizado') {
      px(ctx, bx + 28, by - 1, 19, 13, '#facc15'); // helmet
      px(ctx, bx + 38, by + 4, 9, 6, '#38bdf8'); // visor
    } else if (id === 'sifrino') {
      px(ctx, bx + 29, by - 1, 17, 5, '#78350f'); // hair
      px(ctx, bx + 37, by + 5, 9, 4, '#0f172a'); // shades
    } else {
      px(ctx, bx + 28, by - 1, 16, 6, '#7c2d12'); // hair bun
      px(ctx, bx + 26, by + 1, 5, 5, '#fde047'); // bandana
    }

    ctx.restore();
    return;
  }

  // Upright pose (approx 38w x 56h)
  const bob = isJumping ? -2 : stride === 0 ? 0 : 2;
  const bx = x;
  const by = y + bob;

  // Head
  px(ctx, bx + 10, by + 4, 20, 18, skin);
  px(ctx, bx + 10, by + 18, 20, 4, skinDark);

  // Eyes (dizzy X if crashed)
  if (isCrashed) {
    px(ctx, bx + 22, by + 9, 2, 2, '#dc2626');
    px(ctx, bx + 26, by + 9, 2, 2, '#dc2626');
    px(ctx, bx + 24, by + 11, 2, 2, '#dc2626');
    px(ctx, bx + 22, by + 13, 2, 2, '#dc2626');
    px(ctx, bx + 26, by + 13, 2, 2, '#dc2626');
  } else {
    px(ctx, bx + 23, by + 10, 4, 4, '#0f172a');
    px(ctx, bx + 25, by + 10, 2, 2, '#ffffff');
  }

  // Character-specific headgear & upper detail
  if (id === 'comandante') {
    // Red beret
    px(ctx, bx + 7, by, 24, 7, '#dc2626');
    px(ctx, bx + 5, by + 3, 6, 4, '#b91c1c');
    px(ctx, bx + 10, by + 6, 20, 2, '#7f1d1d');
    // Mustache & strong brow
    px(ctx, bx + 20, by + 15, 10, 3, '#1e293b');
    // Olive military jacket
    px(ctx, bx + 8, by + 22, 22, 18, '#4d7c0f');
    px(ctx, bx + 12, by + 24, 6, 6, '#3f6212');
    // Tricolor sash/armband
    px(ctx, bx + 8, by + 26, 6, 3, '#facc15');
    px(ctx, bx + 8, by + 29, 6, 3, '#2563eb');
    px(ctx, bx + 8, by + 32, 6, 3, '#dc2626');
    // Pants
    px(ctx, bx + 9, by + 40, 20, 4, '#365314');
  } else if (id === 'motorizado') {
    // Tricolor Helmet
    px(ctx, bx + 8, by - 1, 24, 15, '#facc15');
    px(ctx, bx + 8, by - 1, 24, 5, '#2563eb');
    px(ctx, bx + 8, by + 9, 10, 5, '#dc2626');
    // Visor
    px(ctx, bx + 20, by + 5, 12, 7, '#38bdf8');
    px(ctx, bx + 22, by + 6, 5, 2, '#e0f2fe');
    // Red biker jacket + backpack
    px(ctx, bx + 4, by + 22, 6, 14, '#1e293b'); // backpack
    px(ctx, bx + 10, by + 22, 20, 18, '#dc2626');
    px(ctx, bx + 18, by + 22, 4, 18, '#f8fafc');
    px(ctx, bx + 10, by + 40, 20, 4, '#1e3a8a');
  } else if (id === 'sifrino') {
    // Quiff hair
    px(ctx, bx + 9, by - 1, 22, 7, '#78350f');
    px(ctx, bx + 24, by - 3, 8, 5, '#92400e');
    // Sunglasses
    px(ctx, bx + 19, by + 9, 12, 5, '#0f172a');
    px(ctx, bx + 21, by + 10, 3, 2, '#94a3b8');
    // Polo + preppy sweater tied on shoulders
    px(ctx, bx + 9, by + 22, 22, 18, '#38bdf8');
    px(ctx, bx + 8, by + 22, 24, 6, '#f43f5e');
    px(ctx, bx + 16, by + 27, 8, 5, '#e11d48');
    // Shorts
    px(ctx, bx + 10, by + 39, 20, 6, '#d6d3d1');
  } else {
    // Doña del CLAP
    px(ctx, bx + 7, by + 1, 22, 7, '#57534e');
    px(ctx, bx + 3, by + 2, 7, 8, '#44403c'); // bun
    px(ctx, bx + 6, by + 1, 5, 5, '#fde047'); // hairpin
    // Apron & blouse
    px(ctx, bx + 9, by + 22, 22, 18, '#f97316');
    px(ctx, bx + 13, by + 24, 16, 16, '#16a34a');
    // CLAP tricolor bag
    px(ctx, bx + 2, by + 26, 9, 13, '#facc15');
    px(ctx, bx + 2, by + 30, 9, 4, '#2563eb');
    px(ctx, bx + 2, by + 34, 9, 5, '#dc2626');
    px(ctx, bx + 10, by + 40, 20, 4, '#1e293b');
  }

  // Animated arm
  const armSwing = isJumping ? -4 : stride === 0 ? 3 : -3;
  const armColor =
    id === 'comandante'
      ? '#3f6212'
      : id === 'motorizado'
        ? '#b91c1c'
        : id === 'sifrino'
          ? '#0284c7'
          : '#ea580c';
  px(ctx, bx + 16 + armSwing, by + 26, 7, 11, armColor);
  px(ctx, bx + 18 + armSwing, by + 36, 5, 4, skin);

  // Animated legs & shoes
  const legColor =
    id === 'comandante'
      ? '#365314'
      : id === 'motorizado'
        ? '#1d4ed8'
        : id === 'sifrino'
          ? skinDark
          : '#334155';
  const shoeColor =
    id === 'comandante'
      ? '#0f172a'
      : id === 'motorizado'
        ? '#f8fafc'
        : id === 'sifrino'
          ? '#f8fafc'
          : '#ec4899';

  if (isJumping) {
    // Tucked jump legs
    px(ctx, bx + 10, by + 42, 7, 9, legColor);
    px(ctx, bx + 22, by + 40, 7, 9, legColor);
    px(ctx, bx + 10, by + 50, 9, 4, shoeColor);
    px(ctx, bx + 22, by + 48, 9, 4, shoeColor);
  } else if (stride === 0) {
    px(ctx, bx + 10, by + 44, 7, 8, legColor);
    px(ctx, bx + 22, by + 44, 7, 6, legColor);
    px(ctx, bx + 10, by + 52, 10, 4, shoeColor);
    px(ctx, bx + 23, by + 50, 9, 4, shoeColor);
  } else {
    px(ctx, bx + 12, by + 44, 7, 6, legColor);
    px(ctx, bx + 20, by + 44, 7, 8, legColor);
    px(ctx, bx + 12, by + 50, 9, 4, shoeColor);
    px(ctx, bx + 20, by + 52, 10, 4, shoeColor);
  }

  ctx.restore();
}

export function drawMapBackground(
  ctx: CanvasRenderingContext2D,
  mapId: MapId,
  scroll: number,
  clouds: Cloud[],
  dollarRate: number
) {
  // Subtle inflation heat tint when USD rises high
  const heat = Math.min(0.35, Math.max(0, (dollarRate - 15) / 140));

  const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  if (mapId === 'caracas') {
    skyGrad.addColorStop(0, '#172554');
    skyGrad.addColorStop(0.55, '#1e40af');
    skyGrad.addColorStop(1, '#fb923c');
  } else if (mapId === 'maracaibo') {
    skyGrad.addColorStop(0, '#0c4a6e');
    skyGrad.addColorStop(0.5, '#0284c7');
    skyGrad.addColorStop(1, '#fde047');
  } else if (mapId === 'merida') {
    skyGrad.addColorStop(0, '#0f172a');
    skyGrad.addColorStop(0.6, '#1d4ed8');
    skyGrad.addColorStop(1, '#93c5fd');
  } else {
    skyGrad.addColorStop(0, '#0369a1');
    skyGrad.addColorStop(0.6, '#0ea5e9');
    skyGrad.addColorStop(1, '#a5f3fc');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);

  if (heat > 0.01) {
    ctx.fillStyle = `rgba(220, 38, 38, ${heat.toFixed(3)})`;
    ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);
  }

  // Sun / Moon pixel disc
  if (mapId === 'maracaibo') {
    px(ctx, 760, 44, 54, 54, '#fde047');
    px(ctx, 768, 52, 38, 38, '#fef08a');
  } else if (mapId === 'caracas') {
    px(ctx, 790, 60, 42, 42, '#fbbf24');
  } else if (mapId === 'merida') {
    px(ctx, 780, 46, 36, 36, '#e2e8f0');
    px(ctx, 788, 54, 8, 8, '#cbd5e1');
  } else {
    px(ctx, 740, 40, 46, 46, '#fef08a');
  }

  // Clouds
  for (const c of clouds) {
    const cx = Math.round(c.x);
    const cy = Math.round(c.y);
    const col = mapId === 'caracas' ? 'rgba(255, 237, 213, 0.72)' : 'rgba(248, 250, 252, 0.78)';
    px(ctx, cx, cy, c.width, 12, col);
    px(ctx, cx + 10, cy - 8, c.width - 20, 10, col);
  }

  // Parallax Layer 1 (Far horizon)
  const farScroll = scroll * 0.18;
  if (mapId === 'caracas') {
    // El Ávila Mountain range
    const tileW = 480;
    const start = -(farScroll % tileW);
    for (let x = start; x < CANVAS_WIDTH + tileW; x += tileW) {
      drawMountain(ctx, x, GROUND_Y - 120, 260, 120, '#14532d');
      drawMountain(ctx, x + 170, GROUND_Y - 165, 290, 165, '#166534');
      // Hotel Humboldt silhouette on peak
      px(ctx, x + 306, GROUND_Y - 178, 18, 20, '#e2e8f0');
      px(ctx, x + 312, GROUND_Y - 186, 4, 8, '#ef4444');
      drawMountain(ctx, x + 330, GROUND_Y - 110, 220, 110, '#15803d');
    }
  } else if (mapId === 'maracaibo') {
    // Lake Maracaibo water strip + Rafael Urdaneta Bridge
    px(ctx, 0, GROUND_Y - 46, CANVAS_WIDTH, 46, '#0369a1');
    px(ctx, 0, GROUND_Y - 46, CANVAS_WIDTH, 4, '#38bdf8');
    // Bridge deck
    px(ctx, 0, GROUND_Y - 62, CANVAS_WIDTH, 7, '#cbd5e1');
    const bridgeSpan = 240;
    const start = -(farScroll % bridgeSpan);
    for (let x = start; x < CANVAS_WIDTH + bridgeSpan; x += bridgeSpan) {
      // Towers
      px(ctx, x + 90, GROUND_Y - 135, 8, 89, '#e2e8f0');
      px(ctx, x + 114, GROUND_Y - 135, 8, 89, '#e2e8f0');
      px(ctx, x + 90, GROUND_Y - 118, 32, 6, '#94a3b8');
      // Diagonal pixel cables
      for (let i = 0; i < 6; i++) {
        px(ctx, x + 90 - i * 8, GROUND_Y - 126 + i * 10, 6, 3, '#f8fafc');
        px(ctx, x + 122 + i * 8, GROUND_Y - 126 + i * 10, 6, 3, '#f8fafc');
      }
    }
  } else if (mapId === 'merida') {
    // Snow-capped Sierra Nevada
    const tileW = 480;
    const start = -(farScroll % tileW);
    for (let x = start; x < CANVAS_WIDTH + tileW; x += tileW) {
      drawMountain(ctx, x, GROUND_Y - 150, 260, 150, '#334155', '#f8fafc');
      drawMountain(ctx, x + 190, GROUND_Y - 190, 300, 190, '#1e293b', '#ffffff');
    }
  } else {
    // Los Roques turquoise sea + sailboat
    px(ctx, 0, GROUND_Y - 44, CANVAS_WIDTH, 44, '#0891b2');
    px(ctx, 0, GROUND_Y - 44, CANVAS_WIDTH, 5, '#67e8f9');
    const boatX = ((880 - farScroll * 0.7) % (CANVAS_WIDTH + 120) + CANVAS_WIDTH + 120) % (CANVAS_WIDTH + 120) - 60;
    px(ctx, boatX, GROUND_Y - 52, 34, 8, '#f8fafc');
    px(ctx, boatX + 14, GROUND_Y - 80, 4, 28, '#78350f');
    px(ctx, boatX + 18, GROUND_Y - 78, 16, 20, '#fde047');
  }

  // Parallax Layer 2 (Mid-ground silhouettes)
  const midScroll = scroll * 0.45;
  if (mapId === 'caracas') {
    const tileW = 360;
    const start = -(midScroll % tileW);
    for (let x = start; x < CANVAS_WIDTH + tileW; x += tileW) {
      // Parque Central twin towers
      px(ctx, x + 30, GROUND_Y - 135, 36, 135, '#1e293b');
      px(ctx, x + 76, GROUND_Y - 135, 36, 135, '#0f172a');
      for (let wy = GROUND_Y - 125; wy < GROUND_Y - 15; wy += 12) {
        px(ctx, x + 36, wy, 24, 4, '#facc15');
        px(ctx, x + 82, wy, 24, 4, '#94a3b8');
      }
      // Mid-rise urban blocks
      px(ctx, x + 140, GROUND_Y - 68, 52, 68, '#334155');
      px(ctx, x + 210, GROUND_Y - 92, 44, 92, '#1e293b');
      px(ctx, x + 270, GROUND_Y - 54, 60, 54, '#475569');
    }
  } else if (mapId === 'maracaibo') {
    const tileW = 320;
    const start = -(midScroll % tileW);
    for (let x = start; x < CANVAS_WIDTH + tileW; x += tileW) {
      // Colorful colonial houses of Santa Lucía
      px(ctx, x + 24, GROUND_Y - 46, 56, 46, '#ec4899');
      px(ctx, x + 34, GROUND_Y - 30, 14, 30, '#7c2d12');
      px(ctx, x + 96, GROUND_Y - 54, 62, 54, '#eab308');
      px(ctx, x + 110, GROUND_Y - 34, 16, 34, '#1e293b');
      px(ctx, x + 176, GROUND_Y - 42, 52, 42, '#06b6d4');
      // Palm tree
      px(ctx, x + 266, GROUND_Y - 76, 8, 76, '#78350f');
      px(ctx, x + 248, GROUND_Y - 82, 44, 10, '#16a34a');
      px(ctx, x + 254, GROUND_Y - 90, 32, 8, '#22c55e');
    }
  } else if (mapId === 'merida') {
    const tileW = 280;
    const start = -(midScroll % tileW);
    for (let x = start; x < CANVAS_WIDTH + tileW; x += tileW) {
      // Frailejones & pine trees
      px(ctx, x + 40, GROUND_Y - 56, 8, 56, '#451a03');
      px(ctx, x + 26, GROUND_Y - 72, 36, 22, '#15803d');
      px(ctx, x + 32, GROUND_Y - 84, 24, 14, '#22c55e');
      // Frailejón rosette
      px(ctx, x + 130, GROUND_Y - 26, 6, 26, '#713f12');
      px(ctx, x + 120, GROUND_Y - 38, 26, 14, '#a3e635');
      // Small white church steeple
      px(ctx, x + 190, GROUND_Y - 58, 44, 58, '#e2e8f0');
      px(ctx, x + 204, GROUND_Y - 82, 16, 24, '#cbd5e1');
      px(ctx, x + 204, GROUND_Y - 90, 16, 8, '#b91c1c');
    }
  } else {
    const tileW = 260;
    const start = -(midScroll % tileW);
    for (let x = start; x < CANVAS_WIDTH + tileW; x += tileW) {
      // Coconut palms & beach umbrellas
      px(ctx, x + 40, GROUND_Y - 86, 8, 86, '#92400e');
      px(ctx, x + 20, GROUND_Y - 94, 48, 12, '#16a34a');
      px(ctx, x + 28, GROUND_Y - 102, 32, 8, '#4ade80');
      // Beach hut (churuata)
      px(ctx, x + 145, GROUND_Y - 38, 6, 38, '#78350f');
      px(ctx, x + 185, GROUND_Y - 38, 6, 38, '#78350f');
      drawMountain(ctx, x + 132, GROUND_Y - 64, 72, 28, '#ca8a04');
    }
  }

  // Scrolling Ground & Road
  const groundH = CANVAS_HEIGHT - GROUND_Y;
  if (mapId === 'los_roques') {
    px(ctx, 0, GROUND_Y, CANVAS_WIDTH, groundH, '#eab308');
    px(ctx, 0, GROUND_Y, CANVAS_WIDTH, 8, '#fde047');
    const gStart = -(scroll % 48);
    for (let x = gStart; x < CANVAS_WIDTH + 48; x += 48) {
      px(ctx, x + 8, GROUND_Y + 18, 12, 4, '#ca8a04');
      px(ctx, x + 28, GROUND_Y + 34, 8, 4, '#ca8a04');
    }
  } else {
    px(ctx, 0, GROUND_Y, CANVAS_WIDTH, groundH, '#1e293b');
    px(ctx, 0, GROUND_Y, CANVAS_WIDTH, 8, mapId === 'merida' ? '#64748b' : '#475569');
    const dashStep = 72;
    const gStart = -(scroll % dashStep);
    for (let x = gStart; x < CANVAS_WIDTH + dashStep; x += dashStep) {
      px(ctx, x, GROUND_Y + 30, 38, 6, '#facc15');
      px(ctx, x + 16, GROUND_Y + 54, 14, 4, '#334155');
    }
  }
}

function drawMountain(
  ctx: CanvasRenderingContext2D,
  x: number,
  topY: number,
  width: number,
  height: number,
  color: string,
  snowColor?: string
) {
  const steps = 10;
  for (let i = 0; i < steps; i++) {
    const ratio = (i + 1) / steps;
    const w = Math.round(width * ratio);
    const h = Math.ceil(height / steps) + 1;
    const sx = Math.round(x + (width - w) / 2);
    const sy = Math.round(topY + (i * height) / steps);
    px(ctx, sx, sy, w, h, snowColor && i < 3 ? snowColor : color);
  }
}

export function drawObstacle(ctx: CanvasRenderingContext2D, obs: Obstacle, tick: number) {
  const { kind, x, y, width, height } = obs;

  if (kind === 'cone') {
    px(ctx, x + 2, y + height - 6, width - 4, 6, '#1e293b');
    px(ctx, x + 6, y + 16, width - 12, height - 22, '#f97316');
    px(ctx, x + 9, y + 8, width - 18, 10, '#f97316');
    px(ctx, x + 11, y, width - 22, 8, '#f97316');
    px(ctx, x + 8, y + 14, width - 16, 6, '#f8fafc');
    px(ctx, x + 6, y + 26, width - 12, 6, '#f8fafc');
  } else if (kind === 'pothole') {
    px(ctx, x, y + height - 10, width, 10, '#090d16');
    px(ctx, x + 6, y + height - 14, width - 12, 6, '#334155');
    // Warning cone stick
    px(ctx, x + width / 2 - 2, y, 4, height - 10, '#facc15');
    px(ctx, x + width / 2 - 10, y + 2, 20, 12, '#dc2626');
    px(ctx, x + width / 2 - 4, y + 5, 8, 6, '#f8fafc');
  } else if (kind === 'clap_box') {
    px(ctx, x, y, width, height, '#d97706');
    px(ctx, x + 2, y + 2, width - 4, height - 4, '#b45309');
    px(ctx, x + 4, y + 8, width - 8, 5, '#facc15');
    px(ctx, x + 4, y + 13, width - 8, 5, '#2563eb');
    px(ctx, x + 4, y + 18, width - 8, 5, '#dc2626');
  } else if (kind === 'transformer') {
    px(ctx, x + 4, y, width - 8, height, '#475569');
    px(ctx, x + 8, y + 6, width - 16, height - 12, '#334155');
    px(ctx, x + 10, y + 12, 8, 8, '#facc15');
    if (Math.floor(tick / 6) % 2 === 0) {
      px(ctx, x + width - 8, y - 4, 6, 6, '#fde047');
      px(ctx, x + 2, y + 4, 5, 5, '#38bdf8');
    }
  } else if (kind === 'rock') {
    px(ctx, x + 6, y + 4, width - 12, height - 4, '#64748b');
    px(ctx, x, y + 14, width, height - 14, '#475569');
    px(ctx, x + 8, y + 8, 12, 8, '#94a3b8');
  } else if (kind === 'cooler') {
    px(ctx, x, y + 6, width, height - 6, '#0284c7');
    px(ctx, x - 2, y, width + 4, 8, '#f8fafc');
    px(ctx, x + 8, y + 14, width - 16, 4, '#bae6fd');
  } else if (kind === 'drone') {
    const hover = Math.sin(tick * 0.25 + obs.phase) * 3;
    const dy = y + hover;
    const propW = Math.floor(tick / 2) % 2 === 0 ? 18 : 8;
    px(ctx, x + 6 - propW / 2, dy, propW, 4, '#e2e8f0');
    px(ctx, x + width - 6 - propW / 2, dy, propW, 4, '#e2e8f0');
    px(ctx, x + 6, dy + 4, 4, 6, '#64748b');
    px(ctx, x + width - 10, dy + 4, 4, 6, '#64748b');
    px(ctx, x + 8, dy + 8, width - 16, 12, '#1e293b');
    px(ctx, x + width / 2 - 4, dy + 16, 8, 6, Math.floor(tick / 8) % 2 === 0 ? '#ef4444' : '#7f1d1d');
  } else if (kind === 'bird') {
    const flap = Math.floor(tick / 7) % 2 === 0;
    const dy = y + (flap ? -3 : 3);
    // Tropical Guacamaya / Pelican
    px(ctx, x + 6, dy + 10, 26, 12, '#ef4444');
    px(ctx, x, dy + 10, 8, 6, '#fde047'); // beak
    px(ctx, x + 14, dy + 10, 12, 8, '#2563eb');
    if (flap) {
      px(ctx, x + 16, dy, 12, 12, '#facc15');
    } else {
      px(ctx, x + 16, dy + 18, 12, 10, '#facc15');
    }
  } else if (kind === 'bill_plane') {
    const hover = Math.sin(tick * 0.2 + obs.phase) * 2;
    const dy = y + hover;
    px(ctx, x, dy + 8, width, 6, '#16a34a');
    px(ctx, x + 8, dy + 3, width - 12, 6, '#22c55e');
    px(ctx, x + 14, dy + 14, width - 20, 6, '#15803d');
    px(ctx, x + 4, dy + 8, 6, 4, '#dcfce7');
  }
}

export function drawCollectible(ctx: CanvasRenderingContext2D, item: Collectible, tick: number) {
  const bob = Math.sin(tick * 0.16 + item.phase) * 4;
  const x = item.x;
  const y = item.y + bob;

  if (item.kind === 'dollar') {
    px(ctx, x, y + 4, 28, 18, '#15803d');
    px(ctx, x + 2, y + 6, 24, 14, '#22c55e');
    px(ctx, x + 11, y + 8, 6, 10, '#dcfce7');
    px(ctx, x + 9, y + 10, 10, 2, '#14532d');
    px(ctx, x + 9, y + 14, 10, 2, '#14532d');
  } else {
    // Golden Arepa!
    px(ctx, x + 4, y + 2, 20, 22, '#ca8a04');
    px(ctx, x + 2, y + 5, 24, 16, '#facc15');
    px(ctx, x + 6, y + 8, 16, 10, '#fef08a');
    // Grill marks
    px(ctx, x + 8, y + 10, 4, 3, '#92400e');
    px(ctx, x + 15, y + 13, 4, 3, '#92400e');
  }
}

import { useEffect, useRef } from 'react';
import {
  computeEndSceneLayout,
  hashTile,
  resolveEndBlock,
  resolveNetherBlock,
  resolveOverworldBlock,
  WORLD_BLOCK_TEXTURES,
  type BlockTextureId,
  type EndPillar,
  type WorldDimension,
} from '../../lib/world/oreDistribution';

interface WorldBackdropProps {
  dimension: WorldDimension;
  hideScrim?: boolean;
}

const textureCache = new Map<BlockTextureId, HTMLImageElement>();

const SCRIM_BY_DIMENSION: Record<WorldDimension, string> = {
  overworld: 'rgba(0, 0, 0, 0.44)',
  nether: 'rgba(14, 3, 5, 0.48)',
  end: 'rgba(6, 4, 12, 0.34)',
};

const VOID_BG_BY_DIMENSION: Record<WorldDimension, string> = {
  overworld: '#1b140e',
  nether: '#1a0709',
  end: '#08050f',
};

function preloadTextures(onUpdate: () => void): void {
  for (const id of WORLD_BLOCK_TEXTURES) {
    if (textureCache.has(id)) continue;
    const img = new Image();
    img.src = `/textures/mc/${id}.png`;
    img.onload = () => {
      textureCache.set(id, img);
      onUpdate();
    };
  }
}

// Draws a live placed End Crystal from 128x64 entity/end_crystal.png (16x16 UV faces: glass frame + magenta rune core).
function drawLiveEndCrystal(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  tileSize: number,
): void {
  const sheet = textureCache.get('end_crystal_entity');
  const outerSize = Math.round(tileSize * 0.84);
  const coreSize = Math.round(tileSize * 0.54);

  const glow = ctx.createRadialGradient(centerX, centerY, 4, centerX, centerY, tileSize * 0.82);
  glow.addColorStop(0, 'rgba(224, 96, 255, 0.42)');
  glow.addColorStop(1, 'rgba(224, 96, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(centerX - tileSize, centerY - tileSize, tileSize * 2, tileSize * 2);

  if (!sheet) return;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Inner glowing magenta rune cube (16x16 face at UV 80,16 on 128x64 sheet)
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(-0.28);
  ctx.drawImage(sheet, 80, 16, 16, 16, -coreSize / 2, -coreSize / 2, coreSize, coreSize);
  ctx.restore();

  // First rotated translucent outer glass cube (16x16 face at UV 16,16 on 128x64 sheet)
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(0.38);
  ctx.globalAlpha = 0.92;
  ctx.drawImage(sheet, 16, 16, 16, 16, -outerSize / 2, -outerSize / 2, outerSize, outerSize);
  ctx.restore();

  // Second counter-rotated outer glass cube
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(-0.56);
  ctx.globalAlpha = 0.78;
  ctx.drawImage(sheet, 16, 16, 16, 16, -outerSize / 2, -outerSize / 2, outerSize, outerSize);
  ctx.restore();

  ctx.restore();
}

// Draws a sealed square Iron Bars cage around a 3-wide pillar top with clean corner posts and zero protruding stubs.
function drawIronBarCage(
  ctx: CanvasRenderingContext2D,
  pillar: EndPillar,
  tileSize: number,
  scrollY: number,
): void {
  const x = pillar.startCol * tileSize;
  const y = Math.floor((pillar.topRow - 3) * tileSize - scrollY);
  const w = pillar.width * tileSize;
  const h = 3 * tileSize;
  const px = Math.max(2, Math.round(tileSize / 16));

  const bars = textureCache.get('iron_bars');
  if (bars) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + px * 2, y + px * 2, w - px * 4, h - px * 2);
    ctx.clip();
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < pillar.width; c++) {
        ctx.drawImage(bars, 0, 0, 16, 16, x + c * tileSize, y + r * tileSize, tileSize, tileSize);
      }
    }
    ctx.restore();
  }

  // Clean 3-layer iron box corner frame (shadow -> mid iron -> top highlight)
  ctx.fillStyle = '#25272a';
  ctx.fillRect(x, y, w, px * 2);
  ctx.fillRect(x, y, px * 2, h);
  ctx.fillRect(x + w - px * 2, y, px * 2, h);

  ctx.fillStyle = '#6f7378';
  ctx.fillRect(x + px, y + px, w - px * 2, px);
  ctx.fillRect(x + px, y + px, px, h - px);
  ctx.fillRect(x + w - px * 2, y + px, px, h - px);

  ctx.fillStyle = '#a3a8ad';
  ctx.fillRect(x + px, y + px, w - px * 2, Math.max(1, Math.floor(px / 2)));
}

// Stepped 16x16 Vanilla Dragon Egg block profile (x, y, width, height in 16px block units).
const DRAGON_EGG_LAYERS: readonly [number, number, number, number][] = [
  [6, 0, 4, 1],
  [5, 1, 6, 1],
  [4, 2, 8, 1],
  [3, 3, 10, 2],
  [2, 5, 12, 3],
  [1, 8, 14, 5],
  [2, 13, 12, 2],
  [3, 15, 10, 1],
];

// Draws a Vanilla Dragon Egg perched on top of the Exit Fountain central Bedrock pillar.
function drawDragonEgg(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  tileSize: number,
  scrollY: number,
): void {
  const x = col * tileSize;
  const y = Math.floor(row * tileSize - scrollY);
  const u = tileSize / 16;

  // Soft ender aura so the dark egg silhouette reads cleanly against the End sky.
  const cx = x + tileSize / 2;
  const cy = y + tileSize * 0.55;
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, tileSize * 0.9);
  glow.addColorStop(0, 'rgba(180, 76, 255, 0.32)');
  glow.addColorStop(1, 'rgba(180, 76, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - tileSize * 0.5, y - tileSize * 0.5, tileSize * 2, tileSize * 2);

  const eggTex = textureCache.get('dragon_egg');
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.beginPath();
  for (const [lx, ly, lw, lh] of DRAGON_EGG_LAYERS) {
    ctx.rect(Math.round(x + lx * u), Math.round(y + ly * u), Math.round(lw * u), Math.round(lh * u));
  }
  ctx.clip();

  if (eggTex) {
    ctx.drawImage(eggTex, 0, 0, 16, 16, x, y, tileSize, tileSize);
  } else {
    ctx.fillStyle = '#120b18';
    ctx.fillRect(x, y, tileSize, tileSize);
  }

  // Subtle rim tint so the stepped egg profile pops crisply against dark void sky.
  ctx.fillStyle = 'rgba(192, 110, 255, 0.14)';
  ctx.fillRect(x, y, tileSize, Math.round(tileSize * 0.35));
  ctx.restore();
}

// Draws tilted Vanilla wall torches mounted flush onto the left & right faces of the Exit Fountain pillar.
function drawExitFountainWallTorches(
  ctx: CanvasRenderingContext2D,
  centerCol: number,
  torchRow: number,
  tileSize: number,
  scrollY: number,
): void {
  const torchImg = textureCache.get('torch');
  if (!torchImg) return;

  const mountY = Math.floor((torchRow + 0.72) * tileSize - scrollY);
  const sides: readonly { x: number; angle: number; glowDx: number }[] = [
    { x: centerCol * tileSize, angle: -0.4, glowDx: -tileSize * 0.24 },
    { x: (centerCol + 1) * tileSize, angle: 0.4, glowDx: tileSize * 0.24 },
  ];

  for (const side of sides) {
    const flameX = side.x + side.glowDx;
    const flameY = mountY - tileSize * 0.52;
    const glow = ctx.createRadialGradient(flameX, flameY, 2, flameX, flameY, tileSize * 0.65);
    glow.addColorStop(0, 'rgba(255, 196, 86, 0.34)');
    glow.addColorStop(1, 'rgba(255, 160, 40, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(flameX - tileSize, flameY - tileSize, tileSize * 2, tileSize * 2);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(side.x, mountY);
    ctx.rotate(side.angle);
    ctx.drawImage(torchImg, 0, 0, 16, 16, -tileSize / 2, -tileSize, tileSize, tileSize);
    ctx.restore();
  }
}

// Renders scroll-locked Minecraft dimension strata onto a single viewport canvas.
export function WorldBackdrop({ dimension, hideScrim = false }: WorldBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const draw = () => {
      rafId = 0;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (canvas.width !== vw || canvas.height !== vh) {
        canvas.width = vw;
        canvas.height = vh;
      }

      const tileSize = vw < 640 ? 48 : 64;
      const scrollY = window.scrollY;
      const docHeight = Math.max(document.documentElement.scrollHeight, vh * 2);
      const totalRows = Math.max(14, Math.ceil(docHeight / tileSize));

      const startRow = Math.max(0, Math.floor(scrollY / tileSize));
      const endRow = Math.min(totalRows - 1, Math.ceil((scrollY + vh) / tileSize));
      const cols = Math.ceil(vw / tileSize) + 1;

      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = VOID_BG_BY_DIMENSION[dimension];
      ctx.fillRect(0, 0, vw, vh);

      for (let row = startRow; row <= endRow; row++) {
        const py = Math.floor(row * tileSize - scrollY);
        for (let col = 0; col < cols; col++) {
          const px = col * tileSize;
          const blockId =
            dimension === 'overworld'
              ? resolveOverworldBlock(col, row, totalRows)
              : dimension === 'nether'
                ? resolveNetherBlock(col, row, totalRows)
                : resolveEndBlock(col, row, totalRows, cols);

          if (blockId === null) {
            if (dimension === 'end' && hashTile(col, row, 99) < 0.16) {
              const sx = px + Math.floor(hashTile(col, row, 100) * (tileSize - 4));
              const sy = py + Math.floor(hashTile(col, row, 101) * (tileSize - 4));
              ctx.fillStyle = 'rgba(196, 181, 253, 0.24)';
              ctx.fillRect(sx, sy, 3, 3);
            }
            continue;
          }

          const img = textureCache.get(blockId);
          if (img) {
            // Crop square top frame so animated strip textures (magma, lava) never stretch.
            const frame = Math.min(img.width, img.height);
            ctx.drawImage(img, 0, 0, frame, frame, px, py, tileSize, tileSize);
          }
        }
      }

      if (dimension === 'end') {
        const layout = computeEndSceneLayout(totalRows, cols);

        for (const pillar of layout.pillars) {
          const crystalCx = pillar.centerCol * tileSize + tileSize / 2;
          const crystalCy = Math.floor((pillar.topRow - 1.65) * tileSize - scrollY);
          if (crystalCy > -tileSize * 2 && crystalCy < vh + tileSize * 2) {
            drawLiveEndCrystal(ctx, crystalCx, crystalCy, tileSize);
          }
          if (pillar.caged) {
            drawIronBarCage(ctx, pillar, tileSize, scrollY);
          }
        }

        const fountainTopY = Math.floor((layout.surfaceRow - 5) * tileSize - scrollY);
        if (fountainTopY > -tileSize * 4 && fountainTopY < vh + tileSize * 4) {
          drawDragonEgg(ctx, layout.centerCol, layout.surfaceRow - 5, tileSize, scrollY);
          drawExitFountainWallTorches(ctx, layout.centerCol, layout.surfaceRow - 3, tileSize, scrollY);
        }
      }

      if (!hideScrim) {
        ctx.fillStyle = SCRIM_BY_DIMENSION[dimension];
        ctx.fillRect(0, 0, vw, vh);
      }
    };

    const scheduleDraw = () => {
      if (!rafId) rafId = window.requestAnimationFrame(draw);
    };

    preloadTextures(scheduleDraw);
    scheduleDraw();

    window.addEventListener('scroll', scheduleDraw, { passive: true });
    window.addEventListener('resize', scheduleDraw);
    const resizeObserver = new ResizeObserver(scheduleDraw);
    resizeObserver.observe(document.documentElement);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleDraw);
      window.removeEventListener('resize', scheduleDraw);
      resizeObserver.disconnect();
    };
  }, [dimension, hideScrim]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="no-print fixed inset-0 w-full h-full pointer-events-none z-0 px-art"
    />
  );
}

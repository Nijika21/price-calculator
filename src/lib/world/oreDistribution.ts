export type WorldDimension = 'overworld' | 'nether' | 'end';

export type BlockTextureId =
  | 'grass_block_side_green'
  | 'dirt'
  | 'stone'
  | 'andesite'
  | 'granite'
  | 'diorite'
  | 'gravel'
  | 'deepslate'
  | 'tuff'
  | 'bedrock'
  | 'coal_ore'
  | 'copper_ore'
  | 'iron_ore'
  | 'gold_ore'
  | 'lapis_ore'
  | 'redstone_ore'
  | 'deepslate_iron_ore'
  | 'deepslate_gold_ore'
  | 'deepslate_lapis_ore'
  | 'deepslate_redstone_ore'
  | 'deepslate_diamond_ore'
  | 'crimson_nylium_side'
  | 'netherrack'
  | 'nether_quartz_ore'
  | 'nether_gold_ore'
  | 'blackstone'
  | 'magma'
  | 'ancient_debris_side'
  | 'lava_still'
  | 'obsidian'
  | 'end_stone'
  | 'end_crystal_entity'
  | 'end_portal'
  | 'dragon_egg'
  | 'iron_bars'
  | 'torch';

export const WORLD_BLOCK_TEXTURES: readonly BlockTextureId[] = [
  'grass_block_side_green',
  'dirt',
  'stone',
  'andesite',
  'granite',
  'diorite',
  'gravel',
  'deepslate',
  'tuff',
  'bedrock',
  'coal_ore',
  'copper_ore',
  'iron_ore',
  'gold_ore',
  'lapis_ore',
  'redstone_ore',
  'deepslate_iron_ore',
  'deepslate_gold_ore',
  'deepslate_lapis_ore',
  'deepslate_redstone_ore',
  'deepslate_diamond_ore',
  'crimson_nylium_side',
  'netherrack',
  'nether_quartz_ore',
  'nether_gold_ore',
  'blackstone',
  'magma',
  'ancient_debris_side',
  'lava_still',
  'obsidian',
  'end_stone',
  'end_crystal_entity',
  'end_portal',
  'dragon_egg',
  'iron_bars',
  'torch',
];

// Deterministic [0, 1) hash per world tile so blocks stay locked across scroll and resize.
export function hashTile(col: number, row: number, salt = 0): number {
  let n =
    Math.imul(col + 374761393, 668265263) ^
    Math.imul(row + 1274126177, 2246822519) ^
    Math.imul(salt + 1, 3266489917);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Minecraft 1.18+ triangular ("pyramid") ore distribution curve in [0, 1].
export function triangularOreWeight(y: number, minY: number, peakY: number, maxY: number): number {
  if (y <= minY || y >= maxY) return 0;
  if (y === peakY) return 1;
  return y < peakY ? (y - minY) / (peakY - minY) : (maxY - y) / (maxY - peakY);
}

interface OreSpec {
  minY: number;
  peakY: number;
  maxY: number;
  maxChance: number;
  stoneBlock: BlockTextureId | null;
  deepslateBlock: BlockTextureId | null;
}

const OVERWORLD_ORES: readonly OreSpec[] = [
  { minY: 0, peakY: 48, maxY: 64, maxChance: 0.038, stoneBlock: 'coal_ore', deepslateBlock: null },
  { minY: -12, peakY: 46, maxY: 62, maxChance: 0.034, stoneBlock: 'copper_ore', deepslateBlock: null },
  { minY: -24, peakY: 16, maxY: 56, maxChance: 0.04, stoneBlock: 'iron_ore', deepslateBlock: 'deepslate_iron_ore' },
  { minY: -32, peakY: 0, maxY: 32, maxChance: 0.024, stoneBlock: 'lapis_ore', deepslateBlock: 'deepslate_lapis_ore' },
  { minY: -48, peakY: -16, maxY: 18, maxChance: 0.026, stoneBlock: 'gold_ore', deepslateBlock: 'deepslate_gold_ore' },
  { minY: -64, peakY: -56, maxY: 12, maxChance: 0.032, stoneBlock: 'redstone_ore', deepslateBlock: 'deepslate_redstone_ore' },
  { minY: -64, peakY: -58, maxY: -12, maxChance: 0.03, stoneBlock: null, deepslateBlock: 'deepslate_diamond_ore' },
];

// Forms small 2x2 clustered pockets of natural Overworld cave rocks (andesite, granite, diorite, gravel, tuff).
function resolveNaturalRock(col: number, row: number, isDeepslate: boolean): BlockTextureId {
  const pocketCol = Math.floor(col / 2);
  const pocketRow = Math.floor(row / 2);
  const pocketRoll = hashTile(pocketCol, pocketRow, 7);
  const cellMask = hashTile(col, row, 8);

  if (isDeepslate) {
    if (pocketRoll < 0.2 && cellMask < 0.7) return 'tuff';
    if (pocketRoll >= 0.2 && pocketRoll < 0.25 && cellMask < 0.55) return 'gravel';
    return 'deepslate';
  }

  if (cellMask < 0.7) {
    if (pocketRoll < 0.1) return 'andesite';
    if (pocketRoll < 0.18) return 'granite';
    if (pocketRoll < 0.26) return 'diorite';
    if (pocketRoll < 0.32) return 'gravel';
  }
  return 'stone';
}

// Overworld strata: Grass -> 4 Dirt -> Stone -> Deepslate -> Bedrock with sparse pyramid ores.
export function resolveOverworldBlock(col: number, row: number, totalRows: number): BlockTextureId {
  if (row <= 0) return 'grass_block_side_green';
  if (row <= 3) return 'dirt';
  if (row === 4) {
    const r = hashTile(col, row, 1);
    if (r < 0.68) return 'dirt';
    return r < 0.8 ? 'gravel' : 'stone';
  }

  const undergroundSpan = Math.max(1, totalRows - 6);
  const progress = Math.min(1, Math.max(0, (row - 5) / undergroundSpan));
  const y = 60 - progress * 124;

  if (row >= totalRows - 1 || y <= -61) return 'bedrock';
  if (y <= -56) {
    const bedrockChance = (-56 - y) / 5;
    if (hashTile(col, row, 2) < bedrockChance) return 'bedrock';
  }

  let isDeepslate = false;
  if (y <= -2) {
    isDeepslate = true;
  } else if (y < 8) {
    const deepChance = (8 - y) / 10;
    isDeepslate = hashTile(col, row, 3) < deepChance;
  }

  const oreRoll = hashTile(col, row, 4);
  let cumulative = 0;
  for (const ore of OVERWORLD_ORES) {
    const tex = isDeepslate ? ore.deepslateBlock : ore.stoneBlock;
    if (!tex) continue;
    const chance = triangularOreWeight(y, ore.minY, ore.peakY, ore.maxY) * ore.maxChance;
    cumulative += chance;
    if (oreRoll < cumulative) return tex;
  }

  return resolveNaturalRock(col, row, isDeepslate);
}

// Crimson Forest Nether strata (Y 72 -> 0): Nylium -> Netherrack with Quartz, Gold, Blackstone, Gravel, Magma, Lava & Ancient Debris (peaks Y=16).
export function resolveNetherBlock(col: number, row: number, totalRows: number): BlockTextureId {
  if (row <= 0) return 'crimson_nylium_side';

  const span = Math.max(1, totalRows - 2);
  const progress = Math.min(1, Math.max(0, (row - 1) / span));
  const y = 72 - progress * 72;

  if (row >= totalRows - 1 || y <= 2) return 'bedrock';
  if (y <= 5) {
    const bedrockChance = (5 - y) / 3;
    if (hashTile(col, row, 20) < bedrockChance) return 'bedrock';
  }

  // Ancient Debris: triangular peak at Y=16 (8..24) + rare uniform scatter.
  const debrisChance = triangularOreWeight(y, 8, 16, 24) * 0.022 + 0.0025;
  const oreRoll = hashTile(col, row, 21);
  if (oreRoll < debrisChance) return 'ancient_debris_side';
  if (oreRoll < debrisChance + 0.024) return 'nether_gold_ore';
  if (oreRoll < debrisChance + 0.024 + 0.032) return 'nether_quartz_ore';

  const pocketCol = Math.floor(col / 2);
  const pocketRow = Math.floor(row / 2);
  const pocketRoll = hashTile(pocketCol, pocketRow, 22);
  const cellMask = hashTile(col, row, 23);

  // Lava pockets and Magma bands concentrate around lava sea elevation (Y 8..34).
  if (y >= 8 && y <= 32 && pocketRoll < 0.055 && cellMask < 0.6) return 'lava_still';
  if (y >= 8 && y <= 34 && pocketRoll >= 0.055 && pocketRoll < 0.16 && cellMask < 0.68) {
    return 'magma';
  }
  if (y >= 16 && y <= 38 && pocketRoll >= 0.16 && pocketRoll < 0.25 && cellMask < 0.65) {
    return 'gravel';
  }
  if (pocketRoll >= 0.25 && pocketRoll < 0.37 && cellMask < 0.68) return 'blackstone';

  return 'netherrack';
}

export interface EndPillar {
  startCol: number;
  width: number;
  centerCol: number;
  topRow: number;
  caged: boolean;
}

export interface EndSceneLayout {
  surfaceRow: number;
  pillarBottomRow: number;
  centerCol: number;
  pillars: EndPillar[];
}

// Computes authentic 3-wide End Pillars (all terminating on one flat Y=0 bottom row) and Exit Fountain.
export function computeEndSceneLayout(totalRows: number, totalCols: number): EndSceneLayout {
  const safeCols = Math.max(6, totalCols);
  const surfaceRow = Math.max(10, Math.round(totalRows * 0.48));
  const pillarBottomRow = Math.max(surfaceRow + 4, Math.min(totalRows - 3, Math.round(totalRows * 0.86)));
  const centerCol = Math.floor(safeCols / 2);

  const pillars: EndPillar[] =
    safeCols >= 16
      ? [
          { startCol: 0, width: 3, centerCol: 1, topRow: Math.max(3, surfaceRow - 9), caged: true },
          { startCol: 4, width: 3, centerCol: 5, topRow: Math.max(2, surfaceRow - 12), caged: false },
          { startCol: safeCols - 7, width: 3, centerCol: safeCols - 6, topRow: Math.max(2, surfaceRow - 11), caged: false },
          { startCol: safeCols - 3, width: 3, centerCol: safeCols - 2, topRow: Math.max(4, surfaceRow - 8), caged: true },
        ]
      : [
          { startCol: 0, width: 3, centerCol: 1, topRow: Math.max(3, surfaceRow - 8), caged: true },
          { startCol: Math.max(3, safeCols - 3), width: 3, centerCol: Math.max(4, safeCols - 2), topRow: Math.max(2, surfaceRow - 11), caged: false },
        ];

  return { surfaceRow, pillarBottomRow, centerCol, pillars };
}

export function getEndIslandBottomRow(col: number, totalRows: number, totalCols: number): number {
  const safeCols = Math.max(1, totalCols);
  const center = (safeCols - 1) / 2;
  const normDist = center > 0 ? Math.abs(col - center) / center : 0;
  const wave = Math.sin(col * 0.52) * 0.02 + Math.cos(col * 0.27 + 1.1) * 0.015;
  const depthRatio = Math.max(0.58, Math.min(0.8, 0.78 - normDist * normDist * 0.17 + wave));
  return Math.round(totalRows * depthRatio);
}

// The End 2D arena cross-section: End Sky + 3-wide Obsidian Pillars (flat Y=0 base) + Exit Fountain + End Island + Void.
export function resolveEndBlock(
  col: number,
  row: number,
  totalRows: number,
  totalCols: number,
): BlockTextureId | null {
  const layout = computeEndSceneLayout(totalRows, totalCols);

  // 3-wide Obsidian Pillars extend straight down through the island to one uniform flat bottom layer (like Y=0).
  for (const p of layout.pillars) {
    const inBody = col >= p.startCol && col < p.startCol + p.width;
    if (inBody && row >= p.topRow && row <= layout.pillarBottomRow) return 'obsidian';
    if (row === p.topRow - 1 && col === p.centerCol) return 'bedrock';
  }

  const islandBottom = getEndIslandBottomRow(col, totalRows, totalCols);
  if (row >= layout.surfaceRow) {
    return row <= islandBottom ? 'end_stone' : null;
  }

  // Authentic 7-wide Bedrock Exit Portal Fountain + active End Portal + 4-block central spire.
  const dx = Math.abs(col - layout.centerCol);
  if (row === layout.surfaceRow - 1) {
    if (dx === 3 || dx === 0) return 'bedrock';
    if (dx === 1 || dx === 2) return 'end_portal';
  }
  if ((row === layout.surfaceRow - 2 || row === layout.surfaceRow - 3 || row === layout.surfaceRow - 4) && dx === 0) {
    return 'bedrock';
  }

  return null;
}

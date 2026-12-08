import { describe, expect, it } from 'vitest';
import {
  computeEndSceneLayout,
  resolveEndBlock,
  resolveNetherBlock,
  resolveOverworldBlock,
  triangularOreWeight,
} from './oreDistribution';

describe('oreDistribution', () => {
  it('follows triangular pyramid curve peaking at peakY', () => {
    expect(triangularOreWeight(16, -24, 16, 56)).toBe(1);
    expect(triangularOreWeight(-24, -24, 16, 56)).toBe(0);
    expect(triangularOreWeight(56, -24, 16, 56)).toBe(0);
    expect(triangularOreWeight(-4, -24, 16, 56)).toBeCloseTo(0.5, 5);
  });

  it('generates Overworld strata with sparse pyramid ores and natural cave rocks', () => {
    const totalRows = 36;
    expect(resolveOverworldBlock(0, 0, totalRows)).toBe('grass_block_side_green');
    expect(resolveOverworldBlock(0, 1, totalRows)).toBe('dirt');
    expect(resolveOverworldBlock(0, 3, totalRows)).toBe('dirt');
    expect(resolveOverworldBlock(0, totalRows - 1, totalRows)).toBe('bedrock');

    const deepLayer = new Set<string>();
    for (let c = 0; c < 120; c++) {
      deepLayer.add(resolveOverworldBlock(c, 30, totalRows));
    }
    expect(deepLayer.has('deepslate')).toBe(true);
    expect(deepLayer.has('tuff')).toBe(true);
    expect(deepLayer.has('deepslate_diamond_ore')).toBe(true);
  });

  it('generates Crimson Forest Nether strata with Nylium, Netherrack, Ancient Debris, and Bedrock', () => {
    const totalRows = 36;
    expect(resolveNetherBlock(0, 0, totalRows)).toBe('crimson_nylium_side');
    expect(resolveNetherBlock(0, totalRows - 1, totalRows)).toBe('bedrock');

    const debrisZone = new Set<string>();
    for (let c = 0; c < 200; c++) {
      debrisZone.add(resolveNetherBlock(c, 28, totalRows));
    }
    expect(debrisZone.has('netherrack')).toBe(true);
    expect(debrisZone.has('ancient_debris_side')).toBe(true);
  });

  it('generates The End arena with Obsidian pillars, End Crystal, Fountain, continuous End Island, and Void', () => {
    const totalRows = 36;
    const totalCols = 18;

    // Verify zero floating End Stone blocks below island underside.
    for (let c = 0; c < totalCols; c++) {
      let enteredVoid = false;
      for (let r = 18; r < totalRows; r++) {
        const block = resolveEndBlock(c, r, totalRows, totalCols);
        if (block === null) {
          enteredVoid = true;
        } else {
          expect(enteredVoid).toBe(false);
        }
      }
    }

    // Center column has 7-wide Exit Fountain (Bedrock + End Portal), End Stone island, and Void underneath.
    expect(resolveEndBlock(9, 20, totalRows, totalCols)).toBe('end_stone');
    expect(resolveEndBlock(9, totalRows - 1, totalRows, totalCols)).toBeNull();

    // Far-left 3-wide pillar (cols 0..2, center 1) has Obsidian shaft and dead-center Bedrock cap.
    const centerBlocks = new Set<string | null>();
    for (let r = 0; r < 20; r++) {
      centerBlocks.add(resolveEndBlock(1, r, totalRows, totalCols));
    }
    expect(centerBlocks.has('obsidian')).toBe(true);
    expect(centerBlocks.has('bedrock')).toBe(true);

    // Every Obsidian pillar must end on the exact same flat bottom row (like Y=0 in vanilla End gen).
    const layout = computeEndSceneLayout(totalRows, totalCols);
    for (const p of layout.pillars) {
      for (let c = p.startCol; c < p.startCol + p.width; c++) {
        expect(resolveEndBlock(c, layout.pillarBottomRow, totalRows, totalCols)).toBe('obsidian');
        expect(resolveEndBlock(c, layout.pillarBottomRow + 1, totalRows, totalCols)).toBeNull();
      }
    }
  });
});

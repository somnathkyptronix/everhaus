import { describe, it, expect } from 'vitest';
import { FALLBACK_HOMES, FALLBACK_OPTIONS } from '../data/illustrativeCatalog';

describe('Illustrative configurator fallback catalog', () => {
  it('provides all 7 core modular models with 3D dimensions and illustrative notes', () => {
    expect(FALLBACK_HOMES).toHaveLength(7);
    for (const home of FALLBACK_HOMES) {
      expect(home.dimensions3D.width).toBeGreaterThan(0);
      expect(home.dimensions3D.depth).toBeGreaterThan(0);
      expect(home.dimensions3D.height).toBeGreaterThan(0);
      expect(home.illustrativeNote.toLowerCase()).toContain('illustrative');
    }
  });

  it('covers all 5 configurator step groups with non-empty options', () => {
    const groups = new Set(FALLBACK_OPTIONS.map((o) => o.stepGroup));
    expect(groups).toEqual(
      new Set([
        'exterior_finish',
        'roof_design',
        'windows_doors',
        'interior_package',
        'additional_feature',
      ])
    );
  });
});

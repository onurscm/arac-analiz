import { describe, expect, it } from 'vitest';
import { href, parse } from './router';

describe('router', () => {
  it('round-trips compare ids that contain hyphens', () => {
    const r = { name: 'compare' as const, ids: ['model-y', 't10x', '2008'] };
    expect(href(r)).toBe('#karsilastir--model-y--t10x--2008');
    expect(parse(href(r))).toEqual(r);
  });
  it('parses wizard, home and legacy slash form', () => {
    expect(parse('#oner')).toEqual({ name: 'wizard' });
    expect(parse('#/oner')).toEqual({ name: 'wizard' });
    expect(parse('')).toEqual({ name: 'home' });
    expect(parse('#karsilastir')).toEqual({ name: 'compare', ids: [] });
    expect(parse('#main')).toBeNull(); // atlama bağlantısı rotayı değiştirmez
  });
  it('keeps hashes to plain letters, digits and hyphens', () => {
    expect(href({ name: 'compare', ids: ['corolla', 'civic'] })).toMatch(/^#[a-z0-9-]+$/);
  });
});

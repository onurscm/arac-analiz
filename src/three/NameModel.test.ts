import { SRGBColorSpace } from 'three';
import { describe, expect, it } from 'vitest';
import { CARS } from '../data/cars';
import font from './inter-display-bold.json';
import { displayModel, readablePaint } from './NameModel';

describe('3D isim yazısı', () => {
  it('kasa eklerini model adından çıkarır', () => {
    expect(displayModel('C 200 Sedan')).toBe('C 200');
    expect(displayModel('Octavia Combi')).toBe('Octavia');
    expect(displayModel('Egea Cross')).toBe('Egea Cross');
  });
  it('çok koyu boyaları okunur parlaklığa çeker, açık renklere dokunmaz', () => {
    const hsl = { h: 0, s: 0, l: 0 };
    readablePaint('#0b0b0d').getHSL(hsl, SRGBColorSpace);
    expect(hsl.l).toBeGreaterThanOrEqual(0.29);
    expect(readablePaint('#c8102e').getHexString()).toBe('c8102e');
  });
  it('gömülü font verideki tüm marka ve model karakterlerini içerir', () => {
    const glyphs = (font as { glyphs: Record<string, unknown> }).glyphs;
    const text = CARS.map((c) => c.brand.toUpperCase() + c.model).join('');
    const missing = [...new Set(text)].filter((ch) => !(ch in glyphs));
    expect(missing).toEqual([]);
  });
});

import { describe, expect, it } from 'vitest';
import { BRAND_SITES, CARS, carById, officialLink } from '../data/cars';
import { bestIndexes, costPer100km, matchingCount, recommend, type Answers } from './engine';

const base: Answers = {
  budget: [1_000_000, 2_500_000],
  usage: 'karma',
  people: 'aile',
  fuels: [],
  bodies: [],
  priorities: [],
  homeCharging: true,
};

describe('costPer100km', () => {
  it('uses kWh price for EVs and litre price otherwise', () => {
    expect(costPer100km(carById('t10x')!)).toBeCloseTo(16.9 * 7.5);
    expect(costPer100km(carById('egea')!)).toBeCloseTo(6.6 * 52);
  });
});

describe('recommend', () => {
  it('never returns cars far above budget', () => {
    const res = recommend({ ...base, budget: [1_000_000, 1_500_000] });
    expect(res.length).toBeGreaterThan(0);
    for (const r of res) expect(r.car.price).toBeLessThanOrEqual(1_500_000 * 1.1);
  });

  it('requires 7 seats for large families', () => {
    const res = recommend({ ...base, people: 'kalabalik', budget: [0, 5_000_000] });
    expect(res.length).toBeGreaterThan(0);
    for (const r of res) expect(r.car.seats).toBeGreaterThanOrEqual(7);
  });

  it('respects selected fuel types', () => {
    const res = recommend({ ...base, fuels: ['elektrik'], budget: [0, 5_000_000] });
    for (const r of res) expect(r.car.fuel).toBe('elektrik');
  });

  it('ranks the fastest car first when only performance matters', () => {
    const res = recommend({ ...base, budget: [0, 5_000_000], priorities: ['performans'] });
    const fastest = [...CARS].sort((a, b) => a.accel - b.accel)[0];
    expect(res[0].car.id).toBe(fastest.id);
  });

  it('penalises EVs without home charging', () => {
    const withCharging = recommend({ ...base, fuels: ['elektrik', 'benzin'] });
    const without = recommend({ ...base, fuels: ['elektrik', 'benzin'], homeCharging: false });
    const ev = (list: typeof withCharging) => list.find((r) => r.car.fuel === 'elektrik')?.score ?? 0;
    expect(ev(without)).toBeLessThan(ev(withCharging));
  });

  it('returns scores between 0 and 100 sorted descending with reasons', () => {
    const res = recommend(base);
    for (let i = 1; i < res.length; i++) expect(res[i - 1].score).toBeGreaterThanOrEqual(res[i].score);
    for (const r of res) {
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.score).toBeLessThanOrEqual(100);
      expect(r.reasons.length).toBeGreaterThan(0);
    }
  });
});

describe('matchingCount', () => {
  it('counts cars passing the hard filters', () => {
    expect(matchingCount({ ...base, budget: [0, 10_000_000] })).toBe(CARS.length);
    expect(matchingCount({ ...base, budget: [0, 1] })).toBe(0);
  });
});

describe('bestIndexes', () => {
  it('finds the best value in each direction and handles ties', () => {
    expect(bestIndexes([3, 1, 2], 'low')).toEqual([1]);
    expect(bestIndexes([3, 1, 3], 'high')).toEqual([0, 2]);
    expect(bestIndexes([2, 2], 'high')).toEqual([]); // all equal → no winner
  });
});

describe('resmi site bağlantıları', () => {
  it('her markanın güvenli (https) bir resmi sitesi var', () => {
    for (const c of CARS) {
      const link = officialLink(c);
      expect(link, c.brand).not.toBeNull();
      expect(new URL(link!.href).protocol).toBe('https:');
    }
    expect(Object.keys(BRAND_SITES).length).toBe(new Set(CARS.map((c) => c.brand)).size);
  });
  it('modele özel adres verilmişse onu tercih eder', () => {
    const link = officialLink({ ...CARS[0], url: 'https://example.com/clio' });
    expect(link).toMatchObject({ href: 'https://example.com/clio', modelSpecific: true });
  });
});

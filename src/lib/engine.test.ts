import { describe, expect, it } from 'vitest';
import { BRAND_SITES, CARS, carById, officialLink, rowToCar } from '../data/cars';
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

  it('ranks a top performer first when only performance matters', () => {
    const budget: [number, number] = [0, 5_000_000];
    const res = recommend({ ...base, budget, priorities: ['performans'] });
    const pool = CARS.filter((c) => c.price <= budget[1] * 1.1);
    const top3Accel = [...pool].sort((a, b) => a.accel - b.accel).slice(0, 3).map((c) => c.id);
    const top3Power = [...pool].sort((a, b) => b.powerHp - a.powerHp).slice(0, 3).map((c) => c.id);
    expect([...top3Accel, ...top3Power]).toContain(res[0].car.id);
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

describe('alt bütçe sınırı', () => {
  it('alt sınırın belirgin altındaki araçları önermez', () => {
    const res = recommend({ ...base, budget: [5_000_000, Number.POSITIVE_INFINITY] });
    expect(res.length).toBeGreaterThan(0);
    for (const r of res) expect(r.car.price).toBeGreaterThanOrEqual(4_000_000);
  });
});

describe('sınırsız üst bütçe', () => {
  it('pahalı araçları da kapsar ve bütçe gerekçesi üretmez', () => {
    const res = recommend({ ...base, budget: [0, Number.POSITIVE_INFINITY] });
    expect(res.length).toBe(CARS.length);
    for (const r of res) expect(r.reasons.join(' ')).not.toMatch(/Bütçe|NaN/);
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

describe('araç veri seti (cars.csv)', () => {
  it('kimlikler benzersiz ve marka+model ikilileri tekrarsız', () => {
    expect(new Set(CARS.map((c) => c.id)).size).toBe(CARS.length);
    expect(new Set(CARS.map((c) => `${c.brand}|${c.model}`)).size).toBe(CARS.length);
  });
  it('değerler makul aralıklarda', () => {
    for (const c of CARS) {
      const ctx = `${c.brand} ${c.model}`;
      expect(c.price, ctx).toBeGreaterThan(300_000);
      expect(c.powerHp, ctx).toBeGreaterThan(40);
      expect(c.accel, ctx).toBeGreaterThan(2);
      expect(c.accel, ctx).toBeLessThan(25);
      expect(c.lengthMm, ctx).toBeGreaterThan(3000);
      expect(c.wheelbaseMm, ctx).toBeLessThan(c.lengthMm);
      expect(c.ncap, ctx).toBeLessThanOrEqual(5);
      expect([4, 5, 7, 8, 9], ctx).toContain(c.seats);
      if (c.fuel === 'elektrik') expect(c.consumption, ctx).toBeGreaterThan(10); // kWh/100 km
      else expect(c.consumption, ctx).toBeLessThan(12); // L/100 km
    }
  });
  it('hatalı satırda alanı ve satırı söyleyen anlaşılır hata verir', () => {
    const good = { id: 'x', brand: 'Fiat', model: 'X', trim: 't', year: '2026', body: 'sedan', price: '1000000', fuel: 'benzin', transmission: 'manuel', powerHp: '100', torqueNm: '150', accel: '10', topSpeed: '180', consumption: '6', rangeKm: '', trunkL: '400', seats: '5', lengthMm: '4400', widthMm: '1800', heightMm: '1500', wheelbaseMm: '2600', ncap: '4', warrantyYears: '3', color: '#ffffff', url: '' };
    expect(rowToCar(good, 2).price).toBe(1_000_000);
    expect(rowToCar({ ...good, accel: '9,5' }, 2).accel).toBe(9.5); // Türkçe Excel ondalık virgülü
    expect(() => rowToCar({ ...good, body: 'coupe' }, 7)).toThrow(/satır 7 .*"body"/);
    expect(() => rowToCar({ ...good, price: 'çok' }, 3)).toThrow(/"price" sayı olmalı/);
    expect(() => rowToCar({ ...good, fuel: 'elektrik' }, 4)).toThrow(/"rangeKm"/);
  });
});

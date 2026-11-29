import { CARS, ENERGY_PRICES, type BodyType, type Car, type Fuel } from '../data/cars';

export type Usage = 'sehir' | 'uzunyol' | 'karma' | 'arazi';
export type People = 'tek' | 'aile' | 'kalabalik';
export type Priority = 'ekonomi' | 'performans' | 'guvenlik' | 'bagaj' | 'fiyat';

export interface Answers {
  budget: [number, number];
  usage: Usage;
  people: People;
  fuels: Fuel[]; // boş = fark etmez
  bodies: BodyType[]; // boş = fark etmez
  priorities: Priority[];
  homeCharging: boolean;
}

export interface Recommendation {
  car: Car;
  score: number; // 0–100
  reasons: string[];
}

export const PRIORITY_LABEL: Record<Priority, string> = {
  ekonomi: 'Düşük yakıt / enerji maliyeti',
  performans: 'Performans',
  guvenlik: 'Güvenlik',
  bagaj: 'Geniş bagaj',
  fiyat: 'Uygun fiyat',
};

/** 100 km başına yaklaşık enerji maliyeti, TL */
export function costPer100km(car: Car): number {
  return car.consumption * ENERGY_PRICES[car.fuel];
}

const BUDGET_TOLERANCE = 1.1;

function passesHardFilters(car: Car, a: Answers): boolean {
  if (car.price > a.budget[1] * BUDGET_TOLERANCE) return false;
  // Alt sınır: belirgin biçimde ucuz araçlar bu bütçe aralığındaki birine önerilmez
  if (car.price < a.budget[0] * 0.8) return false;
  if (a.people === 'kalabalik' && car.seats < 7) return false;
  if (a.fuels.length && !a.fuels.includes(car.fuel)) return false;
  if (a.bodies.length && !a.bodies.includes(car.body)) return false;
  return true;
}

export function matchingCount(a: Answers): number {
  return CARS.filter((c) => passesHardFilters(c, a)).length;
}

/** Bir değeri veri setindeki min–max aralığına göre 0–1 arasına taşır. */
function normalizer(values: number[], higherIsBetter: boolean) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return (v: number) => {
    if (max === min) return 1;
    const t = (v - min) / (max - min);
    return higherIsBetter ? t : 1 - t;
  };
}

const metrics = {
  ekonomi: normalizer(CARS.map(costPer100km), false),
  accel: normalizer(CARS.map((c) => c.accel), false),
  power: normalizer(CARS.map((c) => c.powerHp), true),
  guvenlik: normalizer(CARS.map((c) => c.ncap), true),
  bagaj: normalizer(CARS.map((c) => c.trunkL), true),
  fiyat: normalizer(CARS.map((c) => c.price), false),
  length: normalizer(CARS.map((c) => c.lengthMm), false),
  height: normalizer(CARS.map((c) => c.heightMm), true),
};

const metricScore: Record<Priority, (c: Car) => number> = {
  ekonomi: (c) => metrics.ekonomi(costPer100km(c)),
  performans: (c) => 0.6 * metrics.accel(c.accel) + 0.4 * metrics.power(c.powerHp),
  guvenlik: (c) => metrics.guvenlik(c.ncap),
  bagaj: (c) => metrics.bagaj(c.trunkL),
  fiyat: (c) => metrics.fiyat(c.price),
};

const fmtTL = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 });

export function recommend(a: Answers): Recommendation[] {
  const pool = CARS.filter((c) => passesHardFilters(c, a));
  const priorities: Priority[] = a.priorities.length ? a.priorities : ['fiyat', 'ekonomi', 'guvenlik'];

  // Ağırlıklar: seçilen öncelikler baskın, kullanım şekli ince ayar yapar.
  const results = pool.map((car) => {
    const reasons: string[] = [];
    let weighted = 0;
    let weightSum = 0;

    priorities.forEach((p, i) => {
      const w = 3 - i * 0.5; // ilk seçilen öncelik en ağır
      const s = metricScore[p](car);
      weighted += s * w;
      weightSum += w;
    });

    // Kullanım şekli
    const usageWeight = 1.2;
    let usageScore = 0.5;
    switch (a.usage) {
      case 'sehir':
        usageScore = 0.5 * metrics.length(car.lengthMm) + 0.5 * metrics.ekonomi(costPer100km(car));
        if (car.transmission === 'otomatik') usageScore = Math.min(1, usageScore + 0.15);
        if (car.lengthMm <= 4350) reasons.push(`${car.lengthMm.toLocaleString('tr-TR')} mm boyla şehirde kolay park`);
        else if (usageScore > 0.65) reasons.push('Şehir trafiğinde düşük enerji tüketimi');
        break;
      case 'uzunyol':
        usageScore = 0.5 * metrics.power(car.powerHp) + 0.3 * metrics.bagaj(car.trunkL) + 0.2 * metrics.ekonomi(costPer100km(car));
        if (car.fuel === 'elektrik' && (car.rangeKm ?? 0) < 450) usageScore *= 0.6;
        if (usageScore > 0.6) reasons.push('Uzun yolda güçlü ve konforlu');
        break;
      case 'arazi':
        usageScore = car.body === 'suv' ? 0.6 + 0.4 * metrics.height(car.heightMm) : 0.1;
        if (car.body === 'suv') reasons.push('Yüksek sürüş pozisyonu ve yerden yükseklik');
        break;
      case 'karma':
        usageScore = 0.5 + 0.5 * metrics.ekonomi(costPer100km(car));
        break;
    }
    weighted += usageScore * usageWeight;
    weightSum += usageWeight;

    let score = weighted / weightSum;

    // Bütçe: aralık içindeyse ödül, aşıyorsa ceza
    if (car.price > a.budget[1]) {
      score *= 0.85;
      reasons.push(`Bütçenizi ${fmtTL.format(car.price - a.budget[1])} aşıyor`);
    } else if (!Number.isFinite(a.budget[1])) {
      // Üst sınır yok: bütçe gerekçesi eklenmez
    } else if (car.price >= a.budget[0]) {
      const headroom = (a.budget[1] - car.price) / a.budget[1];
      if (headroom >= 0.08) reasons.push(`Bütçenizin %${Math.round(headroom * 100)} altında`);
      else reasons.push('Bütçenize tam oturuyor');
    } else {
      score *= 0.95;
    }

    // Elektrik + evde şarj imkânı yok
    if (car.fuel === 'elektrik') {
      if (!a.homeCharging) {
        score *= 0.75;
        reasons.push('Evde şarj olmadan günlük kullanım zorlaşabilir');
      } else {
        reasons.push(`${car.rangeKm} km menzil, evde ucuz şarj`);
      }
    }

    if (a.people === 'aile' && car.trunkL >= 480) reasons.push(`${car.trunkL} L bagajla aile için ferah`);
    if (a.people === 'kalabalik') reasons.push(`${car.seats} koltuk`);

    // Öncelik bazlı güçlü yönler
    for (const p of priorities) {
      const s = metricScore[p](car);
      if (s >= 0.75) {
        if (p === 'ekonomi') reasons.push(`100 km'de ~${fmtTL.format(costPer100km(car))} enerji maliyeti`);
        if (p === 'performans') reasons.push(`0–100 km/s ${car.accel.toLocaleString('tr-TR')} sn, ${car.powerHp} hp`);
        if (p === 'guvenlik') reasons.push(`Euro NCAP ${car.ncap} yıldız`);
        if (p === 'bagaj') reasons.push(`Sınıfının üstünde ${car.trunkL} L bagaj`);
        if (p === 'fiyat') reasons.push('Listedeki en erişilebilir seçeneklerden');
      }
    }
    if (car.warrantyYears >= 5) reasons.push(`${car.warrantyYears} yıl garanti`);

    return { car, score: Math.round(Math.max(0, Math.min(1, score)) * 100), reasons: dedupe(reasons).slice(0, 4) };
  });

  return results.sort((x, y) => y.score - x.score || x.car.price - y.car.price);
}

function dedupe(list: string[]) {
  return [...new Set(list)];
}

/**
 * Karşılaştırma tablosunda kazanan(lar)ı bulur.
 * Tüm değerler eşitse kazanan yoktur.
 */
export function bestIndexes(values: number[], better: 'high' | 'low'): number[] {
  if (values.length < 2) return [];
  const target = better === 'high' ? Math.max(...values) : Math.min(...values);
  const winners = values.flatMap((v, i) => (v === target ? [i] : []));
  return winners.length === values.length ? [] : winners;
}

import rawCsv from './cars.csv?raw';
import { parseCsv } from '../lib/csv';

export type BodyType = 'hatchback' | 'sedan' | 'suv' | 'station' | 'mpv';
export type Fuel = 'benzin' | 'dizel' | 'hibrit' | 'elektrik';
export type Transmission = 'manuel' | 'otomatik';

export interface Car {
  id: string;
  brand: string;
  model: string;
  trim: string;
  year: number;
  body: BodyType;
  /** Yaklaşık anahtar teslim liste fiyatı, TL */
  price: number;
  fuel: Fuel;
  transmission: Transmission;
  powerHp: number;
  torqueNm: number;
  /** 0–100 km/s, saniye */
  accel: number;
  topSpeed: number;
  /** Benzin/dizel/hibrit: L/100 km — Elektrik: kWh/100 km (WLTP karma) */
  consumption: number;
  /** Elektrikli araçlar için WLTP menzil, km */
  rangeKm?: number;
  trunkL: number;
  seats: number;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  wheelbaseMm: number;
  /** Euro NCAP yıldızı (0 = test edilmedi) */
  ncap: number;
  warrantyYears: number;
  /** 3D sahnede kullanılan boya rengi */
  color: string;
  /** Modele özel resmi sayfa (doğrulanmışsa). Yoksa markanın resmi sitesine gidilir. */
  url?: string;
}

/**
 * İşletme maliyeti hesabında kullanılan birim fiyatlar.
 * Piyasaya göre güncellenmelidir.
 */
export const ENERGY_PRICES: Record<Fuel, number> = {
  benzin: 52, // TL / L
  dizel: 54, // TL / L
  hibrit: 52, // TL / L (benzin)
  elektrik: 7.5, // TL / kWh (ev şarjı ortalaması)
};

export const BODY_LABEL: Record<BodyType, string> = {
  hatchback: 'Hatchback',
  sedan: 'Sedan',
  suv: 'SUV',
  station: 'Station Wagon',
  mpv: 'MPV / 7 Koltuk',
};

export const FUEL_LABEL: Record<Fuel, string> = {
  benzin: 'Benzin',
  dizel: 'Dizel',
  hibrit: 'Hibrit',
  elektrik: 'Elektrik',
};

const BODIES: BodyType[] = ['hatchback', 'sedan', 'suv', 'station', 'mpv'];
const FUELS: Fuel[] = ['benzin', 'dizel', 'hibrit', 'elektrik'];
const TRANSMISSIONS: Transmission[] = ['manuel', 'otomatik'];
const NUMERIC = [
  'year', 'price', 'powerHp', 'torqueNm', 'accel', 'topSpeed', 'consumption', 'trunkL', 'seats',
  'lengthMm', 'widthMm', 'heightMm', 'wheelbaseMm', 'ncap', 'warrantyYears',
] as const;

/**
 * CSV'deki bir satırı doğrulayıp Car'a çevirir. Hatalı satırda hangi alanın
 * neden geçersiz olduğunu söyleyen bir hata fırlatır (Excel'de düzeltmesi kolay olsun).
 */
export function rowToCar(row: Record<string, string>, line: number): Car {
  const fail = (field: string, why: string): never => {
    throw new Error(`cars.csv satır ${line} (${row.id || '?'}): "${field}" ${why} — değer: "${row[field] ?? ''}"`);
  };
  const num = (k: string) => {
    const v = Number(row[k]?.replace(',', '.'));
    if (row[k] === '' || !Number.isFinite(v)) fail(k, 'sayı olmalı');
    return v;
  };
  for (const k of ['id', 'brand', 'model', 'trim', 'color']) if (!row[k]) fail(k, 'boş olamaz');
  if (!/^[a-z0-9-]+$/.test(row.id)) fail('id', 'yalnızca küçük harf, rakam ve tek tire içermeli');
  if (row.id.includes('--')) fail('id', 'çift tire içeremez');
  if (!BODIES.includes(row.body as BodyType)) fail('body', `şunlardan biri olmalı: ${BODIES.join(', ')}`);
  if (!FUELS.includes(row.fuel as Fuel)) fail('fuel', `şunlardan biri olmalı: ${FUELS.join(', ')}`);
  if (!TRANSMISSIONS.includes(row.transmission as Transmission)) fail('transmission', 'manuel veya otomatik olmalı');
  if (!/^#[0-9a-f]{6}$/i.test(row.color)) fail('color', '#rrggbb biçiminde olmalı');
  if (row.url && !row.url.startsWith('https://')) fail('url', 'https:// ile başlamalı');

  const car = Object.fromEntries(NUMERIC.map((k) => [k, num(k)])) as Pick<Car, (typeof NUMERIC)[number]>;
  const rangeKm = row.rangeKm ? num('rangeKm') : undefined;
  if (row.fuel === 'elektrik' && !rangeKm) fail('rangeKm', 'elektrikli araçta zorunlu');

  return {
    ...car,
    id: row.id,
    brand: row.brand,
    model: row.model,
    trim: row.trim,
    body: row.body as BodyType,
    fuel: row.fuel as Fuel,
    transmission: row.transmission as Transmission,
    rangeKm,
    color: row.color,
    url: row.url || undefined,
  };
}

/**
 * Araç veri seti: src/data/cars.csv (Excel ile düzenlenebilir).
 * Fiyatlar ve teknik değerler yaklaşıktır; distribütör fiyat listeleriyle güncellenmelidir.
 * Her model için en çok tercih edilen tek donanım seviyesi yer alır.
 */
export const CARS: Car[] = parseCsv(rawCsv).map((row, i) => rowToCar(row, i + 2));

export const carById = (id: string) => CARS.find((c) => c.id === id);

/**
 * Markaların resmi Türkiye siteleri. Modele özel adres verilmemişse
 * "Resmi sitede incele" bağlantısı buraya gider.
 * Not: Bu adresler elle girilmiştir; yayına almadan önce tarayıcıda kontrol edin.
 */
export const BRAND_SITES: Record<string, string> = {
  BMW: 'https://www.bmw.com.tr',
  BYD: 'https://www.byd.com/tr',
  Chery: 'https://www.chery.com.tr',
  Dacia: 'https://www.dacia.com.tr',
  Fiat: 'https://www.fiat.com.tr',
  Ford: 'https://www.ford.com.tr',
  Honda: 'https://www.honda.com.tr',
  Hyundai: 'https://www.hyundai.com/tr/tr',
  Kia: 'https://www.kia.com/tr',
  'Mercedes-Benz': 'https://www.mercedes-benz.com.tr',
  MG: 'https://www.mgmotor.com.tr',
  Nissan: 'https://www.nissan.com.tr',
  Opel: 'https://www.opel.com.tr',
  Peugeot: 'https://www.peugeot.com.tr',
  Renault: 'https://www.renault.com.tr',
  Škoda: 'https://www.skoda.com.tr',
  Tesla: 'https://www.tesla.com/tr_tr',
  Togg: 'https://www.togg.com.tr',
  Toyota: 'https://www.toyota.com.tr',
  Volkswagen: 'https://www.vw.com.tr',
  Audi: 'https://www.audi.com.tr',
  Citroën: 'https://www.citroen.com.tr',
  Cupra: 'https://www.cupraofficial.com.tr',
  Jeep: 'https://www.jeep.com.tr',
  Seat: 'https://www.seat.com.tr',
  Suzuki: 'https://www.suzuki.com.tr',
  Volvo: 'https://www.volvocars.com/tr',
};

/** Aracın resmi sayfası: modele özel adres, yoksa markanın resmi sitesi. */
export function officialLink(car: Car): { href: string; label: string; modelSpecific: boolean } | null {
  if (car.url) return { href: car.url, label: `${car.model} resmi sayfası`, modelSpecific: true };
  const site = BRAND_SITES[car.brand];
  return site ? { href: site, label: `${car.brand} resmi sitesi`, modelSpecific: false } : null;
}

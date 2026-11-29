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

/**
 * Örnek veri seti. Fiyatlar ve teknik değerler yaklaşık olup
 * yalnızca uygulamanın çalışmasını göstermek içindir.
 * Gerçek kullanımda distribütör fiyat listeleriyle güncellenmelidir.
 */
export const CARS: Car[] = [
  { id: 'clio', brand: 'Renault', model: 'Clio', trim: '1.0 TCe Touch X-Tronic', year: 2026, body: 'hatchback', price: 1_420_000, fuel: 'benzin', transmission: 'otomatik', powerHp: 90, torqueNm: 142, accel: 12.2, topSpeed: 180, consumption: 5.6, trunkL: 391, seats: 5, lengthMm: 4053, widthMm: 1798, heightMm: 1440, wheelbaseMm: 2583, ncap: 4, warrantyYears: 3, color: '#c8102e' },
  { id: 'egea', brand: 'Fiat', model: 'Egea Sedan', trim: '1.4 Fire Easy', year: 2026, body: 'sedan', price: 1_090_000, fuel: 'benzin', transmission: 'manuel', powerHp: 95, torqueNm: 127, accel: 12.1, topSpeed: 185, consumption: 6.6, trunkL: 520, seats: 5, lengthMm: 4532, widthMm: 1792, heightMm: 1497, wheelbaseMm: 2638, ncap: 3, warrantyYears: 3, color: '#e8e8ea' },
  { id: 'egea-cross', brand: 'Fiat', model: 'Egea Cross', trim: '1.6 MultiJet Lounge DCT', year: 2026, body: 'suv', price: 1_540_000, fuel: 'dizel', transmission: 'otomatik', powerHp: 130, torqueNm: 320, accel: 9.9, topSpeed: 200, consumption: 4.7, trunkL: 440, seats: 5, lengthMm: 4385, widthMm: 1792, heightMm: 1550, wheelbaseMm: 2638, ncap: 3, warrantyYears: 3, color: '#3d4a3e' },
  { id: 'corolla', brand: 'Toyota', model: 'Corolla Sedan', trim: '1.8 Hybrid Dream e-CVT', year: 2026, body: 'sedan', price: 1_960_000, fuel: 'hibrit', transmission: 'otomatik', powerHp: 140, torqueNm: 142, accel: 9.1, topSpeed: 180, consumption: 4.5, trunkL: 471, seats: 5, lengthMm: 4630, widthMm: 1780, heightMm: 1435, wheelbaseMm: 2700, ncap: 5, warrantyYears: 5, color: '#9aa3ad' },
  { id: 'civic', brand: 'Honda', model: 'Civic Sedan', trim: '1.5 VTEC Turbo Elegance CVT', year: 2026, body: 'sedan', price: 2_250_000, fuel: 'benzin', transmission: 'otomatik', powerHp: 182, torqueNm: 240, accel: 8.4, topSpeed: 200, consumption: 6.3, trunkL: 519, seats: 5, lengthMm: 4674, widthMm: 1802, heightMm: 1415, wheelbaseMm: 2735, ncap: 5, warrantyYears: 3, color: '#14213d' },
  { id: 'golf', brand: 'Volkswagen', model: 'Golf', trim: '1.5 eTSI Style DSG', year: 2026, body: 'hatchback', price: 2_380_000, fuel: 'hibrit', transmission: 'otomatik', powerHp: 150, torqueNm: 250, accel: 8.5, topSpeed: 224, consumption: 5.4, trunkL: 381, seats: 5, lengthMm: 4282, widthMm: 1789, heightMm: 1491, wheelbaseMm: 2636, ncap: 5, warrantyYears: 2, color: '#2a2b2f' },
  { id: 'i20', brand: 'Hyundai', model: 'i20', trim: '1.0 T-GDI Style DCT', year: 2026, body: 'hatchback', price: 1_380_000, fuel: 'benzin', transmission: 'otomatik', powerHp: 100, torqueNm: 172, accel: 11.1, topSpeed: 188, consumption: 5.5, trunkL: 352, seats: 5, lengthMm: 4065, widthMm: 1775, heightMm: 1450, wheelbaseMm: 2580, ncap: 3, warrantyYears: 5, color: '#2f7bff' },
  { id: 't10x', brand: 'Togg', model: 'T10X', trim: 'V2 RWD Uzun Menzil', year: 2026, body: 'suv', price: 2_150_000, fuel: 'elektrik', transmission: 'otomatik', powerHp: 218, torqueNm: 350, accel: 7.4, topSpeed: 185, consumption: 16.9, rangeKm: 523, trunkL: 441, seats: 5, lengthMm: 4599, widthMm: 1886, heightMm: 1676, wheelbaseMm: 2890, ncap: 5, warrantyYears: 7, color: '#b5651d' },
  { id: 't10f', brand: 'Togg', model: 'T10F', trim: 'V2 RWD Uzun Menzil', year: 2026, body: 'sedan', price: 2_250_000, fuel: 'elektrik', transmission: 'otomatik', powerHp: 218, torqueNm: 350, accel: 7.1, topSpeed: 185, consumption: 14.9, rangeKm: 623, trunkL: 435, seats: 5, lengthMm: 4800, widthMm: 1880, heightMm: 1475, wheelbaseMm: 2890, ncap: 5, warrantyYears: 7, color: '#5a6b7a' },
  { id: 'model-y', brand: 'Tesla', model: 'Model Y', trim: 'Standart RWD', year: 2026, body: 'suv', price: 2_390_000, fuel: 'elektrik', transmission: 'otomatik', powerHp: 299, torqueNm: 420, accel: 5.9, topSpeed: 201, consumption: 14.8, rangeKm: 500, trunkL: 854, seats: 5, lengthMm: 4790, widthMm: 1982, heightMm: 1624, wheelbaseMm: 2890, ncap: 5, warrantyYears: 4, color: '#f2f2f2' },
  { id: '2008', brand: 'Peugeot', model: '2008', trim: '1.2 Hybrid GT e-DCS6', year: 2026, body: 'suv', price: 1_890_000, fuel: 'hibrit', transmission: 'otomatik', powerHp: 145, torqueNm: 230, accel: 8.8, topSpeed: 206, consumption: 5.1, trunkL: 434, seats: 5, lengthMm: 4304, widthMm: 1770, heightMm: 1530, wheelbaseMm: 2605, ncap: 4, warrantyYears: 2, color: '#6b8f71' },
  { id: 'duster', brand: 'Dacia', model: 'Duster', trim: '1.2 TCe Journey 4x4', year: 2026, body: 'suv', price: 1_480_000, fuel: 'benzin', transmission: 'manuel', powerHp: 130, torqueNm: 230, accel: 10.9, topSpeed: 180, consumption: 6.0, trunkL: 456, seats: 5, lengthMm: 4343, widthMm: 1813, heightMm: 1656, wheelbaseMm: 2657, ncap: 3, warrantyYears: 3, color: '#7a5c3e' },
  { id: 'jogger', brand: 'Dacia', model: 'Jogger', trim: '1.0 TCe Extreme 7 Koltuk', year: 2026, body: 'mpv', price: 1_390_000, fuel: 'benzin', transmission: 'manuel', powerHp: 110, torqueNm: 200, accel: 11.2, topSpeed: 183, consumption: 5.9, trunkL: 160, seats: 7, lengthMm: 4547, widthMm: 1784, heightMm: 1674, wheelbaseMm: 2897, ncap: 1, warrantyYears: 3, color: '#4b6a88' },
  { id: 'octavia', brand: 'Škoda', model: 'Octavia Combi', trim: '1.5 TSI e-TEC Prestige DSG', year: 2026, body: 'station', price: 2_190_000, fuel: 'hibrit', transmission: 'otomatik', powerHp: 150, torqueNm: 250, accel: 8.6, topSpeed: 226, consumption: 5.3, trunkL: 640, seats: 5, lengthMm: 4698, widthMm: 1829, heightMm: 1468, wheelbaseMm: 2686, ncap: 5, warrantyYears: 2, color: '#3e5c48' },
  { id: 'tucson', brand: 'Hyundai', model: 'Tucson', trim: '1.6 T-GDI Hybrid Elite', year: 2026, body: 'suv', price: 2_590_000, fuel: 'hibrit', transmission: 'otomatik', powerHp: 230, torqueNm: 350, accel: 8.0, topSpeed: 193, consumption: 5.6, trunkL: 616, seats: 5, lengthMm: 4510, widthMm: 1865, heightMm: 1650, wheelbaseMm: 2755, ncap: 5, warrantyYears: 5, color: '#1f2a36' },
  { id: 'sportage', brand: 'Kia', model: 'Sportage', trim: '1.6 T-GDI HEV Prestige', year: 2026, body: 'suv', price: 2_540_000, fuel: 'hibrit', transmission: 'otomatik', powerHp: 230, torqueNm: 350, accel: 8.0, topSpeed: 193, consumption: 5.7, trunkL: 587, seats: 5, lengthMm: 4515, widthMm: 1865, heightMm: 1645, wheelbaseMm: 2680, ncap: 5, warrantyYears: 7, color: '#8a8f94' },
  { id: 'chr', brand: 'Toyota', model: 'C-HR', trim: '1.8 Hybrid Passion X', year: 2026, body: 'suv', price: 2_120_000, fuel: 'hibrit', transmission: 'otomatik', powerHp: 140, torqueNm: 142, accel: 9.9, topSpeed: 170, consumption: 4.8, trunkL: 388, seats: 5, lengthMm: 4362, widthMm: 1832, heightMm: 1558, wheelbaseMm: 2640, ncap: 5, warrantyYears: 5, color: '#d0b48a' },
  { id: 'qashqai', brand: 'Nissan', model: 'Qashqai', trim: '1.5 e-Power Platinum', year: 2026, body: 'suv', price: 2_460_000, fuel: 'hibrit', transmission: 'otomatik', powerHp: 190, torqueNm: 330, accel: 7.9, topSpeed: 170, consumption: 5.3, trunkL: 504, seats: 5, lengthMm: 4425, widthMm: 1838, heightMm: 1625, wheelbaseMm: 2666, ncap: 5, warrantyYears: 3, color: '#7d1d2c' },
  { id: 'atto3', brand: 'BYD', model: 'Atto 3', trim: 'Design 60 kWh', year: 2026, body: 'suv', price: 1_950_000, fuel: 'elektrik', transmission: 'otomatik', powerHp: 204, torqueNm: 310, accel: 7.3, topSpeed: 160, consumption: 15.6, rangeKm: 420, trunkL: 440, seats: 5, lengthMm: 4455, widthMm: 1875, heightMm: 1615, wheelbaseMm: 2720, ncap: 5, warrantyYears: 6, color: '#4fa3a5' },
  { id: 'mg4', brand: 'MG', model: 'MG4', trim: 'Comfort 64 kWh', year: 2026, body: 'hatchback', price: 1_690_000, fuel: 'elektrik', transmission: 'otomatik', powerHp: 204, torqueNm: 250, accel: 7.9, topSpeed: 160, consumption: 16.0, rangeKm: 435, trunkL: 363, seats: 5, lengthMm: 4287, widthMm: 1836, heightMm: 1504, wheelbaseMm: 2705, ncap: 5, warrantyYears: 7, color: '#e8a33d' },
  { id: 'tiggo7', brand: 'Chery', model: 'Tiggo 7 Pro', trim: '1.6 TGDI Prestige', year: 2026, body: 'suv', price: 1_640_000, fuel: 'benzin', transmission: 'otomatik', powerHp: 183, torqueNm: 275, accel: 9.2, topSpeed: 195, consumption: 7.4, trunkL: 475, seats: 5, lengthMm: 4500, widthMm: 1842, heightMm: 1746, wheelbaseMm: 2670, ncap: 5, warrantyYears: 5, color: '#cfd4d9' },
  { id: 'puma', brand: 'Ford', model: 'Puma', trim: '1.0 EcoBoost mHEV ST-Line DCT', year: 2026, body: 'suv', price: 1_830_000, fuel: 'hibrit', transmission: 'otomatik', powerHp: 155, torqueNm: 190, accel: 9.0, topSpeed: 205, consumption: 5.6, trunkL: 456, seats: 5, lengthMm: 4207, widthMm: 1805, heightMm: 1537, wheelbaseMm: 2588, ncap: 5, warrantyYears: 2, color: '#0f4c81' },
  { id: 'corsa', brand: 'Opel', model: 'Corsa', trim: '1.2 Turbo GS AT8', year: 2026, body: 'hatchback', price: 1_350_000, fuel: 'benzin', transmission: 'otomatik', powerHp: 100, torqueNm: 205, accel: 9.9, topSpeed: 194, consumption: 5.4, trunkL: 309, seats: 5, lengthMm: 4061, widthMm: 1765, heightMm: 1435, wheelbaseMm: 2538, ncap: 4, warrantyYears: 2, color: '#f0c419' },
  { id: 'passat', brand: 'Volkswagen', model: 'Passat Variant', trim: '1.5 eTSI Business DSG', year: 2026, body: 'station', price: 3_150_000, fuel: 'hibrit', transmission: 'otomatik', powerHp: 150, torqueNm: 250, accel: 9.2, topSpeed: 220, consumption: 5.6, trunkL: 690, seats: 5, lengthMm: 4917, widthMm: 1849, heightMm: 1506, wheelbaseMm: 2841, ncap: 5, warrantyYears: 2, color: '#28323c' },
  { id: 'bmw3', brand: 'BMW', model: '320i Sedan', trim: 'M Sport', year: 2026, body: 'sedan', price: 4_350_000, fuel: 'benzin', transmission: 'otomatik', powerHp: 184, torqueNm: 300, accel: 7.4, topSpeed: 235, consumption: 6.3, trunkL: 480, seats: 5, lengthMm: 4713, widthMm: 1827, heightMm: 1440, wheelbaseMm: 2851, ncap: 5, warrantyYears: 2, color: '#1b3a6b' },
  { id: 'c200', brand: 'Mercedes-Benz', model: 'C 200 Sedan', trim: 'AMG', year: 2026, body: 'sedan', price: 4_690_000, fuel: 'hibrit', transmission: 'otomatik', powerHp: 204, torqueNm: 300, accel: 7.3, topSpeed: 246, consumption: 6.4, trunkL: 455, seats: 5, lengthMm: 4751, widthMm: 1820, heightMm: 1438, wheelbaseMm: 2865, ncap: 5, warrantyYears: 2, color: '#0b0b0d' },
  { id: 'megane', brand: 'Renault', model: 'Megane Sedan', trim: '1.3 TCe Touch EDC', year: 2026, body: 'sedan', price: 1_640_000, fuel: 'benzin', transmission: 'otomatik', powerHp: 140, torqueNm: 240, accel: 9.8, topSpeed: 205, consumption: 6.1, trunkL: 503, seats: 5, lengthMm: 4632, widthMm: 1814, heightMm: 1443, wheelbaseMm: 2711, ncap: 4, warrantyYears: 3, color: '#5b6770' },
  { id: 'rifter', brand: 'Peugeot', model: 'Rifter', trim: '1.5 BlueHDi GT EAT8 7 Koltuk', year: 2026, body: 'mpv', price: 1_920_000, fuel: 'dizel', transmission: 'otomatik', powerHp: 130, torqueNm: 300, accel: 11.2, topSpeed: 183, consumption: 5.4, trunkL: 322, seats: 7, lengthMm: 4753, widthMm: 1848, heightMm: 1880, wheelbaseMm: 2975, ncap: 4, warrantyYears: 2, color: '#9ea7ae' },
];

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
};

/** Aracın resmi sayfası: modele özel adres, yoksa markanın resmi sitesi. */
export function officialLink(car: Car): { href: string; label: string; modelSpecific: boolean } | null {
  if (car.url) return { href: car.url, label: `${car.model} resmi sayfası`, modelSpecific: true };
  const site = BRAND_SITES[car.brand];
  return site ? { href: site, label: `${car.brand} resmi sitesi`, modelSpecific: false } : null;
}

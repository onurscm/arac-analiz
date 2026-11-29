import { BODY_LABEL, FUEL_LABEL, type Car } from '../data/cars';
import { costPer100km } from './engine';
import { formatNum, formatTL } from './format';

export interface SpecRow {
  group: string;
  label: string;
  /** Sayısal değer — çubuk grafik ve kazanan için. Metin satırlarında yok. */
  value?: (c: Car) => number | undefined;
  display: (c: Car) => string;
  better?: 'high' | 'low';
  /** Aynı birimde değilse (ör. L vs kWh) kazanan belirlenmez */
  comparable?: (cars: Car[]) => boolean;
  hint?: string;
}

const sameEnergyUnit = (cars: Car[]) => new Set(cars.map((c) => c.fuel === 'elektrik')).size === 1;

export const SPEC_ROWS: SpecRow[] = [
  { group: 'Fiyat & Maliyet', label: 'Liste fiyatı', value: (c) => c.price, display: (c) => formatTL(c.price), better: 'low' },
  { group: 'Fiyat & Maliyet', label: 'Beygir başına fiyat', value: (c) => c.price / c.powerHp, display: (c) => formatTL(c.price / c.powerHp), better: 'low', hint: 'Fiyat / motor gücü' },
  { group: 'Fiyat & Maliyet', label: '100 km enerji maliyeti', value: costPer100km, display: (c) => formatTL(costPer100km(c)), better: 'low', hint: 'Yakıt veya ev şarjı' },

  { group: 'Performans', label: 'Motor gücü', value: (c) => c.powerHp, display: (c) => `${c.powerHp} hp`, better: 'high' },
  { group: 'Performans', label: 'Tork', value: (c) => c.torqueNm, display: (c) => `${c.torqueNm} Nm`, better: 'high' },
  { group: 'Performans', label: '0–100 km/s', value: (c) => c.accel, display: (c) => `${formatNum(c.accel)} sn`, better: 'low' },
  { group: 'Performans', label: 'Azami hız', value: (c) => c.topSpeed, display: (c) => `${c.topSpeed} km/s`, better: 'high' },

  { group: 'Motor & Verimlilik', label: 'Yakıt', display: (c) => FUEL_LABEL[c.fuel] },
  { group: 'Motor & Verimlilik', label: 'Şanzıman', display: (c) => (c.transmission === 'otomatik' ? 'Otomatik' : 'Manuel') },
  {
    group: 'Motor & Verimlilik',
    label: 'Ortalama tüketim',
    value: (c) => c.consumption,
    display: (c) => `${formatNum(c.consumption)} ${c.fuel === 'elektrik' ? 'kWh' : 'L'}/100 km`,
    better: 'low',
    comparable: sameEnergyUnit,
  },
  { group: 'Motor & Verimlilik', label: 'Elektrikli menzil', value: (c) => c.rangeKm, display: (c) => (c.rangeKm ? `${c.rangeKm} km` : '—'), better: 'high' },

  { group: 'Boyutlar & İç Hacim', label: 'Kasa tipi', display: (c) => BODY_LABEL[c.body] },
  { group: 'Boyutlar & İç Hacim', label: 'Bagaj hacmi', value: (c) => c.trunkL, display: (c) => `${c.trunkL} L`, better: 'high' },
  { group: 'Boyutlar & İç Hacim', label: 'Koltuk sayısı', value: (c) => c.seats, display: (c) => `${c.seats}`, better: 'high' },
  { group: 'Boyutlar & İç Hacim', label: 'Uzunluk', value: (c) => c.lengthMm, display: (c) => `${c.lengthMm.toLocaleString('tr-TR')} mm` },
  { group: 'Boyutlar & İç Hacim', label: 'Genişlik', value: (c) => c.widthMm, display: (c) => `${c.widthMm.toLocaleString('tr-TR')} mm` },
  { group: 'Boyutlar & İç Hacim', label: 'Yükseklik', value: (c) => c.heightMm, display: (c) => `${c.heightMm.toLocaleString('tr-TR')} mm` },
  { group: 'Boyutlar & İç Hacim', label: 'Aks mesafesi', value: (c) => c.wheelbaseMm, display: (c) => `${c.wheelbaseMm.toLocaleString('tr-TR')} mm`, better: 'high', hint: 'Uzun aks = geniş iç mekân' },

  { group: 'Güvenlik & Garanti', label: 'Euro NCAP', value: (c) => c.ncap, display: (c) => (c.ncap ? `${'★'.repeat(c.ncap)}${'☆'.repeat(5 - c.ncap)}` : 'Test yok'), better: 'high' },
  { group: 'Güvenlik & Garanti', label: 'Garanti', value: (c) => c.warrantyYears, display: (c) => `${c.warrantyYears} yıl`, better: 'high' },
];

export const SPEC_GROUPS = [...new Set(SPEC_ROWS.map((r) => r.group))];

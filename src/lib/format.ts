const tl = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 });
const num = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });
const compact = new Intl.NumberFormat('tr-TR', { notation: 'compact', maximumFractionDigits: 2 });

export const formatTL = (v: number) => tl.format(v);
export const formatNum = (v: number) => num.format(v);
export const formatCompactTL = (v: number) => `${compact.format(v)} ₺`;

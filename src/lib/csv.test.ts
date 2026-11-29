import { describe, expect, it } from 'vitest';
import { parseCsv } from './csv';

describe('parseCsv', () => {
  it('okur: tırnaklı alan, içerdeki virgül ve "" kaçışı', () => {
    expect(parseCsv('a,b\n"x, y","say ""merhaba"""\n')).toEqual([{ a: 'x, y', b: 'say "merhaba"' }]);
  });
  it('Türkçe Excel çıktısındaki noktalı virgülü, BOM ve CRLF satır sonunu tanır', () => {
    expect(parseCsv('﻿id;fiyat\r\nclio;1420000\r\n')).toEqual([{ id: 'clio', fiyat: '1420000' }]);
  });
  it('boş satırları atlar, eksik hücreyi boş bırakır', () => {
    expect(parseCsv('a,b\n\n1\n')).toEqual([{ a: '1', b: '' }]);
  });
});

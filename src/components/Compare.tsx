import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { createPortal } from 'react-dom';
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { BODY_LABEL, CARS, carById, FUEL_LABEL, type BodyType, type Car } from '../data/cars';
import { bestIndexes } from '../lib/engine';
import { formatTL } from '../lib/format';
import { href, navigate } from '../lib/router';
import { SPEC_GROUPS, SPEC_ROWS } from '../lib/specs';
import { Icon, Lineup3D, OfficialLink } from './shared';

const MAX = 3;

export function Compare({ ids }: { ids: string[] }) {
  const cars = useMemo(() => ids.map(carById).filter(Boolean) as Car[], [ids]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [diffOnly, setDiffOnly] = useState(false);

  const setIds = (next: string[]) => navigate({ name: 'compare', ids: next }, { replace: true });

  const rows = useMemo(() => {
    return SPEC_ROWS.map((row) => {
      const values = cars.map((c) => row.value?.(c));
      const numeric = values.filter((v): v is number => typeof v === 'number');
      const canRank = row.better && numeric.length === cars.length && (row.comparable?.(cars) ?? true);
      const winners = canRank ? bestIndexes(numeric, row.better!) : [];
      const max = numeric.length ? Math.max(...numeric) : 0;
      const displays = cars.map((c) => row.display(c));
      const allSame = new Set(displays).size <= 1;
      return { row, values, winners, max, displays, allSame };
    });
  }, [cars]);

  const wins = cars.map((_, i) => rows.filter((r) => r.winners.includes(i)).length);
  const leader = wins.length > 1 ? wins.indexOf(Math.max(...wins)) : -1;

  return (
    <div className="compare">
      <div className="compare-head">
        <div>
          <p className="eyebrow">Karşılaştır</p>
          <h1 className="title">{cars.length ? 'Yan yana, rakamlarla.' : 'Karşılaştırmak istediğiniz modelleri seçin.'}</h1>
        </div>
        {cars.length > 1 && (
          <label className="switch-row switch-row--inline">
            <span>Yalnızca farkları göster</span>
            <input type="checkbox" role="switch" className="switch" checked={diffOnly} onChange={(e) => setDiffOnly(e.target.checked)} />
          </label>
        )}
      </div>

      {cars.length > 0 && (
        <div style={{ '--count': cars.length } as CSSProperties}>
          <Lineup3D cars={cars} className="stage--lineup" />
        </div>
      )}

      <div className="slots" style={{ '--cols': MAX } as CSSProperties}>
        <AnimatePresence mode="popLayout" initial={false}>
          {cars.map((c, i) => (
            <motion.div
              layout
              key={c.id}
              className="slot slot--filled"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
            >
              <span className="swatch swatch--lg" style={{ background: c.color }} aria-hidden="true" />
              <div className="slot-text">
                <span className="slot-brand">{c.brand}</span>
                <strong>{c.model}</strong>
                <span className="slot-meta tabular">{formatTL(c.price)}</span>
                <OfficialLink car={c} variant="inline" />
              </div>
              {leader === i && <span className="badge">En çok kazanan · {wins[i]}</span>}
              <button type="button" className="icon-btn slot-remove" aria-label={`${c.brand} ${c.model} aracını çıkar`} onClick={() => setIds(ids.filter((x) => x !== c.id))}>
                <Icon name="close" size={16} />
              </button>
            </motion.div>
          ))}
          {cars.length < MAX && (
            <motion.button layout key="add" type="button" className="slot slot--empty" onClick={() => setPickerOpen(true)}>
              <span className="slot-plus">
                <Icon name="plus" size={20} />
              </span>
              <span>Araç Ekle</span>
              <small>{MAX - cars.length} yer boş</small>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {cars.length === 0 && (
        <div className="empty">
          <p>Henüz araç seçmediniz. Yukarıdan ekleyin ya da ihtiyaçlarınıza göre öneri alın.</p>
          <a className="btn btn-secondary" href={href({ name: 'wizard' })}>
            Bana Öner
          </a>
        </div>
      )}

      {cars.length > 0 && (
        <div className="table-wrap">
          <table className="spec-table" style={{ '--n': cars.length } as CSSProperties}>
            <caption className="sr-only">Seçilen araçların teknik özellik karşılaştırması</caption>
            <thead>
              <tr>
                <th scope="col">Özellik</th>
                {cars.map((c) => (
                  <th key={c.id} scope="col">
                    {c.brand} {c.model}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SPEC_GROUPS.map((group) => {
                const groupRows = rows.filter((r) => r.row.group === group && (!diffOnly || !r.allSame));
                if (!groupRows.length) return null;
                return (
                  <Fragment key={group}>
                    <tr className="group-row">
                      <th colSpan={cars.length + 1} scope="colgroup">
                        {group}
                      </th>
                    </tr>
                    {groupRows.map(({ row, values, winners, max, displays, allSame }) => (
                      <tr key={row.label}>
                        <th scope="row">
                          {row.label}
                          {row.hint && <small>{row.hint}</small>}
                        </th>
                        {cars.map((c, i) => {
                          const v = values[i];
                          const win = winners.includes(i);
                          return (
                            <td key={c.id} data-win={win || undefined}>
                              <span className="cell-value tabular">
                                {displays[i]}
                                {win && <span className="win-dot" aria-label="Bu satırda en iyi" role="img" />}
                              </span>
                              {typeof v === 'number' && row.better && max > 0 && cars.length > 1 && !allSame && (
                                <span className="bar" aria-hidden="true">
                                  <motion.span
                                    className="bar-fill"
                                    initial={{ scaleX: 0 }}
                                    animate={{ scaleX: v / max }}
                                    transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
                                  />
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </Fragment>
                );
              })}
              <tr className="group-row">
                <th colSpan={cars.length + 1} scope="colgroup">
                  Satın Alma &amp; Detaylı İnceleme
                </th>
              </tr>
              <tr>
                <th scope="row">
                  Resmi satış sitesi
                  <small>Güncel fiyat, donanım ve test sürüşü</small>
                </th>
                {cars.map((c) => (
                  <td key={c.id}>
                    <OfficialLink car={c} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {pickerOpen && (
          <Picker
            selected={ids}
            onClose={() => setPickerOpen(false)}
            onPick={(id) => {
              const next = [...ids, id].slice(0, MAX);
              setIds(next);
              if (next.length >= MAX) setPickerOpen(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function Picker({ selected, onPick, onClose }: { selected: string[]; onPick: (id: string) => void; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [body, setBody] = useState<BodyType | 'all'>('all');
  const reduced = useReducedMotion();
  const sheetRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches;

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus();
    else sheetRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && sheetRef.current) {
        const f = sheetRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus();
    };
  }, [onClose]);

  const list = CARS.filter((c) => {
    const text = `${c.brand} ${c.model} ${c.trim}`.toLocaleLowerCase('tr-TR');
    return (body === 'all' || c.body === body) && text.includes(q.trim().toLocaleLowerCase('tr-TR'));
  });

  // Marka → model gruplaması (Türkçe alfabetik)
  const byBrand = new Map<string, Car[]>();
  for (const c of list) byBrand.set(c.brand, [...(byBrand.get(c.brand) ?? []), c]);
  const groups = [...byBrand].sort(([a], [b]) => a.localeCompare(b, 'tr'));

  // Mobilde: aşağı doğru sürükle-kapat; giriş ve çıkış aynı yoldan (alttan)
  const hidden = reduced ? { opacity: 0 } : isMobile ? { y: '100%' } : { opacity: 0, scale: 0.96, y: 8 };

  // Sayfa geçişindeki transform/filter `fixed` konumu bozmasın diye body'ye taşınır
  return createPortal(
    <div className="sheet-root">
      <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
      <motion.div
        ref={sheetRef}
        tabIndex={-1}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="picker-title"
        initial={hidden}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={hidden}
        transition={{ type: 'spring', bounce: 0, duration: isMobile ? 0.45 : 0.3 }}
        drag={isMobile && !reduced ? 'y' : false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.05, bottom: 0.9 }}
        dragSnapToOrigin
        onDragEnd={(_, info) => {
          // Hızlı bir fiske, mesafe kısa olsa da kapatmaya yeter
          if (info.offset.y > 120 || info.velocity.y > 500) onClose();
        }}
      >
        <div className="sheet-grabber" aria-hidden="true" />
        <div className="sheet-head">
          <h2 id="picker-title">Araç Ekle</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Kapat">
            <Icon name="close" size={18} />
          </button>
        </div>
        <label className="search">
          <Icon name="search" size={18} />
          <span className="sr-only">Marka veya model ara</span>
          <input
            ref={inputRef}
            type="search"
            name="q"
            autoComplete="off"
            spellCheck={false}
            placeholder="Marka veya model ara, örn. Togg…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <div className="chips chips--scroll" role="group" aria-label="Kasa tipine göre filtrele">
          <button type="button" className="chip chip--sm" aria-pressed={body === 'all'} onClick={() => setBody('all')}>
            Tümü
          </button>
          {(Object.keys(BODY_LABEL) as BodyType[]).map((b) => (
            <button key={b} type="button" className="chip chip--sm" aria-pressed={body === b} onClick={() => setBody(b)}>
              {BODY_LABEL[b]}
            </button>
          ))}
        </div>
        <div className="pick-list" onPointerDown={(e) => e.stopPropagation()}>
          {groups.map(([brand, models]) => (
            <section key={brand} className="pick-group" aria-label={brand}>
              <h3 className="pick-brand">
                {brand}
                <span>{models.length} model</span>
              </h3>
              <ul>
                {models.map((c) => {
                  const isSel = selected.includes(c.id);
                  return (
                    <li key={c.id}>
                      <button type="button" className="pick-row" disabled={isSel} onClick={() => onPick(c.id)} aria-label={`${c.brand} ${c.model} ekle`}>
                        <span className="swatch" style={{ background: c.color }} aria-hidden="true" />
                        <span className="pick-name">
                          {c.model}
                          <small>
                            {c.trim} · {FUEL_LABEL[c.fuel]}
                          </small>
                        </span>
                        <span className="pick-price tabular">{isSel ? 'Eklendi' : formatTL(c.price)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {!groups.length && <p className="pick-empty">“{q}” için sonuç yok. Farklı bir marka deneyin.</p>}
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}

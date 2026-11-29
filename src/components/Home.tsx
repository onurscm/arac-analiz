import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { BODY_LABEL, CARS, carById, type Car } from '../data/cars';
import { formatTL } from '../lib/format';
import { href } from '../lib/router';
import { SPEC_ROWS } from '../lib/specs';
import { Icon, Showroom3D, TiltCard } from './shared';

const SHOWCASE = ['clio', 'corolla', 't10x', 'octavia', 'rifter'].map((id) => carById(id)!) as Car[];

const PRESETS: { title: string; ids: string[] }[] = [
  { title: 'Kompakt sedan üçlüsü', ids: ['corolla', 'civic', 'megane'] },
  { title: 'Elektrikli SUV', ids: ['t10x', 'model-y', 'atto3'] },
  { title: 'Hibrit C-SUV', ids: ['tucson', 'sportage', 'qashqai'] },
  { title: 'Şehir hatchback', ids: ['clio', 'i20', 'corsa'] },
  { title: 'Premium sedan', ids: ['bmw3', 'c200', 'a3'] },
  { title: '7 koltuklu aile', ids: ['p5008', 'kodiaq', 'sorento'] },
];

export function Home() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(!reduced);
  const car = SHOWCASE[index];

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % SHOWCASE.length), 3800);
    return () => window.clearInterval(t);
  }, [playing]);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Araç Analiz</p>
          <h1 className="display">
            Doğru araç,
            <br />
            <span className="display-muted">tahmin değil hesap.</span>
          </h1>
          <p className="lede">
            İhtiyaçlarınızı birkaç soruda anlatın, size en uygun modelleri gerekçeleriyle önerelim. Ya da seçtiğiniz modelleri fiyatından bagajına kadar yan yana koyun.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href={href({ name: 'wizard' })}>
              Bana Araç Öner <Icon name="arrow" size={18} />
            </a>
            <a className="btn btn-secondary" href={href({ name: 'compare', ids: [] })}>
              Modelleri Karşılaştır
            </a>
          </div>
          <dl className="stats">
            <div>
              <dt>Model</dt>
              <dd>{CARS.length}</dd>
            </div>
            <div>
              <dt>Özellik</dt>
              <dd>{SPEC_ROWS.length}</dd>
            </div>
            <div>
              <dt>Kasa tipi</dt>
              <dd>{Object.keys(BODY_LABEL).length}</dd>
            </div>
          </dl>
        </div>

        <div className="hero-stage">
          <Showroom3D shape={car} className="stage--hero" />
          <div className="hero-caption">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={car.id}
                className="hero-caption-text"
                initial={{ opacity: 0, y: 6, filter: 'blur(3px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -6, filter: 'blur(3px)' }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                aria-live="polite"
              >
                <strong>
                  {car.brand} {car.model}
                </strong>
                <span>
                  {BODY_LABEL[car.body]} · {formatTL(car.price)}
                </span>
              </motion.div>
            </AnimatePresence>
            <div className="body-switch" role="group" aria-label="Model önizlemesi">
              {SHOWCASE.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  className="chip chip--sm"
                  aria-pressed={i === index}
                  onClick={() => {
                    setIndex(i);
                    setPlaying(false);
                  }}
                >
                  {c.model.replace(/ (Sedan|Combi|Variant)$/, '')}
                </button>
              ))}
              <button type="button" className="icon-btn" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Otomatik geçişi durdur' : 'Otomatik geçişi başlat'}>
                <Icon name={playing ? 'pause' : 'play'} size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="paths-title">
        <h2 id="paths-title" className="section-title">
          İki yol, tek hedef.
        </h2>
        <div className="paths">
          <TiltCard href={href({ name: 'wizard' })} className="path-card path-card--accent">
            <span className="path-icon">
              <Icon name="spark" size={22} />
            </span>
            <h3>Bana Öner</h3>
            <p>Bütçe, kullanım şekli, aile büyüklüğü ve önceliklerinizi seçin. Her öneri neden size uyduğunu söyler.</p>
            <span className="path-cta">
              6 soru · 1 dakika <Icon name="arrow" size={16} />
            </span>
          </TiltCard>
          <TiltCard href={href({ name: 'compare', ids: [] })} className="path-card">
            <span className="path-icon">
              <Icon name="scale" size={22} />
            </span>
            <h3>Karşılaştır</h3>
            <p>Üç modele kadar seçin; fiyat, performans, tüketim, boyut ve güvenlik verilerinde kazananı anında görün.</p>
            <span className="path-cta">
              3D yan yana görünüm <Icon name="arrow" size={16} />
            </span>
          </TiltCard>
        </div>
      </section>

      <section className="section" aria-labelledby="presets-title">
        <h2 id="presets-title" className="section-title">
          Hazır karşılaştırmalar
        </h2>
        <ul className="presets">
          {PRESETS.map((p) => (
            <li key={p.title}>
              <a className="preset" href={href({ name: 'compare', ids: p.ids })}>
                <span className="preset-title">{p.title}</span>
                <span className="preset-cars">{p.ids.map((id) => carById(id)!.model).join(' · ')}</span>
                <Icon name="arrow" size={16} />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

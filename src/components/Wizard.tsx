import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { BODY_LABEL, FUEL_LABEL, type BodyType, type Fuel } from '../data/cars';
import { matchingCount, PRIORITY_LABEL, recommend, type Answers, type People, type Priority, type Usage } from '../lib/engine';
import { formatCompactTL, formatTL } from '../lib/format';
import { href, navigate } from '../lib/router';
import { Icon, OfficialLink, Showroom3D } from './shared';

const BUDGET_MIN = 500_000;
const BUDGET_MAX = 7_500_000;
const BUDGET_STEP = 50_000;

const DEFAULT_ANSWERS: Answers = {
  budget: [1_000_000, 2_500_000],
  usage: 'karma',
  people: 'aile',
  fuels: [],
  bodies: [],
  priorities: [],
  homeCharging: true,
};

const USAGE: { id: Usage; title: string; desc: string }[] = [
  { id: 'sehir', title: 'Çoğunlukla şehir içi', desc: 'Trafik, park, kısa mesafe' },
  { id: 'uzunyol', title: 'Sık sık uzun yol', desc: 'Otoyol, şehirler arası' },
  { id: 'karma', title: 'Karma kullanım', desc: 'Hafta içi şehir, hafta sonu yol' },
  { id: 'arazi', title: 'Bozuk yol / hafif arazi', desc: 'Köy yolu, kar, stabilize' },
];

const PEOPLE: { id: People; title: string; desc: string }[] = [
  { id: 'tek', title: '1–2 kişi', desc: 'Çoğunlukla tek veya çift' },
  { id: 'aile', title: '3–5 kişi', desc: 'Çocuklu aile, bagaj önemli' },
  { id: 'kalabalik', title: '6 kişi ve üzeri', desc: '7 koltuk gerekli' },
];

const PRIORITIES: Priority[] = ['fiyat', 'ekonomi', 'guvenlik', 'performans', 'bagaj'];

const STEPS = ['Bütçe', 'Kullanım', 'Yolcu', 'Kasa', 'Yakıt', 'Öncelik'] as const;

function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

export function Wizard() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [a, setA] = useState<Answers>(DEFAULT_ANSWERS);
  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((prev) => ({ ...prev, [k]: v }));

  // Kaydırıcı en üstteyse üst sınır yok sayılır ("7,5 M ₺+")
  const effective = useMemo<Answers>(() => (a.budget[1] >= BUDGET_MAX ? { ...a, budget: [a.budget[0], Number.POSITIVE_INFINITY] } : a), [a]);
  const results = useMemo(() => recommend(effective), [effective]);
  const count = useMemo(() => matchingCount(effective), [effective]);
  const lead = results[0]?.car;
  const done = step >= STEPS.length;

  const go = (to: number) => {
    setDir(to > step ? 1 : -1);
    setStep(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (done) return <Results answers={a} results={results} onEdit={() => go(STEPS.length - 1)} onRestart={() => { setA(DEFAULT_ANSWERS); go(0); }} />;

  return (
    <div className="wizard">
      <div className="wizard-main">
        <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} aria-label={`Adım ${step + 1} / ${STEPS.length}`}>
          {STEPS.map((s, i) => (
            <button key={s} type="button" className="progress-seg" data-state={i < step ? 'done' : i === step ? 'current' : 'todo'} onClick={() => i < step && go(i)} disabled={i >= step} aria-label={`${s} adımına dön`}>
              <span />
            </button>
          ))}
        </div>
        <p className="step-count">
          Adım {step + 1} / {STEPS.length}
        </p>

        <div className="step-viewport">
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.form
              key={step}
              custom={dir}
              variants={{
                enter: (d: number) => ({ opacity: 0, x: 28 * d, filter: 'blur(4px)' }),
                center: { opacity: 1, x: 0, filter: 'blur(0px)' },
                exit: (d: number) => ({ opacity: 0, x: -28 * d, filter: 'blur(4px)', transition: { duration: 0.18 } }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              className="step"
              onSubmit={(e) => {
                e.preventDefault();
                go(step + 1);
              }}
            >
              {step === 0 && (
                <Step title="Bütçeniz ne kadar?" sub="Anahtar teslim fiyat aralığı. Üst sınırı %10'a kadar aşan araçları da uyarıyla gösteririz.">
                  <BudgetPicker value={a.budget} onChange={(v) => set('budget', v)} />
                </Step>
              )}
              {step === 1 && (
                <Step title="Aracı en çok nerede kullanacaksınız?">
                  <Options>
                    {USAGE.map((u) => (
                      <Option key={u.id} selected={a.usage === u.id} onClick={() => set('usage', u.id)} title={u.title} desc={u.desc} />
                    ))}
                  </Options>
                </Step>
              )}
              {step === 2 && (
                <Step title="Genellikle kaç kişi seyahat ediyorsunuz?">
                  <Options>
                    {PEOPLE.map((p) => (
                      <Option key={p.id} selected={a.people === p.id} onClick={() => set('people', p.id)} title={p.title} desc={p.desc} />
                    ))}
                  </Options>
                </Step>
              )}
              {step === 3 && (
                <Step title="Aklınızda bir kasa tipi var mı?" sub="Birden fazla seçebilirsiniz.">
                  <Options>
                    <Option selected={a.bodies.length === 0} onClick={() => set('bodies', [])} title="Fark etmez" desc="Hepsini değerlendir" />
                    {(Object.keys(BODY_LABEL) as BodyType[]).map((b) => (
                      <Option key={b} multi selected={a.bodies.includes(b)} onClick={() => set('bodies', toggle(a.bodies, b))} title={BODY_LABEL[b]} />
                    ))}
                  </Options>
                </Step>
              )}
              {step === 4 && (
                <Step title="Hangi yakıt türlerine açıksınız?" sub="Birden fazla seçebilirsiniz.">
                  <Options>
                    <Option selected={a.fuels.length === 0} onClick={() => set('fuels', [])} title="Fark etmez" desc="Hepsini değerlendir" />
                    {(Object.keys(FUEL_LABEL) as Fuel[]).map((f) => (
                      <Option key={f} multi selected={a.fuels.includes(f)} onClick={() => set('fuels', toggle(a.fuels, f))} title={FUEL_LABEL[f]} />
                    ))}
                  </Options>
                  {(a.fuels.length === 0 || a.fuels.includes('elektrik')) && (
                    <label className="switch-row">
                      <span>
                        <strong>Evde veya işte şarj imkânım var</strong>
                        <small>Elektrikli araçlarda günlük kullanımı belirler</small>
                      </span>
                      <input type="checkbox" role="switch" className="switch" checked={a.homeCharging} onChange={(e) => set('homeCharging', e.target.checked)} />
                    </label>
                  )}
                </Step>
              )}
              {step === 5 && (
                <Step title="Sizin için en önemli olanlar?" sub="Önem sırasına göre en fazla 3 tane seçin.">
                  <Options>
                    {PRIORITIES.map((p) => {
                      const order = a.priorities.indexOf(p);
                      const full = a.priorities.length >= 3 && order === -1;
                      return (
                        <Option
                          key={p}
                          multi
                          selected={order !== -1}
                          badge={order !== -1 ? order + 1 : undefined}
                          disabled={full}
                          onClick={() => set('priorities', toggle(a.priorities, p))}
                          title={PRIORITY_LABEL[p]}
                        />
                      );
                    })}
                  </Options>
                </Step>
              )}

              <div className="step-actions">
                {step > 0 ? (
                  <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)}>
                    <Icon name="back" size={18} /> Geri
                  </button>
                ) : (
                  <span />
                )}
                <button type="submit" className="btn btn-primary">
                  {step === STEPS.length - 1 ? 'Önerileri Göster' : 'Devam'} <Icon name="arrow" size={18} />
                </button>
              </div>
            </motion.form>
          </AnimatePresence>
        </div>
      </div>

      <aside className="wizard-aside" aria-label="Canlı önizleme">
        <div className="live-card">
          <Showroom3D shape={lead ?? { brand: 'Uygun araç', model: 'Yok', color: '#8e8e93' }} className="stage--aside" />
          <div className="live-meta" aria-live="polite">
            <p className="live-count">
              <motion.span key={count} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="tabular">
                {count}
              </motion.span>{' '}
              araç kriterlerinize uyuyor
            </p>
            {lead ? (
              <p className="live-lead">
                Şu an önde: <strong>{lead.brand} {lead.model}</strong>
              </p>
            ) : (
              <p className="live-lead">Uygun araç yok — bütçeyi veya filtreleri gevşetin.</p>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

function Step({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <fieldset className="step-field">
      <legend className="step-title">{title}</legend>
      {sub && <p className="step-sub">{sub}</p>}
      {children}
    </fieldset>
  );
}

function Options({ children }: { children: ReactNode }) {
  return <div className="options">{children}</div>;
}

function Option({ selected, onClick, title, desc, multi, badge, disabled }: { selected: boolean; onClick: () => void; title: string; desc?: string; multi?: boolean; badge?: number; disabled?: boolean }) {
  return (
    <button type="button" className="option" aria-pressed={selected} onClick={onClick} disabled={disabled} data-multi={multi || undefined}>
      <span className="option-text">
        <span className="option-title">{title}</span>
        {desc && <span className="option-desc">{desc}</span>}
      </span>
      <span className="option-check" aria-hidden="true">
        {badge ?? <Icon name="check" size={14} />}
      </span>
    </button>
  );
}

function BudgetPicker({ value, onChange }: { value: [number, number]; onChange: (v: [number, number]) => void }) {
  const [lo, hi] = value;
  const pct = (v: number) => ((v - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN)) * 100;
  const presets: { label: string; v: [number, number] }[] = [
    { label: '1,5 M ₺ altı', v: [BUDGET_MIN, 1_500_000] },
    { label: '1,5–2,5 M ₺', v: [1_500_000, 2_500_000] },
    { label: '2,5–3,5 M ₺', v: [2_500_000, 3_500_000] },
    { label: '3,5–5 M ₺', v: [3_500_000, 5_000_000] },
    { label: '5 M ₺ üstü', v: [5_000_000, BUDGET_MAX] },
  ];
  return (
    <div className="budget">
      <output className="budget-value tabular" htmlFor="budget-lo budget-hi">
        {formatTL(lo)} <span className="budget-dash">–</span> {formatTL(hi)}
        {hi >= BUDGET_MAX && '+'}
      </output>
      <div className="range" style={{ '--lo': `${pct(lo)}%`, '--hi': `${pct(hi)}%` } as CSSProperties}>
        <div className="range-track" aria-hidden="true">
          <div className="range-fill" />
        </div>
        <input
          id="budget-lo"
          type="range"
          min={BUDGET_MIN}
          max={BUDGET_MAX}
          step={BUDGET_STEP}
          value={lo}
          aria-label="Alt bütçe"
          aria-valuetext={formatTL(lo)}
          onChange={(e) => onChange([Math.min(Number(e.target.value), hi - BUDGET_STEP * 4), hi])}
        />
        <input
          id="budget-hi"
          type="range"
          min={BUDGET_MIN}
          max={BUDGET_MAX}
          step={BUDGET_STEP}
          value={hi}
          aria-label="Üst bütçe"
          aria-valuetext={formatTL(hi)}
          onChange={(e) => onChange([lo, Math.max(Number(e.target.value), lo + BUDGET_STEP * 4)])}
        />
      </div>
      <div className="range-scale" aria-hidden="true">
        <span>{formatCompactTL(BUDGET_MIN)}</span>
        <span>{formatCompactTL(BUDGET_MAX)}+</span>
      </div>
      <div className="chips">
        {presets.map((p) => (
          <button key={p.label} type="button" className="chip" aria-pressed={p.v[0] === lo && p.v[1] === hi} onClick={() => onChange(p.v)}>
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" role="img" aria-label={`Uyum puanı yüzde ${score}`}>
      <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r={r} className="ring-bg" />
        <motion.circle
          cx="32"
          cy="32"
          r={r}
          className="ring-fg"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - score / 100) }}
          transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1], delay: 0.15 }}
        />
      </svg>
      <span className="ring-label tabular">%{score}</span>
    </div>
  );
}

function Results({ answers, results, onEdit, onRestart }: { answers: Answers; results: ReturnType<typeof recommend>; onEdit: () => void; onRestart: () => void }) {
  const top = results.slice(0, 3);
  const rest = results.slice(3, 9);

  if (!top.length) {
    return (
      <section className="results results--empty">
        <h1 className="title">Bu kriterlere uyan araç bulamadık.</h1>
        <p className="lede">Üst bütçeyi biraz artırmayı ya da kasa ve yakıt tercihlerini “Fark etmez” yapmayı deneyin.</p>
        <div className="hero-actions">
          <button type="button" className="btn btn-primary" onClick={onEdit}>
            Tercihleri Düzenle
          </button>
          <button type="button" className="btn btn-secondary" onClick={onRestart}>
            Baştan Başla
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="results" aria-labelledby="results-title">
      <div className="results-head">
        <div>
          <p className="eyebrow">Size özel öneriler</p>
          <h1 id="results-title" className="title">
            {top[0].car.brand} {top[0].car.model} öne çıkıyor.
          </h1>
          <p className="lede">
            {answers.budget[1] >= BUDGET_MAX ? `${formatTL(answers.budget[0])} üzeri` : `${formatTL(answers.budget[0])} – ${formatTL(answers.budget[1])}`} bütçeyle {results.length} uygun araç içinden en iyi {top.length} eşleşme.
          </p>
        </div>
        <div className="results-actions">
          <a className="btn btn-primary" href={href({ name: 'compare', ids: top.map((r) => r.car.id) })}>
            Bu {top.length} Aracı Karşılaştır <Icon name="scale" size={18} />
          </a>
          <button type="button" className="btn btn-ghost" onClick={onEdit}>
            Tercihleri Düzenle
          </button>
        </div>
      </div>

      <ol className="rec-list">
        {top.map((r, i) => (
          <motion.li
            key={r.car.id}
            className="rec-card"
            data-rank={i + 1}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.5, delay: [0, 0.06, 0.11][i] }}
          >
            <Showroom3D shape={r.car} className="stage--card" />
            <div className="rec-body">
              <div className="rec-top">
                <div className="rec-name">
                  <span className="rec-rank">{i === 0 ? 'En iyi eşleşme' : `${i + 1}. seçenek`}</span>
                  <h2>
                    {r.car.brand} {r.car.model}
                  </h2>
                  <p className="rec-trim">{r.car.trim}</p>
                </div>
                <ScoreRing score={r.score} />
              </div>
              <p className="rec-price tabular">{formatTL(r.car.price)}</p>
              <ul className="reasons">
                {r.reasons.map((reason) => (
                  <li key={reason}>
                    <Icon name="check" size={14} /> {reason}
                  </li>
                ))}
              </ul>
              <dl className="mini-specs">
                <div><dt>Güç</dt><dd>{r.car.powerHp} hp</dd></div>
                <div><dt>0–100</dt><dd>{r.car.accel.toLocaleString('tr-TR')} sn</dd></div>
                <div><dt>Bagaj</dt><dd>{r.car.trunkL} L</dd></div>
                <div><dt>Yakıt</dt><dd>{FUEL_LABEL[r.car.fuel]}</dd></div>
              </dl>
              <OfficialLink car={r.car} />
            </div>
          </motion.li>
        ))}
      </ol>

      {rest.length > 0 && (
        <div className="section">
          <h2 className="section-title section-title--sm">Diğer uygun araçlar</h2>
          <ul className="rest-list">
            {rest.map((r) => (
              <li key={r.car.id}>
                <button
                  type="button"
                  className="rest-row"
                  onClick={() => navigate({ name: 'compare', ids: [top[0].car.id, r.car.id] })}
                  aria-label={`${r.car.brand} ${r.car.model} aracını ${top[0].car.model} ile karşılaştır`}
                >
                  <span className="swatch" style={{ background: r.car.color }} aria-hidden="true" />
                  <span className="rest-name">
                    {r.car.brand} {r.car.model}
                    <small>{BODY_LABEL[r.car.body]} · {FUEL_LABEL[r.car.fuel]}</small>
                  </span>
                  <span className="rest-price tabular">{formatTL(r.car.price)}</span>
                  <span className="rest-score tabular">%{r.score}</span>
                  <Icon name="scale" size={16} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

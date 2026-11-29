import { motion } from 'motion/react';
import { href, type Route } from '../lib/router';

const LINKS: { name: Route['name']; label: string; to: Route }[] = [
  { name: 'wizard', label: 'Bana Öner', to: { name: 'wizard' } },
  { name: 'compare', label: 'Karşılaştır', to: { name: 'compare', ids: [] } },
];

export function Nav({ route }: { route: Route }) {
  return (
    <header className="nav">
      <div className="nav-inner">
        <a className="brand" href={href({ name: 'home' })} aria-label="Araç Analiz ana sayfa">
          <span className="brand-mark" aria-hidden="true" />
          Araç Analiz
        </a>
        <nav aria-label="Ana menü" className="nav-links">
          {LINKS.map((l) => {
            const active = route.name === l.name;
            return (
              <a key={l.name} href={href(route.name === 'compare' && l.name === 'compare' ? route : l.to)} className="nav-link" aria-current={active ? 'page' : undefined}>
                {active && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', bounce: 0, duration: 0.35 }} />}
                <span>{l.label}</span>
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

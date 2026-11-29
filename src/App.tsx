import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { Compare } from './components/Compare';
import { Home } from './components/Home';
import { Nav } from './components/Nav';
import { Wizard } from './components/Wizard';
import { useRoute } from './lib/router';
import { ENERGY_PRICES } from './data/cars';
import { formatNum } from './lib/format';

export function App() {
  const route = useRoute();

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const titles = { home: 'Araç Analiz', wizard: 'Size Uygun Aracı Bulun · Araç Analiz', compare: 'Karşılaştır · Araç Analiz' };
    document.title = titles[route.name];
  }, [route.name]);

  return (
    <>
      <Nav route={route} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          id="main"
          key={route.name}
          initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -4, filter: 'blur(4px)', transition: { duration: 0.15, ease: [0.23, 1, 0.32, 1] } }}
          transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        >
          {route.name === 'home' && <Home />}
          {route.name === 'wizard' && <Wizard />}
          {route.name === 'compare' && <Compare ids={route.ids} />}
        </motion.main>
      </AnimatePresence>
      <footer className="footer">
        <p>
          Fiyatlar ve teknik değerler yaklaşık örnek verilerdir; satın almadan önce yetkili satıcıdan güncel bilgiyi teyit edin.
          Enerji maliyeti; benzin {formatNum(ENERGY_PRICES.benzin)}&nbsp;₺/L, dizel {formatNum(ENERGY_PRICES.dizel)}&nbsp;₺/L, ev şarjı{' '}
          {formatNum(ENERGY_PRICES.elektrik)}&nbsp;₺/kWh varsayımıyla hesaplanır.
        </p>
      </footer>
    </>
  );
}

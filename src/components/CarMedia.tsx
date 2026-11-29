import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { Car } from '../data/cars';
import { useCarImage } from '../lib/images';
import { Showroom3D } from './shared';

/** Küçük yuvarlak araç fotoğrafı; görsel yoksa boya rengi gösterilir. */
export function CarThumb({ car, size = 40 }: { car: Car; size?: number }) {
  const img = useCarImage(car);
  const [failed, setFailed] = useState(false);
  const ok = img.status === 'ready' && !failed;
  return (
    <span className="thumb" style={{ width: size, height: size, background: ok ? undefined : car.color }} data-loading={img.status === 'loading' || undefined} aria-hidden="true">
      {ok && <img src={img.image.src} alt="" width={size} height={size} loading="lazy" decoding="async" onError={() => setFailed(true)} />}
    </span>
  );
}

/**
 * Fotoğraf ↔ 3D geçişli medya alanı. Fotoğraf sitesinden çekilemezse
 * doğrudan 3D modele düşer.
 */
export function CarMedia({ car, autoRotate = false, className = '' }: { car: Car; autoRotate?: boolean; className?: string }) {
  const img = useCarImage(car);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const hasPhoto = img.status !== 'none' && !failed;
  const [mode, setMode] = useState<'photo' | '3d'>('photo');
  const show = hasPhoto ? mode : '3d';

  return (
    <div className={`media ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        {show === 'photo' ? (
          <motion.figure
            key="photo"
            className="media-photo"
            initial={{ opacity: 0, filter: 'blur(6px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(6px)', transition: { duration: 0.15 } }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            data-loaded={loaded || undefined}
          >
            {img.status === 'ready' && (
              <>
                <img
                  src={img.image.src}
                  alt={`${car.brand} ${car.model}`}
                  width={800}
                  height={500}
                  loading="lazy"
                  decoding="async"
                  onLoad={() => setLoaded(true)}
                  onError={() => setFailed(true)}
                />
                <figcaption>
                  <a href={img.image.pageUrl} target="_blank" rel="noreferrer">
                    Görsel: {img.image.source}
                  </a>
                </figcaption>
              </>
            )}
          </motion.figure>
        ) : (
          <motion.div key="3d" className="media-3d" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
            <Showroom3D shape={car} className="stage--card" autoRotate={autoRotate} />
          </motion.div>
        )}
      </AnimatePresence>
      {hasPhoto && (
        <div className="media-toggle" role="group" aria-label="Görünüm">
          {(['photo', '3d'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>
              {mode === m && <motion.span layoutId={`media-pill-${car.id}`} className="media-pill" transition={{ type: 'spring', bounce: 0, duration: 0.3 }} />}
              <span>{m === 'photo' ? 'Fotoğraf' : '3D'}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

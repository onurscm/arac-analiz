import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { officialLink, type Car } from '../data/cars';
import { lazy, Suspense, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';

const Scenes = () => import('../three/Scenes');
const LazyShowroom = lazy(() => Scenes().then((m) => ({ default: m.Showroom })));
const LazyLineup = lazy(() => Scenes().then((m) => ({ default: m.Lineup })));

/** WebGL yoksa 3D yerine sade bir yüzey göster. */
function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Görünüm alanına yaklaşınca 3D sahneyi yükler; ekran dışında render etmez. */
function useNearViewport<T extends Element>() {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '200px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, near] as const;
}

function StageShell({ children, className = '' }: { children: ReactNode; className?: string }) {
  const [ref, near] = useNearViewport<HTMLDivElement>();
  const [gl] = useState(hasWebGL);
  return (
    <div ref={ref} className={`stage ${className}`}>
      {gl ? (
        <Suspense fallback={<div className="stage-fallback" aria-hidden="true" />}>{near ? children : null}</Suspense>
      ) : (
        <div className="stage-fallback stage-fallback--static">3D görünüm bu tarayıcıda desteklenmiyor</div>
      )}
    </div>
  );
}

export function Showroom3D({ className, ...props }: Omit<ComponentProps<typeof LazyShowroom>, 'reducedMotion'> & { className?: string }) {
  const reduced = useReducedMotion() ?? false;
  return (
    <StageShell className={className}>
      <LazyShowroom {...props} reducedMotion={reduced} />
    </StageShell>
  );
}

export function Lineup3D({ className, ...props }: Omit<ComponentProps<typeof LazyLineup>, 'reducedMotion'> & { className?: string }) {
  const reduced = useReducedMotion() ?? false;
  return (
    <StageShell className={className}>
      <LazyLineup {...props} reducedMotion={reduced} />
    </StageShell>
  );
}

const finePointer = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * İmleci yay fiziğiyle takip eden 3D eğimli kart.
 * Yalnızca hassas işaretçili cihazlarda ve hareket azaltılmamışsa etkin.
 */
export function TiltCard({ children, className = '', href, ...rest }: { children: ReactNode; className?: string; href: string } & Omit<ComponentProps<typeof motion.a>, 'children'>) {
  const reduced = useReducedMotion();
  const enabled = !reduced && finePointer();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 220, damping: 22, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [0, 1], [7, -7]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-9, 9]), spring);
  const glareX = useTransform(px, (v) => `${v * 100}%`);
  const glareY = useTransform(py, (v) => `${v * 100}%`);

  return (
    <motion.a
      href={href}
      className={`tilt ${className}`}
      style={enabled ? { rotateX, rotateY, transformPerspective: 900 } : undefined}
      onPointerMove={(e) => {
        if (!enabled) return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
      }}
      whileTap={{ scale: 0.98 }}
      {...rest}
    >
      {enabled && <motion.span className="tilt-glare" aria-hidden="true" style={{ '--gx': glareX, '--gy': glareY } as never} />}
      {children}
    </motion.a>
  );
}

export function Icon({ name, size = 20 }: { name: 'spark' | 'scale' | 'plus' | 'close' | 'arrow' | 'back' | 'check' | 'search' | 'pause' | 'play' | 'external'; size?: number }) {
  const paths: Record<typeof name, ReactNode> = {
    spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />,
    scale: <path d="M12 4v16M5 8h14M5 8l-3 7a3 3 0 0 0 6 0zM19 8l-3 7a3 3 0 0 0 6 0zM8 20h8" />,
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="M6 6l12 12M18 6 6 18" />,
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    back: <path d="M19 12H5M11 6l-6 6 6 6" />,
    check: <path d="m5 12.5 4.5 4.5L19 7" />,
    search: <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />,
    pause: <path d="M9 5v14M15 5v14" />,
    play: <path d="M7 5l12 7-12 7z" />,
    external: <path d="M14 5h5v5M19 5l-8 8M17 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4" />,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

/** Resmi satış sayfasına yeni sekmede giden bağlantı. */
export function OfficialLink({ car, variant = 'button' }: { car: Car; variant?: 'button' | 'inline' }) {
  const link = officialLink(car);
  if (!link) return null;
  return (
    <a
      className={variant === 'button' ? 'btn btn-secondary btn-sm official-link' : 'official-inline'}
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${car.brand} ${car.model} için ${link.label} (yeni sekmede açılır)`}
    >
      {variant === 'button' ? (link.modelSpecific ? 'Resmi Sayfada İncele' : `${car.brand} Resmi Sitesi`) : link.label}
      <Icon name="external" size={variant === 'button' ? 16 : 13} />
    </a>
  );
}

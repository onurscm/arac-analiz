import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'wizard' }
  | { name: 'compare'; ids: string[] };

/**
 * Hash biçimi yalnızca harf, rakam ve tire kullanır (gömülü görüntüleyicilerde
 * de korunur): `#oner`, `#karsilastir`, `#karsilastir--corolla--model-y`.
 * Araç kimlikleri tek tire içerebildiği için ayraç çift tiredir.
 */
const SEP = '--';

/** Tanınmayan hash'ler (ör. `#main` atlama bağlantısı) için null döner. */
export function parse(hash: string): Route | null {
  const h = hash.replace(/^#\/?/, '');
  if (h === '') return { name: 'home' };
  if (h === 'oner') return { name: 'wizard' };
  if (h === 'karsilastir' || h.startsWith('karsilastir' + SEP)) {
    const ids = h.split(SEP).slice(1).filter(Boolean).slice(0, 3);
    return { name: 'compare', ids };
  }
  return null;
}

export function href(route: Route): string {
  if (route.name === 'wizard') return '#oner';
  if (route.name === 'compare') return ['#karsilastir', ...route.ids].join(SEP);
  return '#';
}

export function navigate(route: Route, { replace = false } = {}) {
  const next = href(route);
  try {
    if (replace) location.replace(next);
    else location.hash = next;
  } catch {
    /* kısıtlı çerçevede hash yazılamazsa durum yine de güncellenir */
  }
  window.dispatchEvent(new CustomEvent('routechange', { detail: route }));
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parse(location.hash) ?? { name: 'home' });
  useEffect(() => {
    const onHash = () => {
      const next = parse(location.hash);
      if (next) setRoute(next);
    };
    const onRoute = (e: Event) => setRoute((e as CustomEvent<Route>).detail);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('routechange', onRoute);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('routechange', onRoute);
    };
  }, []);
  return route;
}

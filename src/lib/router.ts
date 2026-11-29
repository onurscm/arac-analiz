import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'wizard' }
  | { name: 'compare'; ids: string[] };

function parse(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#/, '').split('?');
  const params = new URLSearchParams(query);
  if (path === '/oner') return { name: 'wizard' };
  if (path === '/karsilastir') {
    const ids = (params.get('ids') ?? '').split(',').filter(Boolean).slice(0, 3);
    return { name: 'compare', ids };
  }
  return { name: 'home' };
}

export function href(route: Route): string {
  if (route.name === 'wizard') return '#/oner';
  if (route.name === 'compare') return route.ids.length ? `#/karsilastir?ids=${route.ids.join(',')}` : '#/karsilastir';
  return '#/';
}

export function navigate(route: Route, { replace = false } = {}) {
  const next = href(route);
  if (replace) history.replaceState(null, '', next);
  else history.pushState(null, '', next);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash));
  useEffect(() => {
    const on = () => setRoute(parse(location.hash));
    window.addEventListener('hashchange', on);
    window.addEventListener('popstate', on);
    return () => {
      window.removeEventListener('hashchange', on);
      window.removeEventListener('popstate', on);
    };
  }, []);
  return route;
}

import { useEffect, useState } from 'react';
import type { Car } from '../data/cars';

export interface CarImage {
  src: string;
  /** Görselin alındığı sayfa — atıf için */
  pageUrl: string;
  source: string;
}

const API = 'https://en.wikipedia.org/api/rest_v1/page/summary/';
const STORAGE_KEY = 'arac-analiz:images:v1';
const memory = new Map<string, Promise<CarImage | null>>();

function readStore(): Record<string, CarImage | null> {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

function writeStore(key: string, value: CarImage | null) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readStore(), [key]: value }));
  } catch {
    /* depolama kapalıysa yalnızca bellekte tut */
  }
}

/** Wikimedia küçük resmini istenen genişliğe yükseltir (…/320px-Dosya.jpg → …/800px-Dosya.jpg). */
export function resizeThumb(url: string, width: number): string {
  return url.replace(/\/(\d+)px-([^/]+)$/, (_, __, file) => `/${width}px-${file}`);
}

async function fetchWiki(title: string): Promise<CarImage | null> {
  const res = await fetch(API + encodeURIComponent(title.replace(/ /g, '_')), { headers: { accept: 'application/json' } });
  if (!res.ok) return null;
  const data = await res.json();
  const thumb: string | undefined = data?.thumbnail?.source;
  if (!thumb) return null;
  return {
    src: resizeThumb(thumb, 800),
    pageUrl: data?.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
    source: 'Wikimedia Commons',
  };
}

export function loadCarImage(car: Car): Promise<CarImage | null> {
  if (car.imageUrl) return Promise.resolve({ src: car.imageUrl, pageUrl: car.imageUrl, source: new URL(car.imageUrl).hostname });
  if (!car.wiki) return Promise.resolve(null);
  const key = car.wiki;
  const stored = readStore();
  if (key in stored) return Promise.resolve(stored[key]);
  if (!memory.has(key)) {
    memory.set(
      key,
      fetchWiki(key)
        .then((img) => {
          writeStore(key, img);
          return img;
        })
        .catch(() => null), // ağ hatasında kalıcı olarak kaydetme; sonraki ziyarette yeniden dene
    );
  }
  return memory.get(key)!;
}

export type ImageState = { status: 'loading' } | { status: 'ready'; image: CarImage } | { status: 'none' };

export function useCarImage(car: Car | undefined): ImageState {
  const [state, setState] = useState<ImageState>({ status: 'loading' });
  useEffect(() => {
    if (!car) return setState({ status: 'none' });
    let alive = true;
    setState({ status: 'loading' });
    loadCarImage(car).then((image) => alive && setState(image ? { status: 'ready', image } : { status: 'none' }));
    return () => {
      alive = false;
    };
  }, [car]);
  return state;
}

type AnimeModule = typeof import('animejs');

let cachedAnimePromise: Promise<AnimeModule | null> | null = null;

/**
 * Safely checks whether the user prefers reduced motion.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Lazily loads anime.js v4/v5 so that if the library ever fails to load,
 * every screen and line of the letter remains 100% readable and visible.
 */
export async function loadAnime(): Promise<AnimeModule | null> {
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    return null;
  }

  if (!cachedAnimePromise) {
    cachedAnimePromise = import('animejs').catch(() => null);
  }

  return cachedAnimePromise;
}

export function isTurnLine(text: string): boolean {
  return text.trim().toLowerCase() === 'now come closer.';
}

export function splitSignatureLines(signature: string): {
  salutation: string;
  name: string;
} {
  const parts = signature.split('\n').map((part) => part.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return {
      salutation: parts[0],
      name: parts.slice(1).join(' '),
    };
  }
  return {
    salutation: '',
    name: signature.trim(),
  };
}

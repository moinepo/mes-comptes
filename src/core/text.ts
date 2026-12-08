/** Majuscules sans accents, espaces simplifiés : base de toute comparaison de libellés. */
export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[’']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SMALL = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'et', 'à', 'a', 'au', 'aux', 'en', 'sur', 'pour', 'd', 'l']);

/** "CARREFOUR CITY" → "Carrefour City" ; garde les sigles courts (SNCF, CAF, RATP). */
export function titleCase(s: string): string {
  const words = s.toLowerCase().split(/\s+/).filter(Boolean);
  return words
    .map((w, i) => {
      if (i > 0 && SMALL.has(w)) return w;
      return w
        .split(/([-'.])/)
        .map((p) => (p.length ? p[0].toUpperCase() + p.slice(1) : p))
        .join('');
    })
    .join(' ');
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

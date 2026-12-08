/** Petite vibration de confirmation (Android ; ignoré ailleurs). */
export function tap(ms = 8) {
  try {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate?.(ms);
  } catch {
    /* rien */
  }
}

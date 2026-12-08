import { useEffect, useState } from 'react';

export type ThemePref = 'auto' | 'light' | 'dark';

const media = () => matchMedia('(prefers-color-scheme: dark)');

export function applyTheme(pref: ThemePref) {
  const dark = pref === 'dark' || (pref === 'auto' && media().matches);
  document.documentElement.classList.toggle('dark', dark);
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.setAttribute('content', dark ? '#16120F' : '#EFE7DA');
    m.removeAttribute('media');
  });
}

export function useTheme(): [ThemePref, (p: ThemePref) => void] {
  const [pref, setPref] = useState<ThemePref>(() => (localStorage.getItem('theme') as ThemePref) || 'auto');
  useEffect(() => {
    applyTheme(pref);
    localStorage.setItem('theme', pref);
    if (pref !== 'auto') return;
    const m = media();
    const on = () => applyTheme('auto');
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [pref]);
  return [pref, setPref];
}

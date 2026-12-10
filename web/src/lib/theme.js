// Light / dark choice for this device. 'system' follows the OS; 'light' / 'dark' set <html data-theme>.
// The stylesheets read one class, html.dark, which is the resolved result (forced choice, or the OS
// setting for 'system'), so they never need a media query of their own.
// index.html applies the saved choice before the first paint, so there is no flash.
export const THEMES = ['system', 'light', 'dark'];
export const THEME_LABEL = { system: 'Theo máy', light: 'Sáng', dark: 'Tối' };
const KEY = 'theme';
const BAR = { light: '#DFE8F7', dark: '#0B0E15' };
const listeners = new Set();

export function getTheme() {
  try {
    const t = localStorage.getItem(KEY);
    return THEMES.includes(t) ? t : 'system';
  } catch (e) { return 'system'; }
}

const osDark = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

export function applyTheme(t, doc = document) {
  const root = doc.documentElement;
  if (t === 'light' || t === 'dark') root.setAttribute('data-theme', t);
  else root.removeAttribute('data-theme');
  root.classList.toggle('dark', t === 'dark' || (t === 'system' && osDark()));
  // Browser/phone status bar colour: forced themes override both media-specific metas.
  doc.querySelectorAll('meta[name="theme-color"]').forEach(m => {
    const own = (m.getAttribute('media') || '').includes('dark') ? 'dark' : 'light';
    m.setAttribute('content', BAR[t === 'system' ? own : t]);
  });
}

export function setTheme(t) {
  const next = THEMES.includes(t) ? t : 'system';
  try {
    if (next === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch (e) { /* private mode: still applies for this visit */ }
  applyTheme(next);
  listeners.forEach(fn => fn(next));
}

export function nextTheme(t) { return THEMES[(THEMES.indexOf(t) + 1) % THEMES.length]; }

export function onTheme(fn) { listeners.add(fn); return () => listeners.delete(fn); }

/** Keep html.dark in step with the OS while the choice is 'system'. */
export function watchSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const on = () => { if (getTheme() === 'system') applyTheme('system'); };
  mq.addEventListener ? mq.addEventListener('change', on) : mq.addListener(on);
  return () => (mq.removeEventListener ? mq.removeEventListener('change', on) : mq.removeListener(on));
}

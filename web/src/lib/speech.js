import { isEn, enVi } from './vocab.js';

let voices = [];
const loadV = () => { try { voices = speechSynthesis.getVoices(); } catch (e) { /* unsupported */ } };
if (typeof window !== 'undefined' && 'speechSynthesis' in window) { loadV(); try { speechSynthesis.onvoiceschanged = loadV; } catch (e) { /* ignore */ } }
export const getVoices = () => { if (!voices.length) loadV(); return voices; };

const plat = typeof navigator === 'undefined' ? 'other'
  : /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios'
    : /Mac/.test(navigator.platform) ? 'mac' : /Android/.test(navigator.userAgent) ? 'android' : /Win/.test(navigator.platform) ? 'win' : 'other';
export const VI_HELP = {
  ios: 'Máy chưa có giọng tiếng Việt. Vào Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Việt → tải giọng Linh, rồi mở lại trang.',
  mac: 'Máy chưa có giọng tiếng Việt. Vào Cài đặt hệ thống → Trợ năng → Nội dung được đọc → Giọng hệ thống → Quản lý giọng… → Tiếng Việt → tải Linh, rồi tắt hẳn Chrome và mở lại.',
  android: 'Máy chưa có giọng tiếng Việt. Vào Cài đặt → Hỗ trợ tiếp cận → Chuyển văn bản thành giọng nói → Công cụ Google → tải dữ liệu Tiếng Việt.',
  win: 'Máy chưa có giọng tiếng Việt. Vào Settings → Time & language → Speech → Add voices → Vietnamese, rồi mở lại trình duyệt.',
  other: 'Máy chưa có giọng đọc tiếng Việt. Hãy cài giọng Vietnamese trong cài đặt hệ thống.',
}[plat];

/** How to get a clearer English voice on this device (shown when only basic voices are installed). */
export const EN_HELP = {
  ios: 'Muốn giọng rõ hơn: vào Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Anh → tải Ava (Nâng cao) hoặc Zoe (Nâng cao), rồi mở lại trang và chọn giọng đó ở đây.',
  mac: 'Muốn giọng rõ hơn: vào Cài đặt hệ thống → Trợ năng → Nội dung được đọc → Giọng hệ thống → Quản lý giọng… → Tiếng Anh (Mỹ) → tải Ava (Premium) hoặc Zoe (Premium), thoát hẳn trình duyệt rồi mở lại và chọn giọng đó ở đây. Nếu Chrome không hiện giọng Premium, mở web bằng Safari.',
  android: 'Muốn giọng rõ hơn: vào Cài đặt → Hỗ trợ tiếp cận → Chuyển văn bản thành giọng nói → Công cụ Google → Cài đặt → Cài đặt dữ liệu giọng nói → English (United States) → tải bản chất lượng cao.',
  win: 'Muốn giọng rõ hơn: mở web bằng Microsoft Edge, chọn giọng có chữ Online (Natural), ví dụ Microsoft Ava hoặc Aria.',
  other: 'Muốn giọng rõ hơn: cài giọng tiếng Anh loại Premium, Enhanced hoặc Natural trong cài đặt hệ thống.',
}[plat];

export const vlist = lang => getVoices().filter(v => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith(lang));
/** macOS novelty and Eloquence voices: robotic or joke voices that make words hard to hear. */
const BAD = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|fred|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
/** Premium, Enhanced or Natural (neural) voices: the clear ones. */
export const isHQ = v => !!v && /premium|enhanced|natural|neural|nâng cao/i.test(v.name);
/**
 * Voice ranking. High-quality installed voices first; Chrome's online "Google …" voices last among the rest,
 * since they need the network and can stall or cut off. Novelty voices never win.
 */
export const vscore = v => (BAD.test(v.name) ? -20 : 0)
  + (/premium/i.test(v.name) ? 6 : /enhanced|nâng cao/i.test(v.name) ? 5 : /natural|neural/i.test(v.name) ? 5 : 0)
  + (v.localService === false && /google/i.test(v.name) ? -2 : 0)
  + (/\b(ava|zoe|samantha|allison|evan|nathan|tom|susan|aria|jenny|guy|linh|hoaimy|namminh)\b/i.test(v.name) ? 2 : 0)
  + (/en[-_]us/i.test(v.lang) ? 2 : /en[-_]gb/i.test(v.lang) ? 1 : 0);
export function pickVoice(lang, prefs) {
  const l = vlist(lang); if (!l.length) return null;
  const want = prefs['voice_' + lang];
  return l.find(v => v.name === want) || [...l].sort((a, b) => vscore(b) - vscore(a))[0];
}
const hasVi = s => /[À-ỹđĐ]/.test(s);
export function clean(t, lang) {
  t = String(t || '').replace(/\((n|v|adj|adv|prep|conj|n\/v|v\/n)\)/gi, ' ').replace(/\.{2,}|…/g, ' ');
  let parts = t.split(/\s*(?:=|#|\/|:|;|\(|\)|\n)\s*/).map(x => x.trim()).filter(Boolean);
  if (lang === 'vi') { const v = parts.filter(hasVi); if (v.length) parts = v; }
  else if (lang === 'en') { const e = parts.filter(x => !hasVi(x)); if (e.length) parts = e.slice(0, 4); }
  return parts.join(', ').replace(/\b(sb|sth|s\.o|smt|Vo|Ving|V-ing|V3\/ed|V3)\b/gi, ' ').replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim();
}
/** Speaking rate: a lone word or short phrase is read a little slower so each sound is clear. */
export function rateFor(text, lang, prefs) {
  const base = lang === 'en' ? (prefs.rateEn || 0.9) : (prefs.rateVi || 1);
  return lang === 'en' && text.split(' ').length <= 3 ? Math.max(0.6, +(base - 0.1).toFixed(2)) : base;
}
function utter(text, lang, prefs) {
  const t = clean(text, lang);
  const u = new SpeechSynthesisUtterance(t);
  u.lang = lang === 'en' ? 'en-US' : 'vi-VN';
  const v = pickVoice(lang, prefs); if (v) { u.voice = v; u.lang = v.lang; }
  u.rate = rateFor(t, lang, prefs);
  return u;
}
let watch = 0;
/**
 * Queue utterances. Chrome's speech engine sometimes hangs (speaking stays true, nothing plays) until it is
 * cancelled, so when the first one has not started after 2 s it is cancelled and queued again once;
 * if that also fails, onStuck is called so the page can say what to do.
 */
function speak(us, onStuck, retry = true) {
  const id = ++watch;
  let started = false;
  us[0].onstart = () => { started = true; };
  const go = () => {
    us.forEach(u => speechSynthesis.speak(u));
    setTimeout(() => {
      if (started || id !== watch) return;
      speechSynthesis.cancel();
      if (retry) setTimeout(() => speak(us, onStuck, false), 100);
      else if (onStuck) onStuck();
    }, 2000);
  };
  if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(go, 60); } else go();
}
/** Speak text; returns false when Vietnamese was asked for but the device has no Vietnamese voice. */
export function say(text, lang, prefs, onStuck) {
  try {
    if (!text) return true;
    lang = lang || (isEn(text) ? 'en' : 'vi');
    if (lang === 'vi' && getVoices().length && !pickVoice('vi', prefs)) return false;
    speak([utter(text, lang, prefs)], onStuck);
  } catch (e) { /* speech unsupported */ }
  return true;
}
export function sayBoth(it, prefs, onStuck) {
  try {
    const [en, vi] = enVi(it);
    if (getVoices().length && !pickVoice('vi', prefs)) { say(en, 'en', prefs, onStuck); return false; }
    speak([utter(en, 'en', prefs), utter(vi, 'vi', prefs)], onStuck);
  } catch (e) { /* ignore */ }
  return true;
}

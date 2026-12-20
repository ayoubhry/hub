/* Préférences enregistrées dans le navigateur (localStorage) et appliquées à la page. */
(() => {
  const root = document.documentElement, S = window.SITE || {};
  const OPT = {
    theme: ['auto', 'light', 'dark'],
    wall: ['aurore', 'reseau', 'dune', 'uni'],
    accent: ['blue', 'violet', 'pink', 'orange', 'green', 'teal'],
    shell: ['auto', 'macos', 'windows', 'linux']
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = {
    theme: 'auto', wall: 'aurore', accent: 'blue', shell: OPT.shell.includes(S.defaultShell) ? S.defaultShell : 'auto',
    clock24: true, sound: true, anim: !reduce, depth: true, glass: true, intro: true, welcome: true, volume: .8
  };
  const KEY = 'hubos.prefs';
  let v = { ...D }; const subs = [];
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    Object.keys(D).forEach(k => {
      if (!(k in s)) return;
      if (OPT[k]) { if (OPT[k].includes(s[k])) v[k] = s[k]; } else if (typeof s[k] === typeof D[k]) v[k] = s[k];
    });
  } catch (_) {}

  const mqDark = matchMedia('(prefers-color-scheme: dark)');
  const mqMobile = matchMedia('(max-width: 760px), (max-height: 480px) and (pointer: coarse)');
  function detectShell() {
    const ua = navigator.userAgent || '', pf = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    if (/Mac|iPhone|iPad|iPod/i.test(pf + ua)) return 'macos';
    if (/Win/i.test(pf + ua)) return 'windows';
    if (/Linux|X11|CrOS|Android/i.test(pf + ua)) return 'linux';
    return 'macos';
  }
  const shell = () => v.shell === 'auto' ? detectShell() : v.shell;
  const dark = () => v.theme === 'auto' ? mqDark.matches : v.theme === 'dark';

  function apply() {
    root.dataset.theme = dark() ? 'dark' : 'light';
    root.dataset.accent = v.accent;
    root.dataset.wall = v.wall;
    root.dataset.anim = v.anim ? 'on' : 'off';
    root.dataset.glass = v.glass ? 'on' : 'off';
    root.dataset.shell = mqMobile.matches ? 'mobile' : shell();
    root.dataset.mobile = mqMobile.matches ? '1' : '0';
    const m = document.querySelector('meta[name=theme-color]');
    if (m) m.content = dark() ? '#0b0e1a' : '#e8eefb';
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (_) {} };
  window.PREFS = {
    D, OPT, get: k => v[k], on: f => { subs.push(f); return () => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; },
    shell, dark, detectShell,
    get mobile() { return mqMobile.matches; },
    set(k, x) { v[k] = x; save(); apply(); subs.forEach(f => f(k)); },
    reset() { v = { ...D }; save(); apply(); subs.forEach(f => f('*')); }
  };
  mqDark.addEventListener && mqDark.addEventListener('change', () => { apply(); subs.forEach(f => f('theme')); });
  mqMobile.addEventListener && mqMobile.addEventListener('change', () => { apply(); subs.forEach(f => f('mobile')); });
  apply();

  // effet de profondeur : le fond suit légèrement la souris
  addEventListener('pointermove', e => {
    if (!v.depth || !v.anim || e.pointerType === 'touch') return;
    root.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3));
    root.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3));
  }, { passive: true });
})();

/* Sons : home (ouverture de session) et launch (ouverture d'un projet), en .m4a ou .mp3.
   Le site cherche d'abord les chemins de `sounds` (data.js), puis dans les dossiers courants.
   Respecte les réglages « Sons du système » et « Volume ». Si un son est introuvable ou refusé, un bip est joué à la place. */
(() => {
  const cfg = (window.SITE && window.SITE.sounds) || {};
  const DIRS = ['assets/audio/', 'assets/sounds/', 'assets/', 'audio/', 'sounds/', ''], EXTS = ['m4a', 'mp3', 'wav', 'ogg'];
  const files = {}, warned = {};
  let ac;
  const vol = () => { const v = window.PREFS ? window.PREFS.get('volume') : .8; return Math.max(0, Math.min(1, v)); };
  const on = () => !window.PREFS || window.PREFS.get('sound');
  function sources(name) {
    const base = [].concat(cfg[name] || []); if (!base.length) return [];
    const extra = []; DIRS.forEach(d => EXTS.forEach(x => extra.push(d + name + '.' + x)));
    return [...new Set([...base, ...extra])];
  }
  function warn(name, msg) {
    console.warn('[SFX]', name, msg);
    if (cfg.debug && !warned[name] && window.HUB && window.HUB.toast) { warned[name] = 1; window.HUB.toast({ title: 'Son « ' + name + ' »', body: msg }); }
  }
  function get(name) {
    if (name in files) return files[name];
    const srcs = sources(name); if (!srcs.length) return files[name] = null;
    const a = document.createElement('audio'); a.preload = 'auto';
    srcs.forEach((s, i) => {
      const el = document.createElement('source'); el.src = s;
      if (i === srcs.length - 1) el.addEventListener('error', () => { files[name] = null; });
      a.appendChild(el);
    });
    a.load(); return files[name] = a;
  }
  function tone(f, ms, g0) {
    if (!on()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.frequency.value = f; g.gain.setValueAtTime(g0 * vol(), t); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + ms / 1000 + .02);
    } catch (_) {}
  }
  window.SFX = {
    has: name => !!get(name),
    play(name) {
      if (!on()) return true;
      const a = get(name); if (!a) { warn(name, 'fichier introuvable (mets ' + name + '.m4a ou ' + name + '.mp3 dans assets/audio/)'); return false; }
      a.volume = vol();
      try { a.currentTime = 0; } catch (_) {}
      const p = a.play();
      if (p && p.catch) p.catch(e => { warn(name, 'lecture impossible (' + e.name + ')'); tone(880, 140, .12); });
      return true;
    },
    beep: (f = 880) => tone(f, 120, .1),
    ding() { tone(988, 220, .08); setTimeout(() => tone(1319, 320, .07), 110); }
  };
  ['home', 'launch'].forEach(get);   // préchargement
})();

/* Environnement de bureau : horloge, dock / barre des tâches, icônes, barre du haut, menu des applications, calendrier, réglages rapides. */
(() => {
  const { S, $, $$, esc, clamp, WM } = HUB;
  const A = HUB.APPS, P = S.projects, root = document.documentElement;
  const GH = `https://github.com/${S.gh}`;
  const shellName = () => root.dataset.shell;
  const mobile = () => PREFS.mobile;
  const stage = () => root.dataset.stage;
  const D = ms => PREFS.get('anim') ? ms : 0;
  const coarse = () => mobile() || matchMedia('(pointer: coarse)').matches;

  /* ================= horloge, réseau, batterie ================= */
  const fmt = {
    time: d => d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', hour12: !PREFS.get('clock24') }),
    day: d => d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }),
    short: d => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
    num: d => d.toLocaleDateString('fr-FR'),
    long: d => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  };
  function tick() {
    const d = new Date(), t = fmt.time(d), sh = shellName();
    $('#b-clock').textContent = sh === 'mobile' ? t : `${fmt.day(d)}  ${t}`;
    $('#b-clock-c').textContent = `${fmt.short(d)}  ${t}`;
    $('#t-time').textContent = t; $('#t-date').textContent = fmt.num(d);
    $('#ltime').textContent = t; $('#ldate').textContent = fmt.long(d);
    const ct = $('.cal-time'); if (ct) ct.textContent = t;
  }
  tick(); setInterval(tick, 1000);
  PREFS.on(k => { if (k === 'clock24' || k === 'shell' || k === 'mobile' || k === '*') tick(); });

  const net = () => $$('#b-wifi, #l-wifi').forEach(e => e.classList.toggle('off', !navigator.onLine));
  net(); addEventListener('online', net); addEventListener('offline', net);
  HUB.battery = null;
  if (navigator.getBattery) navigator.getBattery().then(b => {
    const u = () => {
      HUB.battery = { pct: Math.round(b.level * 100), charging: b.charging };
      $('#b-bat').hidden = false; $('#b-batv').textContent = HUB.battery.pct + '%';
      $('#b-bfill').setAttribute('width', 20 * b.level); $('#b-bat').classList.toggle('chg', b.charging);
      if ($('#pop-qs') && !$('#pop-qs').hidden) renderQS();
    };
    u(); b.onlevelchange = b.onchargingchange = u;
  }).catch(() => {});

  /* ================= dock / barre des tâches ================= */
  const dapps = $('#dapps'), dock = $('#dock');
  const dockApps = () => mobile() ? A.sys.filter(a => ['projets', 'apropos', 'contact', 'terminal'].includes(a.id)) : A.sys;
  function buildDock() {
    const pinned = dockApps(), pinIds = new Set(pinned.map(a => a.id));
    const extra = mobile() ? [] : WM.list().filter(w => !pinIds.has(w.id)).map(w => HUB.app(w.id)).filter(Boolean);
    const btn = a => `<button class="di" data-id="${a.id}" data-label="${esc(a.title)}" aria-label="${esc(a.title)}">${HUB.appIcon(a)}<i class="dot"></i></button>`;
    dapps.innerHTML = pinned.map(btn).join('') + (extra.length ? '<span class="dsep"></span>' + extra.map(btn).join('') : '');
    paintDock();
  }
  function paintDock() {
    const f = WM.focused;
    $$('.di[data-id]', dapps).forEach(b => {
      const w = WM.get(b.dataset.id);
      b.classList.toggle('run', !!w); b.classList.toggle('act', !!w && w === f); b.classList.toggle('min', !!w && w.state.min);
    });
  }
  function dockClick(id) {
    const w = WM.get(id);
    if (!w) return HUB.openApp(id);
    if (w.state.min) return WM.restore(id);
    if (WM.focused === w) return mobile() || shellName() === 'macos' ? null : WM.minimize(id);
    WM.focus(id);
  }
  dapps.addEventListener('click', e => { const b = e.target.closest('.di'); if (b) { closeAll(); dockClick(b.dataset.id); } });
  dapps.addEventListener('contextmenu', e => {
    const b = e.target.closest('.di'); if (!b) return; e.preventDefault();
    const id = b.dataset.id, w = WM.get(id), a = HUB.app(id);
    HUB.menu([
      { t: w ? (w.state.min ? 'Afficher' : 'Mettre au premier plan') : 'Ouvrir', ic: a.glyph || 'folder', f: () => w ? WM.restore(id) : HUB.openApp(id) },
      ...(w ? [{ t: 'Fermer la fenêtre', ic: 'close', f: () => WM.close(id) }] : [])
    ], { rect: b.getBoundingClientRect(), place: shellName() === 'linux' ? 'right' : 'above', x: e.clientX, y: e.clientY });
  });
  HUB.dockRect = id => { const b = $(`.di[data-id="${CSS.escape(id)}"]`, dapps); return b ? b.getBoundingClientRect() : null; };

  /* loupe du dock (macOS) */
  let centers = null;
  dock.addEventListener('pointerenter', e => {
    if (shellName() !== 'macos' || e.pointerType !== 'mouse' || !PREFS.get('anim')) return;
    centers = $$('.di', dock).filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b, r.left + r.width / 2]; });
  });
  dock.addEventListener('pointermove', e => {
    if (!centers) return;
    centers.forEach(([b, c]) => { const d = Math.abs(e.clientX - c) / 78; b.style.setProperty('--s', (1 + .62 * Math.exp(-d * d)).toFixed(3)); });
  });
  dock.addEventListener('pointerleave', () => { if (!centers) return; centers.forEach(([b]) => b.style.removeProperty('--s')); centers = null; });

  /* ================= icônes du bureau (écran d'accueil sur mobile) ================= */
  const icons = $('#icons');
  let selIcon = null;
  function buildIcons() {
    const items = mobile() ? [...A.sys.filter(a => !dockApps().includes(a)), ...A.proj, ...A.links] : [...A.proj, ...A.links];
    icons.innerHTML = items.map((a, i) => `<button class="dk" data-id="${a.id}" style="--i:${i}">${HUB.appIcon(a)}<span class="dl">${esc(a.title)}</span>${a.url ? `<i class="lnk">${ico('ext')}</i>` : ''}</button>`).join('');
    selIcon = null;
  }
  const selectIcon = b => { $$('.dk', icons).forEach(x => x.classList.toggle('on', x === b)); selIcon = b; };
  icons.addEventListener('click', e => {
    const b = e.target.closest('.dk'); if (!b) return;
    if (coarse()) { HUB.openApp(b.dataset.id); return; }
    selectIcon(b);
  });
  icons.addEventListener('dblclick', e => { const b = e.target.closest('.dk'); if (b) HUB.openApp(b.dataset.id); });
  icons.addEventListener('keydown', e => {
    const b = e.target.closest('.dk'); if (!b) return;
    const all = $$('.dk', icons);
    if (e.key === 'Enter') { HUB.openApp(b.dataset.id); e.preventDefault(); }
    else if (e.key.startsWith('Arrow')) { const n = nearest(b, all, e.key.slice(5).toLowerCase()); if (n) { n.focus(); selectIcon(n); } e.preventDefault(); }
  });
  icons.addEventListener('focusin', e => { const b = e.target.closest('.dk'); if (b && b.matches(':focus-visible')) selectIcon(b); });
  icons.addEventListener('pointerdown', e => {
    if (!e.target.closest('.dk')) { selectIcon(null); WM.blur(); closeAll(); }
  });
  icons.addEventListener('contextmenu', e => {
    e.preventDefault(); if (mobile()) return;
    const b = e.target.closest('.dk');
    if (b) { selectIcon(b); return HUB.itemMenu(HUB.app(b.dataset.id), e.clientX, e.clientY); }
    HUB.menu([
      { t: 'Ouvrir le Terminal', ic: 'terminal', k: 'Alt+T', f: () => HUB.openApp('terminal') },
      { t: 'Ouvrir les projets', ic: 'folder', f: () => HUB.openApp('projets') },
      { sep: 1 },
      { t: PREFS.dark() ? 'Passer en thème clair' : 'Passer en thème sombre', ic: PREFS.dark() ? 'sun' : 'moon', f: () => PREFS.set('theme', PREFS.dark() ? 'light' : 'dark') },
      { t: 'Changer le fond d\'écran…', ic: 'palette', f: () => HUB.openApp('parametres', { tab: 'apparence' }) },
      { t: 'Style du bureau…', ic: 'monitor', f: () => HUB.openApp('parametres', { tab: 'bureau' }) },
      { sep: 1 },
      { t: 'Paramètres', ic: 'gear', f: () => HUB.openApp('parametres') }
    ], { x: e.clientX, y: e.clientY });
  });
  function nearest(from, list, dir) {
    const f = from.getBoundingClientRect(), fx = f.left + f.width / 2, fy = f.top + f.height / 2; let best = null, bd = 1e9;
    list.forEach(el => {
      if (el === from || !el.offsetParent) return;
      const r = el.getBoundingClientRect(), dx = r.left + r.width / 2 - fx, dy = r.top + r.height / 2 - fy;
      const ok = dir === 'right' ? dx > 4 : dir === 'left' ? dx < -4 : dir === 'down' ? dy > 4 : dy < -4;
      if (!ok) return;
      const d = (dir === 'left' || dir === 'right') ? Math.abs(dx) + Math.abs(dy) * 3 : Math.abs(dy) + Math.abs(dx) * 3;
      if (d < bd) { bd = d; best = el; }
    });
    return best;
  }

  /* ================= barre du haut ================= */
  const appName = $('#b-app');
  function paintBar() {
    const w = WM.focused;
    appName.textContent = w ? w.spec.title : (shellName() === 'linux' ? 'Bureau' : 'Bureau');
  }
  const power = () => [
    { t: 'Verrouiller l\'écran', ic: 'lock', f: () => HUB.Power.lock() },
    { t: 'Redémarrer…', ic: 'restart', f: () => HUB.Power.restart() },
    { t: 'Éteindre…', ic: 'power', f: () => HUB.Power.off() }
  ];
  HUB.powerMenu = power;
  const toggleMenu = (owner, items, btn, opts = {}) => {
    if (HUB.menuOwner() === owner) return HUB.closeMenu();
    closeAll(); HUB.menu(items, { rect: btn.getBoundingClientRect(), owner, ...opts });
  };
  $('#b-logo').dataset.menu = $('#m-win').dataset.menu = $('#m-help').dataset.menu = '1';
  $('#b-logo').onclick = e => toggleMenu('logo', [
    { t: 'À propos de HubOS', ic: 'info', f: () => HUB.openApp('apropos') },
    { sep: 1 },
    { t: 'Paramètres système…', ic: 'gear', f: () => HUB.openApp('parametres') },
    { sep: 1 }, ...power()
  ], e.currentTarget);
  $('#m-win').onclick = e => {
    const w = WM.focused, list = WM.list();
    toggleMenu('win', [
      { t: 'Réduire', k: 'Alt+M', off: !w, f: () => w && WM.minimize(w.id) },
      { t: 'Agrandir', k: 'Alt+F', off: !w, f: () => w && WM.toggleMax(w.id) },
      { t: 'Fermer la fenêtre', k: 'Alt+W', off: !w, f: () => w && WM.close(w.id) },
      ...(list.length ? [{ sep: 1 }, ...list.map(x => ({ t: x.spec.title, check: x === w, f: () => WM.restore(x.id) }))] : [])
    ], e.currentTarget);
  };
  $('#m-help').onclick = e => toggleMenu('help', [
    { t: 'Raccourcis clavier', ic: 'keyboard', f: () => HUB.openApp('parametres', { tab: 'raccourcis' }) },
    { t: 'Ouvrir le Terminal', ic: 'terminal', k: 'Alt+T', f: () => HUB.openApp('terminal') },
    { sep: 1 },
    { t: 'Code source du hub', ic: 'github', f: () => HUB.openUrl(`${GH}/hub`) }
  ], e.currentTarget);
  WM.on((t, w) => {
    if (t === 'open' || t === 'close') buildDock();
    else paintDock();
    paintBar();
  });

  /* ================= fenêtres flottantes : calendrier et réglages rapides ================= */
  const popCal = $('#pop-cal'), popQS = $('#pop-qs');
  let calY, calM, popOwner = '';
  function renderCal(keep) {
    const now = new Date();
    if (!keep || calY == null) { calY = now.getFullYear(); calM = now.getMonth(); }
    const first = new Date(calY, calM, 1), start = (first.getDay() + 6) % 7, dim = new Date(calY, calM + 1, 0).getDate(), prevDim = new Date(calY, calM, 0).getDate();
    let cells = '';
    for (let i = 0; i < 42; i++) {
      const dn = i - start + 1, out = dn < 1 || dn > dim, n = dn < 1 ? prevDim + dn : dn > dim ? dn - dim : dn;
      const today = !out && dn === now.getDate() && calM === now.getMonth() && calY === now.getFullYear();
      cells += `<span class="cd${out ? ' out' : ''}${today ? ' today' : ''}">${n}</span>`;
    }
    const mname = new Date(calY, calM, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    popCal.innerHTML = `<div class="cal-hd"><div class="cal-time">${fmt.time(now)}</div><div class="cal-day">${esc(fmt.long(now))}</div></div>
      <div class="cal-nav"><b>${esc(mname)}</b><span><button data-d="-1" aria-label="Mois précédent">${ico('chevL')}</button><button data-d="0" aria-label="Aujourd'hui" class="cal-today">Aujourd'hui</button><button data-d="1" aria-label="Mois suivant">${ico('chevR')}</button></span></div>
      <div class="cal-grid">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span class="cw">${x}</span>`).join('')}${cells}</div>`;
  }
  popCal.addEventListener('click', e => {
    const b = e.target.closest('[data-d]'); if (!b) return; const d = +b.dataset.d;
    if (d === 0) renderCal(); else { calM += d; if (calM < 0) { calM = 11; calY--; } if (calM > 11) { calM = 0; calY++; } renderCal(true); }
  });
  function renderQS() {
    const on = (k, v) => v ? ' on' : '', dk = PREFS.dark(), sh = { macos: 'macOS', windows: 'Windows', linux: 'Linux', mobile: 'Mobile' }[shellName()];
    popQS.innerHTML = `<div class="qs-tiles">
        <button class="qt${on('', dk)}" data-q="dark">${ico(dk ? 'moon' : 'sun')}<span>Thème sombre<small>${dk ? 'Activé' : 'Désactivé'}</small></span></button>
        <button class="qt${on('', PREFS.get('sound'))}" data-q="sound">${ico('volume')}<span>Sons<small>${PREFS.get('sound') ? 'Activés' : 'Coupés'}</small></span></button>
        <button class="qt${on('', PREFS.get('anim'))}" data-q="anim">${ico('refresh')}<span>Animations<small>${PREFS.get('anim') ? 'Activées' : 'Réduites'}</small></span></button>
        <button class="qt${on('', PREFS.get('glass'))}" data-q="glass">${ico('tiles')}<span>Transparence<small>${PREFS.get('glass') ? 'Activée' : 'Désactivée'}</small></span></button>
      </div>
      <label class="qs-vol">${ico('volume')}<input class="rng" type="range" min="0" max="100" value="${Math.round(PREFS.get('volume') * 100)}" data-q="vol" aria-label="Volume"></label>
      <div class="qs-st"><span>${ico('wifi')}${navigator.onLine ? 'Connecté' : 'Hors ligne'}</span>${HUB.battery ? `<span>${ico('battery')}${HUB.battery.pct} %${HUB.battery.charging ? ' · en charge' : ''}</span>` : ''}<span>${ico('monitor')}${sh}</span></div>
      <div class="qs-ft"><span class="qs-u"><span class="avatar sm">AH</span>${esc(S.name)}</span><span class="qs-b"><button data-q="settings" aria-label="Paramètres" title="Paramètres">${ico('gear')}</button><button data-q="lock" aria-label="Verrouiller" title="Verrouiller">${ico('lock')}</button><button data-q="power" aria-label="Alimentation" title="Alimentation">${ico('power')}</button></span></div>`;
    const img = document.createElement('img'); img.alt = ''; img.src = S.avatar + '?s=64&v=4'; img.onerror = () => img.remove(); const av = $('.avatar', popQS); av.appendChild(img);
  }
  popQS.addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b) return; const q = b.dataset.q;
    if (q === 'dark') PREFS.set('theme', PREFS.dark() ? 'light' : 'dark');
    else if (['sound', 'anim', 'glass'].includes(q)) PREFS.set(q, !PREFS.get(q));
    else if (q === 'settings') { closeAll(); HUB.openApp('parametres'); }
    else if (q === 'lock') { closeAll(); HUB.Power.lock(); }
    else if (q === 'power') HUB.menu(power(), { rect: b.getBoundingClientRect(), align: 'right', place: shellName() === 'windows' ? 'above' : 'below', owner: 'qs-power' });
  });
  popQS.addEventListener('input', e => { if (e.target.matches('[data-q=vol]')) PREFS.set('volume', e.target.value / 100); });
  popQS.addEventListener('change', e => { if (e.target.matches('[data-q=vol]')) SFX.beep(880); });
  PREFS.on(k => { if (!popQS.hidden && k !== 'volume') renderQS(); });

  function togglePop(which, trigger) {
    const el = which === 'cal' ? popCal : popQS;
    if (!el.hidden) return closePops();
    closeAll();
    which === 'cal' ? renderCal() : renderQS();
    el.hidden = false; popOwner = which; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
  }
  function closePops() { popCal.hidden = popQS.hidden = true; popOwner = ''; }
  ['b-clock', 'b-clock-c', 't-clock'].forEach(id => { const b = $('#' + id); b.dataset.pop = '1'; b.onclick = () => togglePop('cal'); });
  ['b-qs', 't-sys'].forEach(id => { const b = $('#' + id); b.dataset.pop = '1'; b.onclick = () => togglePop('qs'); });
  addEventListener('pointerdown', e => {
    if (popOwner && !e.target.closest('.pop,[data-pop],#menu')) closePops();
  }, true);

  /* ================= menu des applications ================= */
  const L = $('#launcher'), lq = $('#lq'), lgrid = $('#lgrid'), lrec = $('#lrec');
  HUB.recent = { repo: S.recent, at: null };
  const lapp = a => `<button class="lapp" data-id="${a.id}">${HUB.appIcon(a)}<span>${esc(a.title)}</span></button>`;
  function renderLauncher() {
    const q = lq.value.trim().toLowerCase();
    const all = [...A.sys, ...A.proj, ...A.links];
    const res = q ? all.filter(a => (a.title + ' ' + (a.p ? a.p.tags.join(' ') + ' ' + (a.p.state || '') : '')).toLowerCase().includes(q)) : all;
    lgrid.innerHTML = res.length ? res.map(lapp).join('') : `<p class="empty">Aucun résultat pour « ${esc(lq.value)} ».</p>`;
    $('.lsec h3', L).textContent = q ? 'Résultats' : 'Épinglées';
    $('.lrec', L).hidden = !!q;
    const rp = P.find(p => p.repo === HUB.recent.repo), fo = P.find(p => p.repo === 'portfolio');
    const row = (a, t, s) => `<button class="lrow" data-id="${a.id}">${HUB.appIcon(a)}<span><b>${esc(t)}</b><small>${esc(s)}</small></span></button>`;
    lrec.innerHTML = [
      rp && row(HUB.app('p:' + rp.repo), rp.name, HUB.recent.at ? 'Mis à jour ' + HUB.ago(HUB.recent.at) : 'Projet le plus récent'),
      row(A.links[0], 'GitHub', `github.com/${S.gh}`),
      fo && row(HUB.app('p:' + fo.repo), 'Portfolio', 'Mon site personnel')
    ].filter(Boolean).join('');
  }
  HUB.renderLauncher = renderLauncher;
  function openLauncher() {
    closeAll(); lq.value = ''; renderLauncher(); L.hidden = false;
    L.classList.remove('in'); void L.offsetWidth; L.classList.add('in'); root.dataset.launcher = '1';
    setTimeout(() => lq.focus({ preventScroll: true }), 30);
  }
  function closeLauncher() { if (L.hidden) return; L.hidden = true; delete root.dataset.launcher; }
  const toggleLauncher = () => L.hidden ? openLauncher() : closeLauncher();
  ['d-start', 'd-launch', 'd-grid', 'd-search', 'b-act'].forEach(id => { const b = $('#' + id); b.dataset.pop = '1'; b.onclick = toggleLauncher; });
  lq.addEventListener('input', renderLauncher);
  L.addEventListener('pointerdown', e => { if (!e.target.closest('.lbox') || (shellName() !== 'windows' && !e.target.closest('.lsearch,.lapp,.lrow,.empty,.lsec h3'))) closeLauncher(); });
  L.addEventListener('click', e => {
    const b = e.target.closest('[data-id]'); if (!b) return;
    closeLauncher(); HUB.openApp(b.dataset.id);
  });
  lq.addEventListener('keydown', e => {
    if (e.key === 'Enter') { const f = $('.lapp', lgrid); if (f) { closeLauncher(); HUB.openApp(f.dataset.id); } }
    else if (e.key === 'ArrowDown') { const f = $('.lapp', lgrid); if (f) { f.focus(); e.preventDefault(); } }
  });
  lgrid.addEventListener('keydown', e => {
    if (!e.key.startsWith('Arrow')) return;
    const b = e.target.closest('.lapp'); if (!b) return;
    const n = nearest(b, $$('.lapp', lgrid), e.key.slice(5).toLowerCase());
    if (n) n.focus(); else if (e.key === 'ArrowUp') lq.focus();
    e.preventDefault();
  });
  $('#l-pow').onclick = e => HUB.menu(power(), { rect: e.currentTarget.getBoundingClientRect(), place: 'above', align: 'right', owner: 'lpow' });
  $('#l-pow').dataset.menu = '1';
  $('#l-user').onclick = () => { closeLauncher(); HUB.openApp('apropos'); };

  function closeAll() { closePops(); closeLauncher(); HUB.closeMenu(); }
  HUB.closeAll = closeAll;

  /* ================= raccourcis clavier ================= */
  addEventListener('keydown', e => {
    if (stage() !== 'desk') return;
    if (e.key === 'Escape') { if (popOwner) closePops(); else if (!L.hidden) closeLauncher(); return; }
    if (e.ctrlKey && !e.altKey && !e.metaKey && e.code === 'Space') { e.preventDefault(); toggleLauncher(); return; }
    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      const w = WM.focused;
      if (e.code === 'KeyT') { e.preventDefault(); HUB.openApp('terminal'); }
      else if (e.code === 'KeyW' && w) { e.preventDefault(); WM.close(w.id); }
      else if (e.code === 'KeyM' && w) { e.preventDefault(); WM.minimize(w.id); }
      else if (e.code === 'KeyF' && w) { e.preventDefault(); WM.toggleMax(w.id); }
    }
  });

  /* ================= projet le plus récent (API GitHub) ================= */
  const others = P.filter(p => p.repo !== 'portfolio');
  let cached = null; try { cached = JSON.parse(sessionStorage.getItem('hubos.recent') || 'null'); } catch (_) {}
  if (cached && others.some(p => p.repo === cached.repo)) HUB.recent = { repo: cached.repo, at: new Date(cached.at) };
  HUB.recentReady = cached ? Promise.resolve() : Promise.all(others.map(p => fetch(`https://api.github.com/repos/${S.gh}/${p.repo}`).then(r => r.ok ? r.json() : null).catch(() => null)))
    .then(rs => {
      let best = null;
      rs.forEach((d, i) => { if (d && d.pushed_at && (!best || d.pushed_at > best.t)) best = { t: d.pushed_at, p: others[i] }; });
      if (best) {
        HUB.recent = { repo: best.p.repo, at: new Date(best.t) };
        try { sessionStorage.setItem('hubos.recent', JSON.stringify({ repo: best.p.repo, at: best.t })); } catch (_) {}
        HUB.renderLauncher(); HUB.onRecent && HUB.onRecent();
      }
    });

  /* ================= (re)construction selon le style ================= */
  function build() { buildDock(); buildIcons(); paintBar(); closeAll(); tick(); }
  PREFS.on(k => { if (k === 'shell' || k === 'mobile' || k === '*') build(); });
  build();
})();

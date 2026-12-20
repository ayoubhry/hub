/* Applications : Projets, fenêtre de projet, À propos, Compétences, Contact, Paramètres (le Terminal est dans terminal.js). */
(() => {
  const { S, $, $$, esc, clamp, ghUrl, target, WM } = HUB;
  const P = S.projects, GH = `https://github.com/${S.gh}`, REPOS = `${GH}?tab=repositories`;
  HUB.t0 = Date.now();

  /* ---------- registre ---------- */
  const SYS = [
    { id: 'projets', title: 'Projets', glyph: 'folder', bg: ['#5cbcff', '#2563e8'], w: 900, h: 560, minW: 560, minH: 380 },
    { id: 'apropos', title: 'À propos', glyph: 'user', bg: ['#ffb862', '#ee5a3a'], w: 780, h: 500, minW: 520, minH: 380 },
    { id: 'competences', title: 'Compétences', glyph: 'layers', bg: ['#58e2b4', '#0b9672'], w: 780, h: 520, minW: 480, minH: 360 },
    { id: 'contact', title: 'Contact', glyph: 'mail', bg: ['#ff90b6', '#d63a76'], w: 520, h: 470, minW: 400, minH: 380 },
    { id: 'terminal', title: 'Terminal', glyph: 'terminal', bg: ['#313850', '#0b0e16'], w: 740, h: 470, minW: 420, minH: 280 },
    { id: 'parametres', title: 'Paramètres', glyph: 'gear', bg: ['#b9c2d1', '#667088'], w: 820, h: 560, minW: 560, minH: 400 }
  ];
  const LINKS = [
    { id: 'github', title: 'GitHub', glyph: 'github', bg: ['#3a424c', '#0d1117'], url: GH },
    { id: 'linkedin', title: 'LinkedIn', glyph: 'linkedin', bg: ['#3197e8', '#0a5fb0'], url: S.linkedin }
  ];
  const PROJ = P.map(p => ({ id: 'p:' + p.repo, kind: 'project', p, title: p.name, img: p.img, bg: p.bg, light: p.light, w: 800, h: 580, minW: 480, minH: 380 }));
  const ALL = [...SYS, ...PROJ, ...LINKS];
  HUB.APPS = { sys: SYS, links: LINKS, proj: PROJ, all: ALL, pinned: SYS };
  HUB.app = id => ALL.find(a => a.id === id);

  const RENDER = {};
  HUB.openApp = (id, arg) => {
    const a = HUB.app(id); if (!a) return null;
    if (a.url) { HUB.openUrl(a.url); return null; }
    const fresh = !WM.get(id);
    const w = WM.open(id, {
      app: id, title: a.title, icon: HUB.appIcon(a), w: a.w, h: a.h, minW: a.minW, minH: a.minH,
      key: a.kind === 'project' ? 'project' : id,
      render: win => (a.kind === 'project' ? RENDER.project : RENDER[id])(win, a, arg)
    });
    if (fresh && a.kind === 'project') SFX.play('launch');
    if (arg && arg.tab && w.goto) w.goto(arg.tab);
    return w;
  };
  HUB.openProject = repo => HUB.openApp('p:' + repo);

  const kv = rows => `<dl class="kv">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
  const chips = a => `<div class="tags">${a.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>`;
  const link = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
  const ago = d => {
    const days = Math.round((Date.now() - d) / 864e5), r = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });
    return days < 1 ? "aujourd'hui" : days < 31 ? r.format(-days, 'day') : days < 365 ? r.format(-Math.round(days / 30), 'month') : r.format(-Math.round(days / 365), 'year');
  };
  HUB.ago = ago;
  const coarse = () => PREFS.mobile || matchMedia('(pointer: coarse)').matches;

  /* ================= PROJETS (explorateur de fichiers) ================= */
  RENDER.projets = win => {
    let sel = 0, view = 'grid', q = '';
    const side = `
      <aside class="fx-side">
        <h4>Favoris</h4>
        <button class="fs on">${ico('folder')}<span>Projets</span><small>${P.length}</small></button>
        <a class="fs" href="${GH}" target="_blank" rel="noopener">${ico('github')}<span>GitHub</span></a>
        <a class="fs" href="${esc(S.linkedin)}" target="_blank" rel="noopener">${ico('linkedin')}<span>LinkedIn</span></a>
        <h4>Dépôts</h4>
        <a class="fs" href="${REPOS}" target="_blank" rel="noopener">${ico('ext')}<span>Tous les dépôts</span></a>
      </aside>`;
    win.body.innerHTML = `<div class="fx">${side}
      <section class="fx-main">
        <div class="fx-tool">
          <div class="crumb">${ico('folder')}<b>Projets</b></div>
          <label class="fx-q">${ico('search')}<input type="search" placeholder="Rechercher" aria-label="Rechercher un projet" autocomplete="off"></label>
          <div class="seg seg-ic" role="group" aria-label="Affichage">
            <button data-v="grid" class="on" aria-label="Icônes" title="Icônes">${ico('tiles')}</button>
            <button data-v="list" aria-label="Liste" title="Liste">${ico('list')}</button>
          </div>
        </div>
        <div class="fx-list grid" role="listbox" aria-label="Projets" tabindex="0"></div>
        <footer class="fx-status"></footer>
      </section>
      <aside class="fx-prev"></aside></div>`;
    const list = $('.fx-list', win.body), prev = $('.fx-prev', win.body), stat = $('.fx-status', win.body);
    const shown = () => PROJ.filter(a => !q || (a.title + ' ' + a.p.tags.join(' ') + ' ' + (a.p.state || '')).toLowerCase().includes(q));
    function draw() {
      const L = shown(); sel = clamp(sel, 0, Math.max(0, L.length - 1));
      list.className = 'fx-list ' + view;
      list.innerHTML = L.length ? (view === 'list' ? `<div class="fr fh"><span></span><span>Nom</span><span>Technologies</span><span>Contexte</span></div>` : '') +
        L.map((a, i) => view === 'grid'
          ? `<button class="fi${i === sel ? ' on' : ''}" data-i="${i}" role="option" aria-selected="${i === sel}">${HUB.appIcon(a)}<span class="fn">${esc(a.title)}</span><span class="fm">${esc(a.p.state || a.p.tags[0])}</span></button>`
          : `<button class="fr${i === sel ? ' on' : ''}" data-i="${i}" role="option" aria-selected="${i === sel}">${HUB.appIcon(a)}<span class="fn">${esc(a.title)}</span><span class="ft">${esc(a.p.tags.join(', '))}</span><span class="fm">${esc(a.p.state || '—')}</span></button>`).join('')
        : `<p class="empty">Aucun projet ne correspond à « ${esc(q)} ».</p>`;
      const a = L[sel];
      prev.innerHTML = a ? `<div class="pv-ic">${HUB.appIcon(a)}</div><h2>${esc(a.title)}</h2>${a.p.state ? `<p class="pv-st">${esc(a.p.state)}</p>` : ''}<p class="pv-d">${esc(a.p.desc)}</p>${chips(a.p.tags)}
        <div class="pv-b"><button class="btn pri" data-a="open">Ouvrir</button>${a.p.live ? `<a class="btn" href="${esc(a.p.live)}" target="_blank" rel="noopener">Site ${ico('ext')}</a>` : ''}<a class="btn" href="${ghUrl(a.p)}" target="_blank" rel="noopener">GitHub ${ico('ext')}</a></div>` : '';
      stat.textContent = `${L.length} élément${L.length > 1 ? 's' : ''}${L[sel] ? ' · 1 sélectionné' : ''}`;
    }
    const cur = () => shown()[sel];
    list.addEventListener('click', e => {
      const b = e.target.closest('[data-i]'); if (!b) return;
      const i = +b.dataset.i;
      if (coarse() || i === sel && e.detail > 1) { sel = i; draw(); HUB.openApp(cur().id); return; }
      sel = i; draw(); list.querySelector('.on') && list.querySelector('.on').focus({ preventScroll: true });
    });
    list.addEventListener('dblclick', e => { const b = e.target.closest('[data-i]'); if (b) { sel = +b.dataset.i; draw(); HUB.openApp(cur().id); } });
    list.addEventListener('contextmenu', e => {
      const b = e.target.closest('[data-i]'); if (!b) return; e.preventDefault(); sel = +b.dataset.i; draw();
      HUB.itemMenu(cur(), e.clientX, e.clientY);
    });
    list.addEventListener('keydown', e => {
      const L = shown(); let n = sel;
      const first = list.querySelector('.fi,.fr:not(.fh)'), cols = view === 'grid' && first ? Math.max(1, Math.round(list.clientWidth / (first.offsetWidth + 8))) : 1;
      if (e.key === 'ArrowRight' || (view === 'list' && e.key === 'ArrowDown')) n++;
      else if (e.key === 'ArrowLeft' || (view === 'list' && e.key === 'ArrowUp')) n--;
      else if (e.key === 'ArrowDown') n += cols; else if (e.key === 'ArrowUp') n -= cols;
      else if (e.key === 'Enter') { if (cur()) HUB.openApp(cur().id); e.preventDefault(); return; }
      else return;
      sel = clamp(n, 0, L.length - 1); draw(); const el = list.querySelector('.on'); el && el.focus({ preventScroll: true }); e.preventDefault();
    });
    prev.addEventListener('click', e => { if (e.target.closest('[data-a=open]') && cur()) HUB.openApp(cur().id); });
    $('.seg', win.body).addEventListener('click', e => {
      const b = e.target.closest('[data-v]'); if (!b) return; view = b.dataset.v;
      $$('.seg button', win.body).forEach(x => x.classList.toggle('on', x === b)); draw();
    });
    $('.fx-q input', win.body).addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); sel = 0; draw(); });
    draw();
  };

  /* ================= FENÊTRE D'UN PROJET ================= */
  RENDER.project = (win, a) => {
    const p = a.p, uu = p.live ? new URL(p.live) : null, host = uu ? uu.host + (uu.pathname.length > 1 ? uu.pathname.replace(/\/$/, '') : '') : '';
    const a1 = p.bg[0], a2 = p.bg[1];
    win.body.innerHTML = `<div class="pj${p.light ? ' light' : ''}">
      <header class="pj-hero" style="--a:${a1};--b:${a2}">
        <div class="pj-ic">${HUB.appIcon(a)}</div>
        <div class="pj-hd"><h1>${esc(p.name)}</h1><p>${esc(p.state || p.tags.join(' · '))}</p></div>
      </header>
      ${p.live ? `<div class="pj-tabs" role="tablist"><button role="tab" class="on" data-t="det">Détails</button><button role="tab" data-t="live">Aperçu en direct</button></div>` : ''}
      <div class="pj-page pj-det">
        <p class="pj-desc">${esc(p.desc)}</p>
        ${chips(p.tags)}
        ${kv([
          ['Dépôt', link(ghUrl(p), `github.com/${S.gh}/${p.repo}`)],
          ['Site', p.live ? link(p.live, host) : 'Pas de version en ligne : application locale, code source sur GitHub.'],
          ...(p.state ? [['Contexte', esc(p.state)]] : [])
        ])}
        <div class="pj-act">
          ${p.live ? `<a class="btn pri" href="${esc(p.live)}" target="_blank" rel="noopener">Ouvrir le site ${ico('ext')}</a><a class="btn" href="${ghUrl(p)}" target="_blank" rel="noopener">Voir sur GitHub ${ico('ext')}</a>`
          : `<a class="btn pri" href="${ghUrl(p)}" target="_blank" rel="noopener">Voir sur GitHub ${ico('ext')}</a>`}
          <button class="btn" data-copy>${ico('copy')}Copier le lien</button>
        </div>
      </div>
      ${p.live ? `<div class="pj-page pj-live" hidden>
        <div class="br-bar"><button class="br-b" data-r aria-label="Actualiser" title="Actualiser">${ico('refresh')}</button>
          <div class="br-url">${ico('lock')}<span>${esc(host)}</span></div>
          <a class="br-b" href="${esc(p.live)}" target="_blank" rel="noopener" aria-label="Ouvrir dans un nouvel onglet" title="Ouvrir dans un nouvel onglet">${ico('ext')}</a></div>
        <div class="br-view"><div class="br-load"><i class="spin"></i>Chargement de ${esc(host)}…</div></div>
        <div class="br-foot">Rien ne s'affiche ? ${link(p.live, 'Ouvre le site dans un nouvel onglet')}.</div>
      </div>` : ''}
    </div>`;
    const root = win.body;
    $('[data-copy]', root).onclick = () => HUB.copy(target(p));
    if (!p.live) return;
    let frame;
    const showTab = t => {
      $$('.pj-tabs button', root).forEach(b => b.classList.toggle('on', b.dataset.t === t));
      $('.pj-det', root).hidden = t !== 'det'; $('.pj-live', root).hidden = t !== 'live';
      root.classList.toggle('is-live', t === 'live');
      if (t === 'live' && !frame) {
        frame = document.createElement('iframe'); frame.title = 'Aperçu de ' + p.name; frame.src = p.live;
        frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');
        frame.referrerPolicy = 'no-referrer';
        frame.addEventListener('load', () => { const l = $('.br-load', root); l && l.remove(); });
        $('.br-view', root).appendChild(frame);
        setTimeout(() => { const l = $('.br-load', root); if (l) l.innerHTML = `Ce site ne s'affiche pas ici.<br>${link(p.live, 'Ouvre-le dans un nouvel onglet')}.`; }, 9000);
      }
    };
    $('.pj-tabs', root).addEventListener('click', e => { const b = e.target.closest('button'); if (b) showTab(b.dataset.t); });
    $('[data-r]', root).onclick = () => { if (frame) { const u = frame.src; frame.src = 'about:blank'; setTimeout(() => frame.src = u, 40); } };
    win.goto = t => showTab(t === 'live' ? 'live' : 'det');
  };

  /* ================= À PROPOS ================= */
  RENDER.apropos = win => {
    const up = () => { const m = Math.max(1, Math.round((Date.now() - HUB.t0) / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
    const names = { macos: 'macOS', windows: 'Windows', linux: 'Linux', mobile: 'Mobile' };
    win.body.innerHTML = `<div class="ab">
      <section class="ab-me">
        <div class="avatar xl">AH<img src="${esc(S.avatar)}?s=240&v=4" alt="" onerror="this.remove()"></div>
        <h1>${esc(S.name)}</h1>
        <p class="role">${esc(S.role)}, à ${esc(S.city)}</p>
        <p class="txt">${esc(S.about)}</p>
        <div class="ab-act">
          <button class="btn pri" data-o="projets">Voir les projets</button>
          <button class="btn" data-o="contact">Contact</button>
          <a class="btn" href="${GH}" target="_blank" rel="noopener">${ico('github')}GitHub</a>
          <a class="btn" href="${esc(S.linkedin)}" target="_blank" rel="noopener">${ico('linkedin')}LinkedIn</a>
        </div>
      </section>
      <section class="ab-sys">
        <h2>Ce système</h2>
        ${kv([
          ['Système', 'HubOS 1.0'],
          ['Session', `<span class="mono">${esc(S.gh)}@hub</span>`],
          ['Formation', 'BTS SIO option SISR'],
          ['Ville', esc(S.city)],
          ['Projets', String(P.length)],
          ['Bureau', names[document.documentElement.dataset.shell] || ''],
          ['Thème', PREFS.dark() ? 'Sombre' : 'Clair'],
          ['Session ouverte', up()]
        ])}
      </section></div>`;
    win.body.addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b) HUB.openApp(b.dataset.o); });
  };

  /* ================= COMPÉTENCES ================= */
  RENDER.competences = win => {
    win.body.innerHTML = `<div class="sk"><header><h1>Compétences</h1><p>Regroupées par domaine, avec le projet ou la formation où je les ai mises en pratique.</p></header>
      <div class="sk-grid">${(S.skills || []).map(k => `<section class="sk-c"><h3>${esc(k.t)}</h3><p>${esc(k.n || '')}</p>${chips(k.items)}</section>`).join('')}</div></div>`;
  };

  /* ================= CONTACT ================= */
  RENDER.contact = win => {
    const rows = [
      { glyph: 'mail', bg: ['#ff90b6', '#d63a76'], t: 'E-mail', v: S.email, href: 'mailto:' + S.email, copy: S.email, act: 'Écrire' },
      { glyph: 'linkedin', bg: ['#3197e8', '#0a5fb0'], t: 'LinkedIn', v: S.linkedin.replace(/^https?:\/\/(fr\.)?/, ''), href: S.linkedin, copy: S.linkedin },
      { glyph: 'github', bg: ['#3a424c', '#0d1117'], t: 'GitHub', v: `github.com/${S.gh}`, href: GH, copy: GH }
    ];
    win.body.innerHTML = `<div class="ct">
      <header><div class="avatar lg">AH<img src="${esc(S.avatar)}?s=160&v=4" alt="" onerror="this.remove()"></div><div><h1>${esc(S.name)}</h1><p>${esc(S.role)}</p></div></header>
      <ul class="ct-list">${rows.map((r, i) => `<li><a class="ct-row" href="${esc(r.href)}" target="_blank" rel="noopener">${HUB.appIcon(r)}<span class="ct-tx"><small>${r.t}</small><b>${esc(r.v)}</b></span><span class="ct-go">${ico('ext')}</span></a>
        <button class="ct-cp" data-i="${i}" aria-label="Copier ${r.t}" title="Copier">${ico('copy')}</button></li>`).join('')}</ul>
      <div class="ct-foot"><a class="btn pri" href="mailto:${esc(S.email)}">${ico('mail')}Écrire un e-mail</a></div></div>`;
    win.body.addEventListener('click', e => { const b = e.target.closest('.ct-cp'); if (b) HUB.copy(rows[+b.dataset.i].copy, rows[+b.dataset.i].t + ' copié'); });
  };

  /* ================= TERMINAL ================= */
  RENDER.terminal = win => HUB.Terminal(win);

  /* ================= PARAMÈTRES ================= */
  RENDER.parametres = win => {
    const WALLS = [['aurore', 'Aurore'], ['reseau', 'Réseau'], ['dune', 'Dune'], ['uni', 'Uni']];
    const ACC = [['blue', 'Bleu'], ['violet', 'Violet'], ['pink', 'Rose'], ['orange', 'Orange'], ['green', 'Vert'], ['teal', 'Turquoise']];
    const SH = [['auto', 'Automatique'], ['macos', 'macOS'], ['windows', 'Windows'], ['linux', 'Linux']];
    const CATS = [['apparence', 'Apparence', 'palette'], ['bureau', 'Bureau', 'monitor'], ['son', 'Son et affichage', 'volume'], ['demarrage', 'Démarrage', 'power'], ['raccourcis', 'Raccourcis', 'keyboard'], ['systeme', 'Système', 'info']];
    let cat = 'apparence';
    const sw = (k, t, d) => `<div class="sr"><div class="sx"><b>${t}</b>${d ? `<small>${d}</small>` : ''}</div><button class="sw${PREFS.get(k) ? ' on' : ''}" role="switch" aria-checked="${!!PREFS.get(k)}" aria-label="${t}" data-sw="${k}"><i></i></button></div>`;
    const seg = (k, t, opts, d) => `<div class="sr col"><div class="sx"><b>${t}</b>${d ? `<small>${d}</small>` : ''}</div><div class="seg" role="group" aria-label="${t}">${opts.map(([v, l]) => `<button data-set="${k}" data-v="${v}" class="${PREFS.get(k) === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>`;
    const KB = [['Ctrl + Espace', 'Ouvrir le menu des applications'], ['Alt + T', 'Ouvrir le Terminal'], ['Alt + W', 'Fermer la fenêtre active'], ['Alt + M', 'Réduire la fenêtre active'], ['Alt + F', 'Agrandir ou restaurer la fenêtre'], ['Échap', 'Fermer un menu'], ['Double-clic', 'Ouvrir un projet ou agrandir une fenêtre'], ['Clic droit', 'Menu contextuel sur le bureau et les icônes']];
    const shellMini = k => `<span class="shp shp-${k}"><i class="sb"></i><i class="sd"></i><i class="sw1"></i><i class="sw2"></i></span>`;
    const PANES = {
      apparence: () => `<h2>Apparence</h2>
        ${seg('theme', 'Thème', [['auto', 'Automatique'], ['light', 'Clair'], ['dark', 'Sombre']], 'Automatique suit les réglages de votre appareil.')}
        <div class="sr col"><div class="sx"><b>Couleur d'accentuation</b></div><div class="swatches" role="group" aria-label="Couleur d'accentuation">${ACC.map(([v, l]) => `<button class="swt swt-${v}${PREFS.get('accent') === v ? ' on' : ''}" data-set="accent" data-v="${v}" aria-label="${l}" title="${l}">${ico('check')}</button>`).join('')}</div></div>
        <div class="sr col"><div class="sx"><b>Fond d'écran</b></div><div class="walls" role="group" aria-label="Fond d'écran">${WALLS.map(([v, l]) => `<button class="wl${PREFS.get('wall') === v ? ' on' : ''}" data-set="wall" data-v="${v}"><span class="wpt wpt-${v}"></span><em>${l}</em></button>`).join('')}</div></div>`,
      bureau: () => `<h2>Bureau</h2>
        <div class="sr col"><div class="sx"><b>Style du système</b><small>Barre des menus, dock, boutons des fenêtres. Automatique reprend le style de votre ordinateur (${({ macos: 'macOS', windows: 'Windows', linux: 'Linux' })[PREFS.detectShell()]}).</small></div>
        <div class="shells" role="group" aria-label="Style du système">${SH.map(([v, l]) => `<button class="sh${PREFS.get('shell') === v ? ' on' : ''}" data-set="shell" data-v="${v}">${shellMini(v === 'auto' ? PREFS.detectShell() : v)}<em>${l}</em></button>`).join('')}</div></div>
        ${sw('glass', 'Transparence', 'Fenêtres et barres translucides. Désactivez pour alléger l\'affichage.')}
        ${sw('depth', 'Effet de profondeur', 'Le fond d\'écran suit légèrement la souris.')}`,
      son: () => `<h2>Son et affichage</h2>
        ${sw('sound', 'Sons du système', 'Ouverture de session, ouverture d\'un projet, notifications.')}
        <div class="sr"><div class="sx"><b>Volume</b></div><input class="rng" type="range" min="0" max="100" value="${Math.round(PREFS.get('volume') * 100)}" data-vol aria-label="Volume"></div>
        ${sw('anim', 'Animations', 'Ouverture, réduction et déplacement des fenêtres.')}
        ${sw('clock24', 'Horloge 24 heures', 'Désactivez pour un affichage 12 heures (am / pm).')}`,
      demarrage: () => `<h2>Démarrage</h2>
        ${sw('intro', 'Écran de démarrage', 'Démarrage et écran de verrouillage à l\'ouverture du site, une fois par onglet.')}
        ${sw('welcome', 'Ouvrir « À propos » à la connexion', 'Affiche la fenêtre de présentation après l\'ouverture de session.')}
        <div class="sr"><div class="sx"><b>Verrouiller la session</b><small>Retourne à l'écran de verrouillage.</small></div><button class="btn" data-do="lock">${ico('lock')}Verrouiller</button></div>
        <div class="sr"><div class="sx"><b>Redémarrer</b><small>Rejoue le démarrage complet.</small></div><button class="btn" data-do="restart">${ico('restart')}Redémarrer</button></div>`,
      raccourcis: () => `<h2>Raccourcis</h2><ul class="kb">${KB.map(([k, t]) => `<li><span>${t}</span><span class="keys">${k.split(' + ').map(x => `<kbd>${x}</kbd>`).join('')}</span></li>`).join('')}</ul>`,
      systeme: () => `<h2>Système</h2>
        <div class="sys-card"><span class="sys-mark">${ico('hub')}</span><div><b>HubOS 1.0</b><small>Le hub de projets de ${esc(S.name)}, en HTML, CSS et JavaScript.</small></div></div>
        ${kv([['Session', `<span class="mono">${esc(S.gh)}@hub</span>`], ['Dépôt', link(GH + '/hub', `github.com/${S.gh}/hub`)], ['Licence', 'MIT']])}
        <div class="sr"><div class="sx"><b>Rétablir les paramètres par défaut</b><small>Thème, couleur, fond d'écran, style du bureau, son et affichage.</small></div><button class="btn danger" data-do="reset">Rétablir</button></div>`
    };
    win.body.innerHTML = `<div class="st"><nav class="st-nav" aria-label="Catégories"></nav><section class="st-pane"></section></div>`;
    const nav = $('.st-nav', win.body), pane = $('.st-pane', win.body);
    function draw() {
      const sc = pane.scrollTop;
      nav.innerHTML = CATS.map(([id, t, g]) => `<button class="${id === cat ? 'on' : ''}" data-c="${id}">${ico(g)}<span>${t}</span></button>`).join('');
      pane.innerHTML = PANES[cat](); pane.scrollTop = sc;
    }
    nav.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { cat = b.dataset.c; draw(); pane.scrollTop = 0; } });
    pane.addEventListener('click', e => {
      const s = e.target.closest('[data-sw]'); if (s) { PREFS.set(s.dataset.sw, !PREFS.get(s.dataset.sw)); return; }
      const o = e.target.closest('[data-set]'); if (o) { PREFS.set(o.dataset.set, o.dataset.v); return; }
      const d = e.target.closest('[data-do]'); if (!d) return;
      if (d.dataset.do === 'lock') HUB.Power.lock(); else if (d.dataset.do === 'restart') HUB.Power.restart();
      else if (d.dataset.do === 'reset') { PREFS.reset(); HUB.toast({ title: 'Paramètres rétablis', icon: 'check', ms: 2400 }); }
    });
    pane.addEventListener('input', e => { if (e.target.matches('[data-vol]')) PREFS.set('volume', e.target.value / 100); });
    pane.addEventListener('change', e => { if (e.target.matches('[data-vol]')) SFX.beep(880); });
    const un = PREFS.on(k => { if (k !== 'volume') draw(); });
    win.goto = t => { if (CATS.some(c => c[0] === t)) { cat = t; draw(); } };
    draw();
    return un;
  };

  /* ---------- menu contextuel d'un projet ou d'un lien ---------- */
  HUB.itemMenu = (a, x, y) => {
    if (a.url) return HUB.menu([{ t: 'Ouvrir', ic: 'ext', f: () => HUB.openUrl(a.url) }, { t: 'Copier le lien', ic: 'copy', f: () => HUB.copy(a.url) }], { x, y });
    if (a.kind !== 'project') return HUB.menu([{ t: 'Ouvrir', ic: 'folder', f: () => HUB.openApp(a.id) }], { x, y });
    const p = a.p;
    HUB.menu([
      { t: 'Ouvrir', ic: 'folder', f: () => HUB.openApp(a.id) },
      ...(p.live ? [{ t: 'Aperçu en direct', ic: 'globe', f: () => HUB.openApp(a.id, { tab: 'live' }) }, { t: 'Ouvrir le site', ic: 'ext', f: () => HUB.openUrl(p.live) }] : []),
      { t: 'Voir sur GitHub', ic: 'github', f: () => HUB.openUrl(ghUrl(p)) },
      { sep: 1 },
      { t: 'Copier le lien', ic: 'copy', f: () => HUB.copy(target(p)) }
    ], { x, y });
  };
})();

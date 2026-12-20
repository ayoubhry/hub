/* Terminal : mini système de fichiers (~/projets, a-propos.txt…) et commandes, construit à partir de data.js. */
(() => {
  const { S, esc, clamp, $, WM, ghUrl } = HUB;
  const P = S.projects, GH = `https://github.com/${S.gh}`;
  const norm = s => String(s).toLowerCase().replace(/\.(md|txt)$/, '').replace(/[^a-z0-9]/g, '');
  const linkify = h => h.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');

  /* ---------- système de fichiers virtuel ---------- */
  const projFile = p => [
    `# ${p.name}`, '', p.desc, '',
    `Technologies : ${p.tags.join(', ')}`,
    ...(p.state ? [`Contexte      : ${p.state}`] : []),
    `Dépôt         : ${ghUrl(p)}`,
    `Site          : ${p.live || 'pas de version en ligne (application locale)'}`
  ];
  const FS = {
    d: {
      'a-propos.txt': { f: () => [S.name, S.role + ', à ' + S.city, '', S.about] },
      'competences.txt': { f: () => (S.skills || []).flatMap(k => [`${k.t}`, `  ${k.n || ''}`, `  ${k.items.join(' · ')}`, '']) },
      'contact.txt': { f: () => [`E-mail   : ${S.email}`, `LinkedIn : ${S.linkedin}`, `GitHub   : ${GH}`] },
      projets: { d: Object.fromEntries(P.map(p => [p.repo + '.md', { f: () => projFile(p), p }])) }
    }
  };
  const walk = parts => { let n = FS; for (const x of parts) { if (!n.d || !n.d[x]) return null; n = n.d[x]; } return n; };
  function resolve(path, cwd) {
    let parts = (!path || path === '~') ? [] : (/^(~|\/)/.test(path) ? [] : [...cwd]);
    (path || '').replace(/^(~|\/)/, '').split('/').filter(Boolean).forEach(x => { if (x === '..') parts.pop(); else if (x !== '.') parts.push(x); });
    return { parts, node: walk(parts) };
  }

  HUB.Terminal = win => {
    const t0 = HUB.t0;
    let cwd = [], hist = [], hi = 0, draft = '';
    win.body.innerHTML = `<div class="tm"><div class="tm-out" role="log" aria-live="polite"></div>
      <form class="tm-in" autocomplete="off"><label class="tm-ps" for="tm-i-${win.id.replace(/\W/g, '')}"></label><input class="tm-input" id="tm-i-${win.id.replace(/\W/g, '')}" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Commande"></form></div>`;
    const tm = $('.tm', win.body), out = $('.tm-out', win.body), form = $('.tm-in', win.body), inp = $('.tm-input', win.body), ps = $('.tm-ps', win.body);
    const path = () => '~' + (cwd.length ? '/' + cwd.join('/') : '');
    const prompt = () => `<span class="t-ok">${esc(S.gh)}@hub</span><span class="t-dim">:</span><span class="t-ac">${esc(path())}</span><span class="t-dim">$</span>`;
    const setPs = () => { ps.innerHTML = prompt(); };
    const line = (h, c = '') => { const d = document.createElement('div'); d.className = 'tl ' + c; d.innerHTML = h; out.appendChild(d); return d; };
    const txt = (s, c) => line(linkify(esc(s)) || '&nbsp;', c);
    const cmdBtn = (cmd, label) => `<button type="button" class="tcmd" data-cmd="${esc(cmd)}">${esc(label || cmd)}</button>`;
    const bottom = () => { tm.scrollTop = tm.scrollHeight; };

    const APPNAMES = { projets: 'projets', projects: 'projets', files: 'projets', fichiers: 'projets', apropos: 'apropos', about: 'apropos', competences: 'competences', skills: 'competences', contact: 'contact', mail: 'contact', terminal: 'terminal', parametres: 'parametres', settings: 'parametres', reglages: 'parametres' };
    const findTarget = a => {
      const n = norm(a); if (!n) return null;
      if (n === 'github') return { url: GH }; if (n === 'linkedin') return { url: S.linkedin };
      if (APPNAMES[n]) return { app: APPNAMES[n] };
      const p = P.find(x => norm(x.repo) === n || norm(x.name) === n); return p ? { app: 'p:' + p.repo } : null;
    };
    const shellNames = { macos: 'macOS', windows: 'Windows', linux: 'Linux', mobile: 'Mobile' };

    const C = {
      help: { d: 'Affiche cette aide', f() {
        txt('Commandes disponibles', 't-ac');
        const rows = Object.entries(C).filter(([, v]) => !v.hide).map(([k, v]) => `<span class="th-k">${cmdBtn(k + (v.u ? ' ' : ''), k)}</span><span class="t-dim">${esc(v.u ? v.u + '  ' : '')}${esc(v.d)}</span>`);
        line(`<div class="tgrid">${rows.join('')}</div>`);
        txt('Astuce : Tab complète les noms, ↑ ↓ rappellent l\'historique, Ctrl+L efface l\'écran.', 't-dim');
      } },
      ls: { u: '[dossier]', d: 'Liste le contenu d\'un dossier', f(a) {
        const arg = a.find(x => !x.startsWith('-')), r = resolve(arg, cwd);
        if (!r.node) return txt(`ls: ${arg} : fichier ou dossier introuvable`, 't-err');
        if (!r.node.d) return txt(arg);
        const long = a.includes('-l');
        const names = Object.keys(r.node.d).sort((x, y) => (!!r.node.d[y].d) - (!!r.node.d[x].d) || x.localeCompare(y));
        const base = r.parts.length ? r.parts.join('/') + '/' : '';
        const item = n => { const e = r.node.d[n], isD = !!e.d; const cmd = isD ? 'cd ' + base + n : e.p ? 'open ' + e.p.repo : 'cat ' + base + n; return `<button type="button" class="tcmd ${isD ? 't-ac' : e.p ? 't-ok' : ''}" data-cmd="${esc(cmd)}">${esc(n)}${isD ? '/' : ''}</button>`; };
        if (long) names.forEach(n => { const e = r.node.d[n]; line(`<span class="t-dim">${e.d ? 'drwxr-xr-x' : '-rw-r--r--'}  ${esc(S.gh)}</span>  ${item(n)}${e.p ? `  <span class="t-dim">${esc(e.p.tags.join(', '))}</span>` : ''}`); });
        else line(`<div class="tls">${names.map(item).join('')}</div>`);
      } },
      cd: { u: '[dossier]', d: 'Change de dossier', f(a) {
        const r = resolve(a[0], cwd);
        if (!r.node) return txt(`cd: ${a[0]} : dossier introuvable`, 't-err');
        if (!r.node.d) return txt(`cd: ${a[0]} : n'est pas un dossier`, 't-err');
        cwd = r.parts; setPs();
      } },
      pwd: { d: 'Affiche le dossier courant', f() { txt('/home/' + S.gh + (cwd.length ? '/' + cwd.join('/') : '')); } },
      cat: { u: '<fichier>', d: 'Affiche un fichier', f(a) {
        if (!a.length) return txt('cat: indique un fichier, par exemple « cat a-propos.txt »', 't-err');
        a.forEach(x => { const r = resolve(x, cwd);
          if (!r.node) txt(`cat: ${x} : fichier introuvable`, 't-err'); else if (r.node.d) txt(`cat: ${x} : est un dossier`, 't-err');
          else r.node.f().forEach((l, i) => txt(l, l.startsWith('# ') ? 't-ac' : '')); });
      } },
      tree: { d: 'Affiche l\'arborescence', f() {
        const rows = [`<span class="t-ac">~</span>`];
        (function rec(n, pre) { const k = Object.keys(n.d); k.forEach((name, i) => { const last = i === k.length - 1, e = n.d[name]; rows.push(`<span class="t-dim">${pre}${last ? '└── ' : '├── '}</span><span class="${e.d ? 't-ac' : ''}">${esc(name)}${e.d ? '/' : ''}</span>`); if (e.d) rec(e, pre + (last ? '    ' : '│   ')); }); })(FS, '');
        line(`<pre class="tpre">${rows.join('\n')}</pre>`);
      } },
      open: { u: '<nom>', d: 'Ouvre un projet, une application ou un lien', f(a) {
        if (!a.length) return txt('open: indique un nom, par exemple « open portfolio ». Disponibles : projets, apropos, competences, contact, parametres, github, linkedin et les projets.', 't-err');
        const t = findTarget(a.join(' ')) || findTarget(a[0]);
        if (!t) return txt(`open: ${a.join(' ')} : introuvable. Essaie « ls projets ».`, 't-err');
        if (t.url) { HUB.openUrl(t.url); txt('Ouverture de ' + t.url + '…', 't-dim'); } else { HUB.openApp(t.app); txt('Ouverture…', 't-dim'); }
      } },
      projects: { d: 'Liste mes projets', f() {
        P.forEach(p => line(`${cmdBtn('open ' + p.repo, p.name)}<span class="t-dim">  ${esc(p.tags.join(', '))}${p.state ? ' · ' + esc(p.state) : ''}</span>`));
        txt('Tape « open <nom> » pour ouvrir un projet.', 't-dim');
      } },
      skills: { d: 'Affiche mes compétences', f() { (S.skills || []).forEach(k => { line(`<span class="t-ac">${esc(k.t)}</span>`); txt('  ' + (k.n || ''), 't-dim'); txt('  ' + k.items.join(' · ')); }); } },
      contact: { d: 'Affiche mes coordonnées', f() { C.cat.f(['~/contact.txt']); } },
      whoami: { d: 'Affiche l\'utilisateur', f() { txt(S.gh); } },
      hostname: { d: 'Affiche le nom de la machine', f() { txt('hub'); }, hide: 1 },
      neofetch: { d: 'Informations système', f() {
        const art = ['      .-----.', '      |  o  |', "      '-----'", '       /   \\', ' .-----.   .-----.', ' |  o  |   |  o  |', " '-----'   '-----'"];
        const m = Math.max(1, Math.round((Date.now() - t0) / 60000));
        const info = [
          [`${S.gh}@hub`, ''], ['─'.repeat(S.gh.length + 4), ''],
          ['OS', 'HubOS 1.0'], ['Formation', 'BTS SIO option SISR'], ['Ville', S.city], ['Projets', String(P.length)],
          ['Bureau', shellNames[document.documentElement.dataset.shell] || ''], ['Thème', PREFS.dark() ? 'sombre' : 'clair'],
          ['Session ouverte', m + ' min'], ['Shell', 'hub-term']
        ];
        const L = Math.max(art.length, info.length), pad = s => s + ' '.repeat(22 - s.length);
        let h = ''; for (let i = 0; i < L; i++) { const a = art[i] || '', r = info[i];
          h += `<span class="t-ac">${esc(pad(a))}</span>` + (r ? (r[1] ? `<span class="t-ok">${esc(r[0])}</span>: ${esc(r[1])}` : `<span class="t-ok">${esc(r[0])}</span>`) : '') + '\n'; }
        line(`<pre class="tpre">${h}</pre>`);
      } },
      date: { d: 'Affiche la date et l\'heure', f() { txt(new Date().toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'medium' })); } },
      uptime: { d: 'Durée de la session', f() { const m = Math.max(1, Math.round((Date.now() - t0) / 60000)); txt(`session ouverte depuis ${m} min`); }, hide: 1 },
      uname: { d: 'Nom du système', f(a) { txt(a.includes('-a') ? 'HubOS hub 1.0 (JavaScript, dans le navigateur)' : 'HubOS'); }, hide: 1 },
      echo: { u: '<texte>', d: 'Répète le texte', f(a) { txt(a.join(' ')); } },
      theme: { u: '[auto|clair|sombre]', d: 'Change le thème', f(a) {
        const m = { auto: 'auto', clair: 'light', light: 'light', sombre: 'dark', dark: 'dark' }, v = m[(a[0] || '').toLowerCase()];
        if (!a.length) return txt('Thème : ' + ({ auto: 'automatique', light: 'clair', dark: 'sombre' })[PREFS.get('theme')] + '. Essaie « theme sombre ».');
        if (!v) return txt('theme: valeurs possibles : auto, clair, sombre', 't-err');
        PREFS.set('theme', v); txt('Thème mis à jour.', 't-dim');
      } },
      shell: { u: '[macos|windows|linux|auto]', d: 'Change le style du bureau', f(a) {
        const v = (a[0] || '').toLowerCase();
        if (!a.length) return txt('Style du bureau : ' + (PREFS.get('shell') === 'auto' ? 'automatique (' + shellNames[PREFS.detectShell()] + ')' : shellNames[PREFS.get('shell')]) + '. Essaie « shell windows ».');
        if (!PREFS.OPT.shell.includes(v)) return txt('shell: valeurs possibles : auto, macos, windows, linux', 't-err');
        PREFS.set('shell', v); txt('Bureau mis à jour.', 't-dim');
      } },
      wallpaper: { u: '[aurore|reseau|dune|uni]', d: 'Change le fond d\'écran', f(a) {
        const v = (a[0] || '').toLowerCase().replace('é', 'e');
        if (!PREFS.OPT.wall.includes(v)) return txt('wallpaper: choisis parmi ' + PREFS.OPT.wall.join(', '), 't-err');
        PREFS.set('wall', v); txt('Fond d\'écran mis à jour.', 't-dim');
      } },
      history: { d: 'Historique des commandes', f() { hist.forEach((h, i) => txt(String(i + 1).padStart(3) + '  ' + h)); }, hide: 1 },
      clear: { d: 'Efface l\'écran', f() { out.innerHTML = ''; } },
      lock: { d: 'Verrouille la session', f() { HUB.Power.lock(); } },
      reboot: { d: 'Redémarre HubOS', f() { HUB.Power.restart(); } },
      shutdown: { d: 'Éteint HubOS', f() { HUB.Power.off(); } },
      exit: { d: 'Ferme le terminal', f() { win.close(); } },
      sudo: { d: '', hide: 1, f() { txt(`${S.gh} n'est pas dans le fichier sudoers. Cet incident sera signalé.`, 't-err'); } }
    };
    C.restart = C.reboot; C.poweroff = C.shutdown; C.ll = { hide: 1, f: a => C.ls.f(['-l', ...a]) };

    function run(raw) {
      const s = raw.trim();
      line(`<span class="tl-p">${prompt()}</span> ${esc(raw)}`);
      if (!s) return;
      if (hist[hist.length - 1] !== s) hist.push(s);
      hi = hist.length; draft = '';
      const parts = s.match(/"[^"]*"|'[^']*'|\S+/g).map(x => x.replace(/^["']|["']$/g, ''));
      const cmd = parts[0].toLowerCase(), c = C[cmd];
      if (!c) txt(`hub: ${parts[0]} : commande introuvable. Tape « help ».`, 't-err');
      else { try { c.f(parts.slice(1)); } catch (e) { txt('Erreur : ' + e.message, 't-err'); } }
    }

    /* ---------- complétion avec Tab ---------- */
    function complete() {
      const v = inp.value, sp = v.lastIndexOf(' '), head = v.slice(0, sp + 1), word = v.slice(sp + 1);
      let pool;
      if (sp < 0) pool = Object.keys(C).filter(k => !C[k].hide);
      else {
        const cmd = v.split(' ')[0].toLowerCase();
        if (cmd === 'open') pool = [...Object.keys(APPNAMES).filter((k, i, a) => ['projets', 'apropos', 'competences', 'contact', 'parametres'].includes(k)), 'github', 'linkedin', ...P.map(p => p.repo)];
        else if (['theme'].includes(cmd)) pool = ['auto', 'clair', 'sombre'];
        else if (cmd === 'shell') pool = PREFS.OPT.shell; else if (cmd === 'wallpaper') pool = PREFS.OPT.wall;
        else {
          const slash = word.lastIndexOf('/'), dir = word.slice(0, slash + 1), r = resolve(dir || '.', cwd);
          pool = r.node && r.node.d ? Object.keys(r.node.d).map(n => dir + n + (r.node.d[n].d ? '/' : '')) : [];
        }
      }
      const m = pool.filter(x => x.toLowerCase().startsWith(word.toLowerCase()));
      if (!m.length) return;
      if (m.length === 1) { inp.value = head + m[0] + (m[0].endsWith('/') ? '' : ' '); return; }
      let p = m[0]; m.forEach(x => { while (!x.toLowerCase().startsWith(p.toLowerCase())) p = p.slice(0, -1); });
      if (p.length > word.length) inp.value = head + p;
      else line(`<span class="tl-p">${prompt()}</span> ${esc(v)}`), line(`<div class="tls">${m.map(x => `<span>${esc(x)}</span>`).join('')}</div>`);
    }

    form.addEventListener('submit', e => { e.preventDefault(); const v = inp.value; inp.value = ''; run(v); bottom(); });
    inp.addEventListener('keydown', e => {
      if (e.key === 'ArrowUp') { if (hi === hist.length) draft = inp.value; if (hi > 0) inp.value = hist[--hi]; e.preventDefault(); }
      else if (e.key === 'ArrowDown') { if (hi < hist.length) { hi++; inp.value = hi === hist.length ? draft : hist[hi]; } e.preventDefault(); }
      else if (e.key === 'Tab') { e.preventDefault(); complete(); bottom(); }
      else if (e.ctrlKey && e.key.toLowerCase() === 'l') { e.preventDefault(); out.innerHTML = ''; }
      else if (e.ctrlKey && e.key.toLowerCase() === 'c') { if (inp.selectionStart === inp.selectionEnd) { e.preventDefault(); line(`<span class="tl-p">${prompt()}</span> ${esc(inp.value)}<span class="t-dim">^C</span>`); inp.value = ''; bottom(); } }
    });
    tm.addEventListener('click', e => {
      const b = e.target.closest('.tcmd');
      if (b) { run(b.dataset.cmd); bottom(); inp.focus(); return; }
      if (!e.target.closest('a') && getSelection().isCollapsed) inp.focus();
    });
    setPs();
    line(`<span class="t-ac">HubOS 1.0</span> <span class="t-dim">· terminal de ${esc(S.name)}</span>`);
    line(`<span class="t-dim">Tape</span> ${cmdBtn('help')} <span class="t-dim">pour la liste des commandes, ou essaie</span> ${cmdBtn('ls projets')} ${cmdBtn('neofetch')} ${cmdBtn('open portfolio')}`);
    line('&nbsp;');
    setTimeout(() => { if (!PREFS.mobile) inp.focus(); }, 60);
    win.focusContent = () => inp.focus();
  };
})();

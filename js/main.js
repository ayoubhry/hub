/* Orchestration : démarrage → écran de verrouillage → bureau, plus verrouillage, redémarrage et extinction. */
(() => {
  const { S, $, $$, esc, WM } = HUB, root = document.documentElement;
  const D = ms => PREFS.get('anim') ? ms : 0;
  const boot = $('#boot'), lock = $('#lock'), off = $('#off'), os = $('#os');
  const setStage = s => { root.dataset.stage = s; os.inert = s !== 'desk'; if (s !== 'desk') WM.blur(); };
  let bootTimers = [], logging = false;

  /* ---------- démarrage ---------- */
  function startBoot() {
    const n = S.projects.length, total = PREFS.get('anim') ? (S.bootMs || 3000) : 700;
    const lines = [
      ['OK', 'Démarrage de HubOS 1.0'], ['OK', 'Chargement des préférences'], ['OK', `Montage de github.com/${S.gh}`],
      ['OK', `Indexation des projets (${n})`], ['OK', 'Démarrage de l\'environnement de bureau'], ['OK', 'Prêt']
    ];
    const log = $('#blog'); log.textContent = '';
    boot.classList.remove('out', 'run'); void boot.offsetWidth;
    root.style.setProperty('--boot', total + 'ms'); boot.classList.add('run');
    lines.forEach((l, i) => bootTimers.push(setTimeout(() => {
      log.insertAdjacentHTML('beforeend', `<span class="bl"><b>[  ${l[0]}  ]</b> ${esc(l[1])}</span>\n`);
    }, total * (i + .6) / (lines.length + 1.2))));
    bootTimers.push(setTimeout(endBoot, total));
  }
  function endBoot() {
    if (root.dataset.stage !== 'boot') return;
    bootTimers.forEach(clearTimeout); bootTimers = [];
    boot.classList.add('out');
    setTimeout(() => { setStage('lock'); onLock(); boot.classList.remove('out', 'run'); }, D(380));
  }
  const skipBoot = () => { if (root.dataset.stage === 'boot') endBoot(); };
  boot.addEventListener('pointerdown', skipBoot);
  addEventListener('keydown', e => { if (root.dataset.stage === 'boot' && !e.metaKey) skipBoot(); });

  /* ---------- écran de verrouillage ---------- */
  const avimg = $('#lav-img'); avimg.onerror = () => avimg.remove(); avimg.src = S.avatar + '?s=240&v=4';
  function lockNotifs() {
    const rp = S.projects.find(p => p.repo === HUB.recent.repo); if (!rp) return '';
    const a = HUB.app('p:' + rp.repo);
    return `<button class="lnotif" data-open="${a.id}">${HUB.appIcon(a)}<span><small>Projet récent</small><b>${esc(rp.name)}</b><em>${HUB.recent.at ? 'Mis à jour ' + HUB.ago(HUB.recent.at) : esc(rp.state || rp.tags.join(', '))}</em></span></button>`;
  }
  const renderLockNotifs = () => { $('#lnotifs').innerHTML = lockNotifs(); };
  function onLock() { logging = false; lock.classList.remove('leaving'); renderLockNotifs(); setTimeout(() => $('#lgo').focus({ preventScroll: true }), 60); }
  HUB.onRecent = renderLockNotifs;
  function login(then) {
    if (root.dataset.stage !== 'lock' || logging) return; logging = true;
    if (!SFX.play('home')) SFX.beep(880);
    lock.classList.add('leaving');
    setTimeout(() => {
      setStage('desk'); lock.classList.remove('leaving'); logging = false;
      try { sessionStorage.setItem('booted', '1'); } catch (_) {}
      afterLogin(true, then);
    }, D(460));
  }
  $('#lgo').onclick = () => login();
  $('.lav', lock).onclick = () => login();
  $('#lnotifs').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) login(() => HUB.openApp(b.dataset.open)); });
  addEventListener('keydown', e => {
    if (root.dataset.stage === 'lock' && (e.key === 'Enter' || e.key === ' ') && !e.target.closest('.lnotif')) { e.preventDefault(); login(); }
    else if (root.dataset.stage === 'off' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); HUB.Power.restart(); }
  });

  /* ---------- après l'ouverture de session ---------- */
  const slug = a => a.kind === 'project' ? a.p.repo : a.id;
  function hashTarget() {
    const h = decodeURIComponent(location.hash.slice(1)).toLowerCase(); if (!h) return null;
    return HUB.APPS.all.find(a => !a.url && slug(a).toLowerCase() === h) || null;
  }
  function afterLogin(fresh, then) {
    const t = hashTarget();
    if (then) setTimeout(then, D(250));
    else if (t) setTimeout(() => HUB.openApp(t.id), D(120));
    else if (PREFS.get('welcome') && !PREFS.mobile) setTimeout(() => { if (!WM.list().length) HUB.openApp('apropos'); }, D(350));
    if (fresh) {
      const show = () => {
        if (root.dataset.stage !== 'desk') return;
        const rp = S.projects.find(p => p.repo === HUB.recent.repo); if (!rp) return;
        const a = HUB.app('p:' + rp.repo);
        HUB.toast({ title: 'Projet récent : ' + rp.name, body: HUB.recent.at ? 'Mis à jour ' + HUB.ago(HUB.recent.at) : 'Dernier projet ajouté au hub', app: a, f: () => HUB.openApp(a.id), ms: 7000 });
        SFX.ding();
      };
      setTimeout(show, 1600);
    }
  }
  WM.on((t, w) => {
    if (t !== 'focus' && t !== 'close') return;
    const f = WM.focused;
    try { history.replaceState(null, '', f ? '#' + slug(HUB.app(f.id)) : location.pathname + location.search); } catch (_) {}
    if (f && f.focusContent && t === 'focus' && !PREFS.mobile) setTimeout(() => { if (WM.focused === f && !f.body.contains(document.activeElement)) f.focusContent(); }, 30);
  });

  /* ---------- alimentation ---------- */
  const closeWins = () => WM.list().forEach(w => WM.close(w.id));
  HUB.Power = {
    lock() { HUB.closeAll(); setStage('lock'); onLock(); },
    restart() {
      HUB.closeAll(); closeWins(); try { sessionStorage.removeItem('booted'); } catch (_) {}
      history.replaceState(null, '', location.pathname + location.search);
      setStage('boot'); startBoot();
    },
    off() { HUB.closeAll(); closeWins(); setStage('off'); setTimeout(() => $('#offbtn').focus(), 50); }
  };
  $('#offbtn').onclick = () => HUB.Power.restart();

  /* ---------- lancement ---------- */
  if (root.dataset.stage === 'boot') { setStage('boot'); startBoot(); }
  else { setStage('desk'); afterLogin(false); }
  addEventListener('hashchange', () => { const t = hashTarget(); if (t && root.dataset.stage === 'desk' && !WM.get(t.id)) HUB.openApp(t.id); });
})();

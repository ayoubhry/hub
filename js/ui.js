/* Outils communs : sélecteurs, menus contextuels, notifications, copie de lien. */
(() => {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const ghUrl = p => `https://github.com/${S.gh}/${p.repo}`;
  const target = p => (p.open === 'live' && p.live) ? p.live : ghUrl(p);
  const HUB = window.HUB = { S, $, $$, esc, clamp, ghUrl, target };

  /* icône d'application : carré arrondi + dégradé + pictogramme ou image */
  HUB.appIcon = a => {
    const st = `--a:${a.bg[0]};--b:${a.bg[1]}`;
    const inner = a.img ? `<img src="${a.img}" alt="" draggable="false">` : ico(a.glyph);
    return `<span class="ai${a.light ? ' light' : ''}${a.img ? ' img' : ''}${a.p && a.p.fit === 'full' ? ' full' : ''}" style="${st}">${inner}</span>`;
  };

  HUB.openUrl = u => { window.open(u, '_blank', 'noopener'); };

  /* ---------- menu (contextuel ou déroulant) ---------- */
  const M = $('#menu');
  let mi = -1, mItems = [], onClose = null;
  function renderMenu() {
    M.innerHTML = mItems.map((it, i) => it.sep ? '<hr>' :
      `<button role="menuitem" class="mi${i === mi ? ' on' : ''}${it.off ? ' off' : ''}" data-i="${i}" ${it.off ? 'disabled' : ''}>` +
      `<span class="mck">${it.check ? ico('check') : ''}</span>${it.ic ? ico(it.ic, 'mic') : ''}<span class="mt">${esc(it.t)}</span>${it.k ? `<kbd>${esc(it.k)}</kbd>` : ''}</button>`).join('');
  }
  HUB.menu = (items, o = {}) => {
    HUB.closeMenu(true);
    mItems = items; mi = -1; onClose = o.onClose || null; M.dataset.owner = o.owner || '';
    renderMenu(); M.hidden = false; M.style.visibility = 'hidden';
    const w = M.offsetWidth, h = M.offsetHeight, vw = innerWidth, vh = innerHeight;
    let x = o.x ?? 0, y = o.y ?? 0;
    if (o.rect) {
      const r = o.rect;
      if (o.place === 'right') { x = r.right + 8; y = r.top; }
      else { x = o.align === 'right' ? r.right - w : r.left; y = o.place === 'above' ? r.top - h - 6 : r.bottom + 6; }
    }
    M.style.left = clamp(x, 8, vw - w - 8) + 'px';
    M.style.top = clamp(y, 8, vh - h - 8) + 'px';
    M.style.visibility = ''; M.dataset.open = '1';
  };
  HUB.menuOwner = () => M.hidden ? '' : (M.dataset.owner || '');
  HUB.closeMenu = quiet => {
    if (M.hidden) return;
    M.hidden = true; delete M.dataset.open;
    const f = onClose; onClose = null; if (f && !quiet) f();
  };
  const pick = i => { const it = mItems[i]; if (!it || it.off || it.sep) return; HUB.closeMenu(); it.f && it.f(); };
  M.addEventListener('click', e => { const b = e.target.closest('.mi'); if (b) pick(+b.dataset.i); });
  M.addEventListener('pointermove', e => { const b = e.target.closest('.mi'); if (b && +b.dataset.i !== mi) { mi = +b.dataset.i; $$('.mi', M).forEach((x, k) => x.classList.toggle('on', +x.dataset.i === mi)); } });
  M.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('pointerdown', e => { if (!M.hidden && !M.contains(e.target) && !e.target.closest('[data-menu]')) HUB.closeMenu(); }, true);
  addEventListener('blur', () => HUB.closeMenu());
  addEventListener('keydown', e => {
    if (M.hidden) return;
    const k = e.key;
    if (k === 'Escape') { HUB.closeMenu(); e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (k === 'ArrowDown' || k === 'ArrowUp') {
      const d = k === 'ArrowDown' ? 1 : -1; let n = mi;
      for (let t = 0; t < mItems.length; t++) { n = (n + d + mItems.length) % mItems.length; if (!mItems[n].sep && !mItems[n].off) break; }
      mi = n; renderMenu(); e.preventDefault(); e.stopImmediatePropagation();
    } else if (k === 'Enter' && mi >= 0) { pick(mi); e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  /* ---------- notifications ---------- */
  const T = $('#toasts');
  HUB.toast = ({ title, body = '', app, icon, f, ms = 5200, quiet }) => {
    const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status');
    el.innerHTML = `<span class="tic">${app ? HUB.appIcon(app) : `<span class="ai" style="--a:#5f6b85;--b:#2e3547">${ico(icon || 'bell')}</span>`}</span>` +
      `<span class="ttx"><b>${esc(title)}</b>${body ? `<small>${esc(body)}</small>` : ''}</span>`;
    const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 220); };
    el.onclick = () => { close(); f && f(); };
    T.appendChild(el);
    while (T.children.length > 4) T.firstChild.remove();
    if (!quiet && !app) { /* silencieux par défaut pour les messages courts */ }
    setTimeout(close, ms);
    return el;
  };
  HUB.copy = (text, label = 'Lien copié') => {
    const ok = () => HUB.toast({ title: label, body: text, icon: 'copy', ms: 2600 });
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(ok, () => {
      try { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); ok(); }
      catch (_) { HUB.toast({ title: 'Copie impossible', body: text, icon: 'copy' }); }
    });
  };
})();

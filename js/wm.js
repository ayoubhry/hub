/* Gestionnaire de fenêtres : ouverture, focus, déplacement, redimensionnement, réduction, agrandissement, ancrage aux bords. */
(() => {
  const { $, $$, clamp, esc } = HUB;
  const desk = $('#desk'), snapEl = $('#snap');
  const wins = new Map(), subs = [], remembered = {};
  let zTop = 10, focusId = null, cascade = 0;
  const D = ms => PREFS.get('anim') ? ms : 0;
  const mobile = () => PREFS.mobile;
  const emit = (t, w) => subs.forEach(f => f(t, w));
  const area = () => ({ w: desk.clientWidth, h: desk.clientHeight });
  const EASE = 'cubic-bezier(.2,.9,.3,1)';

  const TPL = `
    <header class="wbar">
      <div class="wctl">
        <button class="wc wc-close" aria-label="Fermer" title="Fermer">${ico('close')}</button>
        <button class="wc wc-min" aria-label="Réduire" title="Réduire">${ico('min')}</button>
        <button class="wc wc-max" aria-label="Agrandir" title="Agrandir">${ico('max')}</button>
      </div>
      <div class="wttl"><span class="wic"></span><span class="wt"></span></div>
    </header>
    <div class="wbody"></div>
    ${['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map(d => `<i class="rz rz-${d}" data-d="${d}"></i>`).join('')}`;

  function apply(w) {
    const s = w.state, el = w.el;
    el.style.left = s.x + 'px'; el.style.top = s.y + 'px'; el.style.width = s.w + 'px'; el.style.height = s.h + 'px';
    el.classList.toggle('max', s.max); el.classList.toggle('snap-l', s.snap === 'l'); el.classList.toggle('snap-r', s.snap === 'r');
    const b = $('.wc-max', el);
    b.innerHTML = ico(s.max ? 'restore' : 'max'); b.title = b.ariaLabel = s.max ? 'Restaurer' : 'Agrandir';
  }
  function withAnim(w) { w.el.classList.add('anim'); clearTimeout(w.at); w.at = setTimeout(() => w.el.classList.remove('anim'), 260); }

  function open(id, spec) {
    let w = wins.get(id);
    if (w) { w.state.min ? restore(id) : focus(id); return w; }
    const { w: aw, h: ah } = area();
    const key = spec.key || id, mem = remembered[key];
    const W = Math.min(spec.w || 720, Math.max(300, aw - 24)), H = Math.min(spec.h || 480, Math.max(240, ah - 24));
    const el = document.createElement('section');
    el.className = 'win'; el.dataset.id = id; el.dataset.app = spec.app || ''; el.tabIndex = -1;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', spec.title);
    el.innerHTML = TPL;
    $('.wic', el).innerHTML = spec.icon || ''; $('.wt', el).textContent = spec.title;
    if (spec.cls) el.classList.add(spec.cls);
    let x, y;
    if (mem) ({ x, y } = mem);
    else {
      const o = (cascade++ % 6) * 28;
      x = Math.round((aw - W) / 2 + o - 42); y = Math.round((ah - H) / 2 + o - 54);
    }
    w = { id, spec, el, body: $('.wbody', el), state: { x: 0, y: 0, w: mem ? mem.w : W, h: mem ? mem.h : H, max: false, min: false, snap: null, prev: null } };
    w.state.x = clamp(x, 0, Math.max(0, aw - w.state.w)); w.state.y = clamp(y, 0, Math.max(0, ah - w.state.h));
    w.setTitle = t => { $('.wt', el).textContent = t; el.setAttribute('aria-label', t); emit('title', w); };
    w.close = () => close(id);
    wins.set(id, w); desk.appendChild(el); apply(w);
    wire(w);
    try { w.cleanup = spec.render(w); } catch (err) { console.error(err); w.body.textContent = 'Cette application ne démarre pas.'; }
    focus(id);
    if (D(1)) el.animate([{ opacity: 0, transform: 'scale(.94) translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: EASE });
    emit('open', w);
    return w;
  }

  function close(id) {
    const w = wins.get(id); if (!w || w.closing) return;
    w.closing = true;
    const { x, y, w: ww, h } = w.state; if (!w.state.max && !w.state.snap) remembered[w.spec.key || id] = { x, y, w: ww, h };
    wins.delete(id);
    const done = () => { try { w.cleanup && w.cleanup(); } catch (_) {} w.el.remove(); };
    if (D(1) && !w.state.min) w.el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.95)' }], { duration: 140, easing: 'ease-in' }).onfinish = done;
    else done();
    if (focusId === id) { focusId = null; focusTop(); }
    emit('close', w);
  }

  function focusTop() {
    let best = null;
    wins.forEach(w => { if (!w.state.min && (!best || +w.el.style.zIndex > +best.el.style.zIndex)) best = w; });
    if (best) focus(best.id); else { focusId = null; emit('focus', null); }
  }

  function focus(id) {
    const w = wins.get(id); if (!w) return;
    if (w.state.min) return restore(id);
    zTop++; w.el.style.zIndex = zTop;
    if (focusId !== id) {
      wins.forEach(x => x.el.classList.toggle('on', x === w));
      focusId = id; emit('focus', w);
    }
  }
  function blur() { if (focusId === null) return; focusId = null; wins.forEach(x => x.el.classList.remove('on')); emit('focus', null); }

  function target(w) {
    const r = HUB.dockRect ? HUB.dockRect(w.id) : null, d = desk.getBoundingClientRect(), e = w.el.getBoundingClientRect();
    const cx = r ? r.left + r.width / 2 : innerWidth / 2, cy = r ? r.top + r.height / 2 : innerHeight;
    return { dx: cx - (e.left + e.width / 2), dy: cy - (e.top + e.height / 2) };
  }
  function minimize(id) {
    const w = wins.get(id); if (!w || w.state.min) return;
    w.state.min = true; w.el.classList.remove('on');
    const finish = () => { w.el.hidden = true; };
    if (D(1)) {
      const t = target(w);
      w.el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate(${t.dx}px,${t.dy}px) scale(.12)` }], { duration: 260, easing: 'cubic-bezier(.5,0,.8,.4)' }).onfinish = finish;
    } else finish();
    if (focusId === id) { focusId = null; focusTop(); }
    emit('min', w);
  }
  function restore(id) {
    const w = wins.get(id); if (!w) return;
    if (w.state.min) {
      w.state.min = false; w.el.hidden = false;
      if (D(1)) { const t = target(w); w.el.animate([{ opacity: 0, transform: `translate(${t.dx}px,${t.dy}px) scale(.12)` }, { opacity: 1, transform: 'none' }], { duration: 280, easing: EASE }); }
    }
    focusId = null; focus(id); emit('restore', w);
  }
  function toggleMax(id) {
    const w = wins.get(id); if (!w || mobile()) return;
    const s = w.state; withAnim(w);
    if (s.max || s.snap) { if (s.prev) Object.assign(s, s.prev); s.max = false; s.snap = null; s.prev = null; }
    else { s.prev = { x: s.x, y: s.y, w: s.w, h: s.h }; s.max = true; }
    apply(w); focus(id);
  }
  function snapTo(w, side) {
    const s = w.state; withAnim(w);
    if (!s.prev && !s.max && !s.snap) s.prev = { x: s.x, y: s.y, w: s.w, h: s.h };
    if (side === 'max') { s.max = true; s.snap = null; } else { s.max = false; s.snap = side; }
    apply(w);
  }

  /* ---------- déplacement, redimensionnement ---------- */
  function wire(w) {
    const el = w.el, bar = $('.wbar', el), s = w.state;
    el.addEventListener('pointerdown', () => focus(w.id), true);
    $('.wc-close', el).onclick = () => close(w.id);
    $('.wc-min', el).onclick = () => minimize(w.id);
    $('.wc-max', el).onclick = () => toggleMax(w.id);
    bar.addEventListener('dblclick', e => { if (!e.target.closest('.wc')) toggleMax(w.id); });

    bar.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('.wc') || mobile()) return;
      const a0 = area(), dr = desk.getBoundingClientRect();
      let moved = false, sx = e.clientX, sy = e.clientY, ox = s.x, oy = s.y, snap = null;
      bar.setPointerCapture(e.pointerId); desk.classList.add('dragging');
      const move = ev => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 4) return;
        if (!moved) {
          moved = true;
          if (s.max || s.snap) {   // on détache la fenêtre de son ancrage : elle reprend sa taille, sous le curseur
            const ratio = (sx - dr.left - s.x) / (el.offsetWidth || 1), p = s.prev || { w: 640, h: 440 };
            const nr = clamp(ratio, .1, .9); s.max = false; s.snap = null; s.w = p.w; s.h = p.h; s.prev = null;
            ox = clamp(sx - dr.left - p.w * nr, 0, a0.w - p.w); oy = clamp(sy - dr.top - 18, 0, a0.h - 60); apply(w);
          }
        }
        s.x = Math.round(clamp(ox + dx, 80 - s.w, a0.w - 80)); s.y = Math.round(clamp(oy + dy, 0, a0.h - 44));
        el.style.left = s.x + 'px'; el.style.top = s.y + 'px';
        const nx = ev.clientX - dr.left, ny = ev.clientY - dr.top;
        snap = ny <= 3 ? 'max' : nx <= 3 ? 'l' : nx >= a0.w - 3 ? 'r' : null;
        if (snap) {
          const r = snap === 'max' ? [0, 0, a0.w, a0.h] : snap === 'l' ? [0, 0, a0.w / 2, a0.h] : [a0.w / 2, 0, a0.w / 2, a0.h];
          snapEl.hidden = false; Object.assign(snapEl.style, { left: dr.left + r[0] + 'px', top: dr.top + r[1] + 'px', width: r[2] + 'px', height: r[3] + 'px' });
        } else snapEl.hidden = true;
      };
      const up = () => {
        bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up);
        desk.classList.remove('dragging'); snapEl.hidden = true;
        if (moved && snap) snapTo(w, snap);
      };
      bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
    });

    $$('.rz', el).forEach(h => h.addEventListener('pointerdown', e => {
      if (e.button !== 0 || mobile() || s.max || s.snap || w.spec.fixed) return;
      e.preventDefault(); e.stopPropagation(); focus(w.id);
      const d = h.dataset.d, a0 = area(), sx = e.clientX, sy = e.clientY, o = { ...s };
      const mw = w.spec.minW || 340, mh = w.spec.minH || 240;
      h.setPointerCapture(e.pointerId); desk.classList.add('dragging');
      const move = ev => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (d.includes('e')) s.w = clamp(o.w + dx, mw, a0.w - o.x);
        if (d.includes('s')) s.h = clamp(o.h + dy, mh, a0.h - o.y);
        if (d.includes('w')) { const nw = clamp(o.w - dx, mw, o.x + o.w); s.x = o.x + o.w - nw; s.w = nw; }
        if (d.includes('n')) { const nh = clamp(o.h - dy, mh, o.y + o.h); s.y = o.y + o.h - nh; s.h = nh; }
        apply(w);
      };
      const up = () => { h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); desk.classList.remove('dragging'); };
      h.addEventListener('pointermove', move); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
    }));
  }

  /* garde les fenêtres dans la zone de bureau quand l'écran ou le style change */
  function fit() {
    const a = area();
    wins.forEach(w => {
      const s = w.state;
      s.w = Math.min(s.w, a.w); s.h = Math.min(s.h, a.h);
      s.x = clamp(s.x, 0, Math.max(0, a.w - s.w)); s.y = clamp(s.y, 0, Math.max(0, a.h - s.h));
      apply(w);
    });
  }
  addEventListener('resize', fit);
  PREFS.on(k => { if (k === 'shell' || k === 'mobile' || k === '*') requestAnimationFrame(fit); });
  desk.addEventListener('pointerdown', e => { if (e.target === desk) blur(); });

  HUB.WM = {
    wins, open, close, focus, blur, minimize, restore, toggleMax, area, fit,
    get: id => wins.get(id), on: f => subs.push(f),
    get focused() { return wins.get(focusId) || null; },
    list: () => [...wins.values()]
  };
})();

/* Pictogrammes (24×24, tracé arrondi). Utilisation : ico('folder') -> <svg class="ic"><use href="#g-folder"/></svg> */
(() => {
  const G = {
    hub: '<circle cx="12" cy="12" r="8.4" stroke-width="1.5" opacity=".5"/><path d="M12 12 12 3.6M12 12l7.3 4.2M12 12l-7.3 4.2" stroke-width="1.7"/><g fill="currentColor" stroke="none"><circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="3.6" r="2.5"/><circle cx="19.3" cy="16.2" r="2.5"/><circle cx="4.7" cy="16.2" r="2.5"/></g>',
    folder: '<path d="M3 7.5a2 2 0 0 1 2-2h4l2 2.3h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    user: '<circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 20c.8-3.8 3.7-5.8 7.2-5.8s6.4 2 7.2 5.8"/>',
    layers: '<path d="M12 2.8 3 7.6l9 4.8 9-4.8z"/><path d="m3 12 9 4.8 9-4.8"/><path d="m3 16.4 9 4.8 9-4.8"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.8"/><path d="m3.6 7.2 8.4 6 8.4-6"/>',
    terminal: '<path d="m5.5 8.5 3.8 3.5-3.8 3.5"/><path d="M12 16.5h6.5"/>',
    gear: '<path stroke-linejoin="round" d="M18.99 10.26L21.33 10.89L21.33 13.11L18.99 13.74L18.17 15.71L19.39 17.81L17.81 19.39L15.71 18.17L13.74 18.99L13.11 21.33L10.89 21.33L10.26 18.99L8.29 18.17L6.19 19.39L4.61 17.81L5.83 15.71L5.01 13.74L2.67 13.11L2.67 10.89L5.01 10.26L5.83 8.29L4.61 6.19L6.19 4.61L8.29 5.83L10.26 5.01L10.89 2.67L13.11 2.67L13.74 5.01L15.71 5.83L17.81 4.61L19.39 6.19L18.17 8.29Z"/><circle cx="12" cy="12" r="3"/>',
    github: '<path fill="currentColor" stroke="none" transform="translate(1.5 1.5) scale(1.3125)" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>',
    linkedin: '<g fill="currentColor" stroke="none"><rect x="4.2" y="9.2" width="3.4" height="10.6" rx=".6"/><circle cx="5.9" cy="5.6" r="2"/><path d="M10.2 9.2h3.2v1.5c.6-1 1.8-1.8 3.6-1.8 3.2 0 3.9 2.1 3.9 4.8v5.9h-3.4v-5.2c0-1.3-.3-2.3-1.6-2.3s-2 .9-2 2.4v5.1h-3.4z"/></g>',
    power: '<path d="M12 3v8.2M6.5 6.9a8 8 0 1 0 11 0"/>',
    wifi: '<path d="M2.5 9.2a14 14 0 0 1 19 0M5.7 12.7a9.4 9.4 0 0 1 12.6 0M9 16.2a4.8 4.8 0 0 1 6 0"/><circle cx="12" cy="19.6" r=".9" fill="currentColor"/>',
    search: '<circle cx="11" cy="11" r="6.6"/><path d="m16 16 4.6 4.6"/>',
    grid: '<rect x="4" y="4" width="6.2" height="6.2" rx="1.6"/><rect x="13.8" y="4" width="6.2" height="6.2" rx="1.6"/><rect x="4" y="13.8" width="6.2" height="6.2" rx="1.6"/><rect x="13.8" y="13.8" width="6.2" height="6.2" rx="1.6"/>',
    dots: '<g fill="currentColor" stroke="none"><circle cx="5.5" cy="5.5" r="1.7"/><circle cx="12" cy="5.5" r="1.7"/><circle cx="18.5" cy="5.5" r="1.7"/><circle cx="5.5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18.5" cy="12" r="1.7"/><circle cx="5.5" cy="18.5" r="1.7"/><circle cx="12" cy="18.5" r="1.7"/><circle cx="18.5" cy="18.5" r="1.7"/></g>',
    lock: '<rect x="5" y="11" width="14" height="9.5" rx="2.6"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    moon: '<path d="M20 14.6A8 8 0 0 1 9.4 4a8 8 0 1 0 10.6 10.6z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.6v2M12 19.4v2M2.6 12h2M19.4 12h2M5.4 5.4l1.4 1.4M17.2 17.2l1.4 1.4M18.6 5.4l-1.4 1.4M6.8 17.2l-1.4 1.4"/>',
    volume: '<path d="M4 9.6v4.8h3.6l4.4 3.8V5.8L7.6 9.6z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.3 6.6a7.8 7.8 0 0 1 0 10.8"/>',
    close: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
    min: '<path d="M6 12h12"/>',
    max: '<rect x="6" y="6" width="12" height="12" rx="1.6"/>',
    restore: '<rect x="5.5" y="9" width="9.5" height="9.5" rx="1.6"/><path d="M9 9V7.6A1.6 1.6 0 0 1 10.6 6H16.4A1.6 1.6 0 0 1 18 7.6V13.4A1.6 1.6 0 0 1 16.4 15H15"/>',
    chevR: '<path d="m9.5 6 6 6-6 6"/>',
    chevL: '<path d="m14.5 6-6 6 6 6"/>',
    chevD: '<path d="m6 9.5 6 6 6-6"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
    copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.6"/><path d="M15.5 8.5V6.6a2 2 0 0 0-2-2H6.6a2 2 0 0 0-2 2v6.9a2 2 0 0 0 2 2h1.9"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/>',
    refresh: '<path d="M19.6 11.5A7.8 7.8 0 1 0 17.4 17M19.8 5.2v6.1h-6.1"/>',
    doc: '<path d="M6.5 3h7.6l4.4 4.4V19a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M14 3v4.6h4.5M8.5 12.5h7M8.5 16h5"/>',
    check: '<path d="m5.2 12.6 4.4 4.4 9.2-9.8"/>',
    bell: '<path d="M6 16.4V11a6 6 0 0 1 12 0v5.4l1.6 2H4.4zM10 21h4"/>',
    sliders: '<path d="M4 7h7M17 7h3M4 17h3M13 17h7"/><circle cx="14" cy="7" r="2.4"/><circle cx="10" cy="17" r="2.4"/>',
    battery: '<rect x="2.6" y="7.6" width="16" height="9" rx="2.4"/><path d="M21.4 10.6v2.8"/>',
    code: '<path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4"/>',
    server: '<rect x="4" y="4.5" width="16" height="6" rx="2"/><rect x="4" y="13.5" width="16" height="6" rx="2"/><path d="M8 7.5h.01M8 16.5h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    list: '<path d="M8 6.5h12M8 12h12M8 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01"/>',
    tiles: '<rect x="4" y="4" width="7" height="7" rx="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.8"/><rect x="13" y="13" width="7" height="7" rx="1.8"/>',
    keyboard: '<rect x="2.8" y="6" width="18.4" height="12" rx="2.6"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M7.5 14h9"/>',
    palette: '<path d="M12 3.2a8.8 8.8 0 1 0 0 17.6c1.3 0 2-.8 2-1.8 0-1.2-1-1.6-1-2.8 0-1 .8-1.7 1.8-1.7h2.3a3.1 3.1 0 0 0 3.1-3.1C20.2 6.5 16.6 3.2 12 3.2z"/><path d="M7.8 11.6h.01M10.4 7.8h.01M14.6 7.8h.01"/>',
    monitor: '<rect x="3" y="4.5" width="18" height="12" rx="2.4"/><path d="M8.5 20h7M12 16.5V20"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.2M12 7.8h.01"/>',
    restart: '<path d="M19.6 11.5A7.8 7.8 0 1 0 17.4 17M19.8 5.2v6.1h-6.1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>'
  };
  const sprite = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true">' +
    Object.entries(G).map(([k, d]) => `<symbol id="g-${k}" viewBox="0 0 24 24">${d}</symbol>`).join('') + '</svg>';
  const el = document.createElement('div'); el.innerHTML = sprite;
  document.body.insertBefore(el.firstChild, document.body.firstChild);
  window.ico = (n, c = '') => `<svg class="ic ${c}" aria-hidden="true"><use href="#g-${n}"/></svg>`;
})();

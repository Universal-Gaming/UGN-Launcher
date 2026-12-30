/* Player-facing navigation and real-image interactions; no account or game simulation. */
(() => {
  'use strict';
  if (document.querySelector('.hero')) {
    const legacy = {
      support: 'help/', faq: 'help/#faq', requirements: 'help/#requirements',
      'android-release': 'downloads/#android', 'windows-preview': 'downloads/#windows',
      'historical-download': 'downloads/#historical-download', changelog: 'downloads/#changelog',
      credits: 'licenses/', horizon: 'licenses/#horizon'
    };
    const route = legacy[location.hash.slice(1)];
    if (route) { location.replace(new URL(route, location.href)); return; }
    if (location.hash === '#launcher') history.replaceState(null, '', '#features');
  }
  const menu = document.querySelector('[data-menu]');
  const navigation = document.getElementById('main-navigation');
  if (menu && navigation) {
    menu.addEventListener('click', () => {
      const open = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(open));
      navigation.dataset.open = String(open);
    });
    navigation.addEventListener('click', e => {
      if (e.target.closest('a')) { menu.setAttribute('aria-expanded', 'false'); navigation.dataset.open = 'false'; }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        menu.setAttribute('aria-expanded', 'false'); navigation.dataset.open = 'false'; menu.focus();
      }
    });
  }

  const tabsets = [...document.querySelectorAll('[data-tabs]')];
  function activate(set, tab, focus = false) {
    const tabs = [...set.querySelectorAll(':scope > [role="tablist"] [role="tab"]')];
    tabs.forEach(t => { const selected = t === tab; t.setAttribute('aria-selected', String(selected)); t.tabIndex = selected ? 0 : -1; });
    set.querySelectorAll(':scope > [role="tabpanel"], :scope > .tab-panels > [role="tabpanel"]').forEach(p => { p.hidden = p.id !== tab.getAttribute('aria-controls'); });
    if (focus) tab.focus();
  }
  tabsets.forEach(set => {
    const tabs = [...set.querySelectorAll(':scope > [role="tablist"] [role="tab"]')];
    if (!tabs.length) return;
    activate(set, tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0]);
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        activate(set, tab);
        if (set.hasAttribute('data-platform-tabs')) history.replaceState(null, '', '#' + tab.dataset.platform);
      });
      tab.addEventListener('keydown', e => {
        let target;
        if (['ArrowRight', 'ArrowDown'].includes(e.key)) target = (index + 1) % tabs.length;
        if (['ArrowLeft', 'ArrowUp'].includes(e.key)) target = (index + tabs.length - 1) % tabs.length;
        if (e.key === 'Home') target = 0;
        if (e.key === 'End') target = tabs.length - 1;
        if (target !== undefined) { e.preventDefault(); tabs[target].click(); activate(set, tabs[target], true); }
      });
    });
  });
  function openPlatformHash() {
    const key = location.hash.slice(1);
    const aliases = { 'android-release': 'android', 'windows-preview': 'windows', 'linux-release': 'linux' };
    document.querySelectorAll('[data-platform-tabs]').forEach(set => {
      const tab = [...set.querySelectorAll('[data-platform]')].find(t => t.dataset.platform === (aliases[key] || key));
      if (tab) activate(set, tab);
    });
    if (['android-screenshots', 'candidate-screenshots', 'screenshots'].includes(key)) {
      const panel = document.getElementById(key);
      const set = panel?.closest('[data-tabs]');
      const tab = set && [...set.querySelectorAll('[role="tab"]')].find(t => t.getAttribute('aria-controls') === key);
      if (tab) { activate(set, tab); requestAnimationFrame(() => panel.scrollIntoView()); }
    }
  }
  openPlatformHash(); addEventListener('hashchange', openPlatformHash);

  let toastTimer;
  function notify(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    clearTimeout(toastTimer); toast.textContent = message; toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3000);
  }
  document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const value = button.dataset.copy;
    try { await navigator.clipboard.writeText(value); notify(button.dataset.copyLabel || 'Copied to clipboard'); }
    catch { notify('Copy unavailable. Select and copy the displayed text.'); }
  }));

  const dialog = document.getElementById('screenshot-viewer');
  const shots = [...document.querySelectorAll('[data-lightbox]')];
  let current = 0;
  let opener;
  function showShot(index) {
    current = (index + shots.length) % shots.length;
    const shot = shots[current];
    document.getElementById('viewer-image').src = shot.dataset.lightbox;
    document.getElementById('viewer-image').alt = shot.dataset.caption;
    document.getElementById('viewer-caption').textContent = shot.dataset.caption;
    document.getElementById('viewer-original').href = shot.dataset.lightbox;
  }
  if (dialog && shots.length) {
    shots.forEach((shot, index) => shot.addEventListener('click', () => { opener = shot; showShot(index); dialog.showModal(); }));
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => opener?.focus());
    dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
    dialog.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); showShot(current + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); showShot(current - 1); } });
    dialog.querySelector('[data-previous]').addEventListener('click', () => showShot(current - 1));
    dialog.querySelector('[data-next]').addEventListener('click', () => showShot(current + 1));
    let startX;
    const image = document.getElementById('viewer-image');
    image.addEventListener('touchstart', e => { startX = e.changedTouches[0].clientX; }, { passive: true });
    image.addEventListener('touchend', e => { const delta = e.changedTouches[0].clientX - startX; if (Math.abs(delta) > 60) showShot(current + (delta < 0 ? 1 : -1)); }, { passive: true });
  }
  document.querySelectorAll('[data-gallery-thumb]').forEach(button => button.addEventListener('click', () => {
    const panel = button.closest('[role="tabpanel"]');
    panel.querySelectorAll('[data-gallery-thumb]').forEach(t => t.setAttribute('aria-pressed', String(t === button)));
    const main = panel.querySelector('[data-gallery-main]');
    main.querySelector('img').src = button.dataset.galleryThumb;
    main.querySelector('img').alt = button.dataset.caption;
    main.dataset.lightbox = button.dataset.galleryThumb;
    main.dataset.caption = button.dataset.caption;
    panel.querySelector('[data-gallery-caption]').textContent = button.dataset.caption;
  }));

  const search = document.getElementById('help-search');
  if (search) {
    const entries = [...document.querySelectorAll('[data-faq]')];
    const status = document.getElementById('search-status');
    search.addEventListener('input', () => {
      const term = search.value.trim().toLocaleLowerCase(); let count = 0;
      entries.forEach(entry => { const match = entry.textContent.toLocaleLowerCase().includes(term); entry.hidden = !match; if (match) count++; });
      status.textContent = term ? (count ? `${count} matching answer${count === 1 ? '' : 's'}` : 'No matching answers. Try account, Android, install or crash.') : '';
    });
  }
})();

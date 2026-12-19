'use strict';
(() => {
  const clamp = n => Math.min(32, Math.max(16, n));
  let size = 20, light = false;
  try { size = clamp(Number(localStorage.getItem('abyss-reader-size')) || 20); light = localStorage.getItem('abyss-reader-theme') === 'light'; } catch {}
  const render = () => {
    document.documentElement.style.setProperty('--reader-size', size + 'px');
    document.body.classList.toggle('reader-light',light);
    const status = document.querySelector('#reader-size'); if (status) status.textContent = size + ' px';
    const theme = document.querySelector('#reader-theme'); if (theme) { theme.textContent = light ? 'Dark mode' : 'Light mode'; theme.setAttribute('aria-pressed',String(light)); }
    try { localStorage.setItem('abyss-reader-size',String(size)); localStorage.setItem('abyss-reader-theme',light ? 'light' : 'dark'); } catch {}
  };
  document.querySelector('#reader-smaller')?.addEventListener('click',()=>{size=clamp(size-2);render()});
  document.querySelector('#reader-larger')?.addEventListener('click',()=>{size=clamp(size+2);render()});
  document.querySelector('#reader-theme')?.addEventListener('click',()=>{light=!light;render()});
  render();
})();

/* Read the official episode URL from the centrally maintained story catalog. */
(() => {
  const section = document.querySelector('.reader-heading');
  if (!section) return;
  const title = section.querySelector('.reader-title')?.textContent;
  const metadata = section.querySelector('.reader-meta');
  if (!metadata || !title) return;
  const catalogUrl = new URL('catalog.json', document.baseURI);
  fetch(catalogUrl).then(response => {
    if (!response.ok) throw new Error('Episode catalog unavailable');
    return response.json();
  }).then(stories => {
    const story = stories.find(entry => entry.title === title);
    if (!story?.episode) return;
    const url = new URL(story.episode);
    if (url.protocol !== 'https:' || url.hostname !== 'www.spreaker.com' || !url.pathname.startsWith('/episode/')) return;
    const existing = section.querySelector('a[href*="spreaker.com/episode/"]');
    const link = existing || document.createElement('a');
    link.className = 'button secondary';
    link.href = url.href;
    link.textContent = 'Listen on Spreaker';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (!existing) metadata.insertAdjacentElement('afterend', link);
  }).catch(() => { /* Keep the transcript readable if the catalog is unavailable. */ });
})();

(() => {
  const script = document.createElement('script');
  script.src = '/analytics.js';
  document.head.appendChild(script);
})();

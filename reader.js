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

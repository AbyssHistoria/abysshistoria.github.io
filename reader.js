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

/* Add the official episode URL and sharing controls to every story page. */
(() => {
  const section = document.querySelector('.reader-heading');
  if (!section) return;
  const title = section.querySelector('.reader-title')?.textContent?.trim();
  const metadata = section.querySelector('.reader-meta');
  if (!metadata || !title) return;

  const actions = document.createElement('div');
  actions.className = 'reader-actions';
  metadata.insertAdjacentElement('afterend', actions);

  const share = document.createElement('button');
  share.className = 'button secondary share-button';
  share.type = 'button';
  share.textContent = 'Share story';
  share.setAttribute('aria-label', `Share “${title}”`);
  actions.append(share);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      const input = document.createElement('input');
      input.value = window.location.href;
      input.setAttribute('readonly', '');
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.append(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }
    share.textContent = 'Link copied';
    window.setTimeout(() => { share.textContent = 'Share story'; }, 2200);
  };

  share.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: `Read “${title}” on Abyss Historia.`, url: window.location.href });
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }
    await copyLink();
  });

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
    if (existing) actions.prepend(existing);
    else actions.prepend(link);

    const transcript = document.querySelector('.transcript');
    if (transcript && !document.querySelector('.reader-discussion')) {
      const discussion = document.createElement('aside');
      discussion.className = 'reader-discussion';
      discussion.setAttribute('aria-labelledby', 'discussion-title');

      const discussionTitle = document.createElement('h2');
      discussionTitle.id = 'discussion-title';
      discussionTitle.textContent = 'Continue the discussion';

      const discussionText = document.createElement('p');
      discussionText.textContent = 'Share your thoughts about this story with other Abyss Historia listeners.';

      const discussionLink = document.createElement('a');
      discussionLink.className = 'button discussion-link';
      discussionLink.href = `${url.href}#comments`;
      discussionLink.textContent = 'Join the discussion on Spreaker';
      discussionLink.target = '_blank';
      discussionLink.rel = 'noopener noreferrer';

      discussion.append(discussionTitle, discussionText, discussionLink);
      transcript.insertAdjacentElement('afterend', discussion);
    }
  }).catch(() => { /* Keep the transcript and sharing controls available. */ });
})();

(() => {
  const script = document.createElement('script');
  script.src = '/analytics.js';
  document.head.appendChild(script);
})();

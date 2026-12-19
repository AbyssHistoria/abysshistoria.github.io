(() => {
  'use strict';
  // Public Umami website ID only. Leave empty to disable collection.
  const websiteId = '744f7035-fa95-409e-a925-a0078757451c';
  if (!websiteId || location.hostname !== 'abysshistoria.github.io' ||
      navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;

  function excluded() {
    try { return !!localStorage.getItem('umami.disabled'); }
    catch { return true; }
  }
  if (excluded()) return;

  const platforms = new Map([
    ['spreaker.com', 'Spreaker'], ['open.spotify.com', 'Spotify'],
    ['podcasts.apple.com', 'Apple Podcasts'], ['iheart.com', 'iHeart'],
    ['music.amazon.com', 'Amazon Music'], ['podcastaddict.com', 'Podcast Addict'],
    ['podchaser.com', 'Podchaser'], ['castbox.fm', 'Castbox'], ['youtube.com', 'YouTube']
  ]);
  const tracker = document.createElement('script');
  tracker.src = 'https://cloud.umami.is/script.js';
  tracker.dataset.websiteId = websiteId;
  tracker.dataset.domains = location.hostname;
  tracker.dataset.doNotTrack = 'true';
  tracker.onload = () => {
    if (!window.umami?.track || excluded()) return;
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || link.protocol !== 'https:' || excluded()) return;
      const platform = platforms.get(link.hostname.replace(/^www\./, ''));
      if (platform) window.umami.track('platform-click', {
        platform, destination: link.pathname.startsWith('/episode/') ? link.pathname : 'channel'
      });
    }, true);

    const last = document.querySelector('#transcript p:last-child');
    if (!last || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      if (!excluded()) window.umami.track('story-end-visible');
    });
    observer.observe(last);
  };
  document.head.appendChild(tracker);
})();

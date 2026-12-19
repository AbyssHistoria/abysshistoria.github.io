'use strict';
const catalog = document.querySelector('#catalog');
const search = document.querySelector('#search');
const series = document.querySelector('#series');
const sort = document.querySelector('#sort');
const empty = document.querySelector('#empty');
const count = document.querySelector('#result-count');
let stories = [];
const normalize = value => String(value ?? '').toLocaleLowerCase('en');
function make(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value) element.textContent = value;
  return element;
}
function safeLink(value) {
  try {
    const url = new URL(value, document.baseURI);
    return ['https:','http:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}
function setCardExpanded(card, expanded) {
  const description = card.querySelector('.story-description');
  const toggle = card.querySelector('.story-description-toggle');
  if (!description || !toggle) return;
  description.hidden = !expanded;
  toggle.setAttribute('aria-expanded', String(expanded));
  toggle.textContent = expanded ? 'Hide description' : 'Show description';
  card.classList.toggle('is-expanded', expanded);
}
function makeCard(story) {
  const card = make('article','story-card');
  if (story.cover && safeLink(story.cover)) {
    const image = make('img'); image.src = safeLink(story.cover); image.alt = ''; image.loading = 'lazy'; image.referrerPolicy = 'no-referrer'; image.addEventListener('error', () => { if (!image.src.endsWith('/assets/logo.webp')) image.src = 'assets/logo.webp'; }, {once:true}); card.append(image);
  }
  const body = make('div','card-body');
  body.append(make('div','story-meta',[story.series,story.readingTime ? 'Estimated read time: ' + story.readingTime : ''].filter(Boolean).join(' · ')));
  body.append(make('h3',null,story.title));
  if (story.published) { const date = make('p', 'story-date'); const time = make('time', null, new Date(story.published + 'T12:00:00Z').toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'})); time.dateTime = story.published; date.append(time); if (story.explicit) date.append(make('span','explicit-label','Explicit')); body.append(date); }
  if (story.description) {
    const description = make('div','story-description');
    const descriptionId = 'description-' + String(story.transcript || story.title).replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase();
    description.id = descriptionId;
    description.hidden = true;
    for (const paragraph of story.description.split(/\n{2,}/).filter(Boolean)) description.append(make('p',null,paragraph));
    body.append(description);

    const toggle = make('button','story-description-toggle','Show description');
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-controls',descriptionId);
    const toggleDescription = () => {
      const shouldExpand = description.hidden;
      document.querySelectorAll('.story-card.is-expanded').forEach(openCard => {
        if (openCard !== card) setCardExpanded(openCard,false);
      });
      setCardExpanded(card,shouldExpand);
    };
    toggle.addEventListener('click',toggleDescription);
    card.addEventListener('click',event => {
      if (event.target.closest('a,button')) return;
      toggleDescription();
    });
    body.append(toggle);
  }
  const actions = make('div','card-actions');
  if (story.transcript && safeLink(story.transcript)) {
    const read = make('a','button','Read transcript'); read.href = safeLink(story.transcript); actions.append(read);
  }
  if (story.episode && safeLink(story.episode)) {
    const listen = make('a','text-link','Listen on Spreaker'); listen.href = safeLink(story.episode); actions.append(listen);
  }
  body.append(actions); card.append(body); return card;
}
function render() {
  const query = normalize(search.value).trim();
  const matches = stories.filter(s => (!series.value || s.series === series.value) && normalize([s.title,s.series,s.description].join(' ')).includes(query));
  // The catalog follows Spreaker's newest-first order within each publication day.
  matches.sort((a, b) => {
    if (!a.published || !b.published) return Number(!a.published) - Number(!b.published);
    const chronological = a.published.localeCompare(b.published) || stories.indexOf(b) - stories.indexOf(a);
    return sort?.value === 'oldest' ? chronological : -chronological;
  });
  catalog.replaceChildren(...matches.map(makeCard));
  count.textContent = matches.length === 1 ? '1 story' : matches.length + ' stories';
  empty.hidden = matches.length > 0;
  document.querySelector('#empty-title').textContent = stories.length ? 'No matching stories.' : 'The first stories are on their way.';
  document.querySelector('#empty-description').textContent = stories.length ? 'Try another search or choose a different series.' : "We're preparing the written editions of our episodes. Check back soon to explore the archive.";
}
search.addEventListener('input',render); series.addEventListener('change',render); sort?.addEventListener('change',render);
fetch('stories/catalog.json').then(response => {
  if (!response.ok) throw new Error('Could not load catalog');
  return response.json();
}).then(data => {
  if (!Array.isArray(data)) throw new Error('Invalid catalog');
  stories = data.filter(s => s && typeof s.title === 'string');
  for (const name of [...new Set(stories.map(s => s.series).filter(Boolean))].sort()) {
    const option = make('option',null,name); option.value = name; series.append(option);
  }
  render();
}).catch(() => {
  count.textContent = 'Library temporarily unavailable';
  document.querySelector('#empty-title').textContent = 'The library could not be loaded.';
  document.querySelector('#empty-description').textContent = 'Please refresh the page to try again.';
  search.disabled = true; series.disabled = true; if (sort) sort.disabled = true;
});

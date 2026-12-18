# Publishing a story
Place a finished story in `stories/<slug>.html` as a standalone semantic HTML page with the original title and complete approved transcript. Link `../styles.css` and `../reader.js`, and use a `main.reader-shell` containing the story title, metadata, optional episode link, reader controls, and an `article.transcript` with paragraphs. Include a button each with IDs `reader-smaller`, `reader-larger`, `reader-theme` and a status element `reader-size` (aria-live=polite). The transcript must remain readable without JavaScript.

Add an entry to `stories/catalog.json` with keys `title`, `series`, `description`, `readingTime`, `cover`, `episode`, and `transcript`. Use a relative path from the site root for local assets and transcript pages. Omit optional fields when unavailable. The library only lists published, approved stories.

Publish the actual HTML transcript at its stable URL and use the exact URL as the HTML Transcript URL on Spreaker. When a timed transcript is produced, add a separate SRT or WebVTT file. Do not invent timestamps. Retain the original copyright notice.

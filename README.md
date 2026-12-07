# Zenzi Unisex Salon: website revamp preview

A working preview of the revamped zenzisalon.com: plain HTML, CSS and JavaScript, no build step.

**Live:** https://sridharchamp.github.io/zenzi-salon-preview/

## How it works
- **Pages:** Home, Services & prices, one page per service (16), Gallery, Outlets, About & franchise, Book. Routing is client-side (`#/services/...`).
- **Content is live:** on load, `assets/data.js` reads the salon's current WordPress site through its public REST API (`/wp-json/wp/v2/pages`), cleans it (copied text, template leftovers, typos) and renders it. If the site can't be reached, it falls back to the saved copy in `data/snapshot.js`.
- **Not from the old site:** prices and durations (samples until Zenzi sends its list), and the offer text. Both are in `CONFIG` at the top of `assets/data.js`.
- **What's new:** the button at the bottom left lists what changed on each page and every fix applied to the live content.

## Run locally
```
python -m http.server 5173
```
then open http://127.0.0.1:5173/

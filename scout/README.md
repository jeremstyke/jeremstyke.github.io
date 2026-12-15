<p align="center">
  <img src="icon.svg" width="88" alt="Scout logo">
</p>

<h1 align="center">Scout</h1>

<p align="center">
  <b>The answer, and the sites behind it.</b><br>
  An AI search engine that cites every line and sends you to the websites, instead of replacing them.
</p>

<p align="center">
  <a href="https://jeremstyke.github.io/scout/"><b>Try Scout</b></a>
</p>

---

## Why Scout

AI answers are fast, but they often keep you on the answer page. The websites that did the work get less and less traffic.

Scout does the opposite:

- **A short answer, not an essay.** Two to four sentences, in plain words.
- **Every sentence is sourced.** Each claim ends with a numbered, colour-coded source. Tap it to open the page.
- **Websites first.** The sources are shown as large cards with the site name, the page title, a one-line summary and a clear "Visit site" button.
- **Independent sites welcome.** Scout is asked to prefer specialised and official sources over big aggregators, when they are reliable.
- **Follow-up questions** to keep exploring.
- **News tab.** Today's top stories by topic (world, tech, business, sports, science), each linked to the site that reported it.
- **English and French.** [English](https://jeremstyke.github.io/scout/) · [Français](https://jeremstyke.github.io/scout/fr/)
- **Use it as your search engine.** Scout ships an OpenSearch file, so Chrome, Edge and Firefox can add it as a search engine after one visit.

## How it works

```
You ask a question
      |
      v
Scout searches the web and reads the best pages
      |
      v
It writes a short answer, with a source number on every sentence
      |
      v
You get the answer + the websites, as cards you can open
```

- **Front end:** one static page (`index.html`), hosted on GitHub Pages. No framework, no tracking.
- **Back end:** a small API that runs the search and writes the answer with sources.
- **Free use:** 10 searches per person per day, so the service stays free.

## Privacy

- No account, no cookies, no ads.
- Your question is sent to the Scout API, which uses an AI provider to search the web and write the answer.
- Your IP address is only kept in memory, for the daily limit, and is never stored in a database.

## Status

Scout is an early preview. Answers are written by AI from the sources shown: always check the original page before relying on it.

## Feedback

Ideas and bug reports are welcome in the [issues](https://github.com/jeremstyke/jeremstyke.github.io/issues).

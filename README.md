# Hello, Brussels

You built something. Find out which EU rules apply to it: 10 questions, 2 minutes, plain language.

**Beta.** The rules have not been reviewed by a lawyer yet. This is a guide, not legal advice, and it is not connected to the EU or its institutions.

- The answers stay in the browser. Nothing is saved or sent.
- The result comes from fixed rules, not from AI. Each one links to the law.
- The PDF checklist is made in the browser.
- You can start from a public GitHub repo: your browser reads a few files (package.json, requirements.txt, .env.example and the like) straight from GitHub and ticks the answers it can. You check each one. From .env files only the names are read, never the values. Files you drop in stay in your browser.
- You can also start from a website: our scanner opens its home page once, without running its scripts, and nothing is saved.

Open: https://tatiana-vorontsova.github.io/hello-brussels/

## Files

- `index.html`: the test, its questions and rules
- `pdf.js`: the PDF checklist, with jsPDF and the font inside
- `scan.js`: reads a repo, dropped files or a website and suggests answers
- `worker/`: the website scanner, a Cloudflare Worker at hello-brussels-scan.tanyavares.workers.dev. It opens the home page once and sends back its HTML and cookie names. The code there is pasted by hand from `worker/site-scan.js`: update both together.
- `i18n/`: translations. `de.json`, `fr.json`, `es.json` map each English text to its translation; `extract.js` lists every text that needs one (`keys.json`).
- `build.js`: makes `de/`, `fr/` and `es/` from `index.html` and the translations. Run `node i18n/extract.js && node build.js` after any change to the texts, and add the new texts to every language file. Never edit `de/`, `fr/` or `es/` by hand.

English is the reference. The other languages were translated with AI and are marked as not yet checked by a native speaker.

## Third-party parts

- [jsPDF](https://github.com/parallax/jsPDF) 4.2.1, MIT licence
- [Instrument Sans](https://github.com/Instrument/instrument-sans), SIL Open Font License 1.1

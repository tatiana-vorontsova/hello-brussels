/* Builds the language versions: node build.js
   index.html is the English page and the template. For each language in i18n/<code>.json
   this writes <code>/index.html with the translations inside, paths pointing one level up,
   and hreflang links on every page. Run it after any change to index.html or a translation. */
const fs = require("fs"), path = require("path");
const SITE = "https://tatiana-vorontsova.github.io/hello-brussels/";
const LANGS = ["en", "de", "fr", "es"], OG = { en: "en_GB", de: "de_DE", fr: "fr_FR", es: "es_ES" };
const root = __dirname, file = path.join(root, "index.html");
let src = fs.readFileSync(file, "utf8");

/* hreflang block, the same on every page */
const alt = LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${SITE}${l === "en" ? "" : l + "/"}">`).join("\n")
  + `\n<link rel="alternate" hreflang="x-default" href="${SITE}">`;
const block = (l) => `<!--i18n-->\n<link rel="canonical" href="${SITE}${l === "en" ? "" : l + "/"}">\n${alt}\n<meta property="og:locale" content="${OG[l]}">\n<!--/i18n-->`;
const strip = s => s.replace(/<!--i18n-->[\s\S]*?<!--\/i18n-->\n?/, "");
src = strip(src).replace('<link rel="icon"', block("en") + '\n<link rel="icon"');
fs.writeFileSync(file, src);

const esc = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
for (const l of LANGS.filter(l => l !== "en")) {
  const tr = JSON.parse(fs.readFileSync(path.join(root, "i18n", l + ".json"), "utf8"));
  const t = k => { if (!(k in tr)) throw Error(l + ": no translation for " + JSON.stringify(k)); return tr[k] };
  let h = strip(src).replace('<link rel="icon"', block(l) + '\n<link rel="icon"');
  const swap = (a, b) => { if (!h.includes(a)) throw Error("not found: " + a); h = h.split(a).join(b) };
  swap('<html lang="en">', `<html lang="${l}">`);
  swap("<title>Hello, Brussels</title>", `<title>Hello, Brussels</title>`);
  swap('<meta name="description" content="You built something. Find out which EU rules apply to it. 10 questions, 2 minutes, no legalese.">',
    `<meta name="description" content="${esc(t("You built something. Find out which EU rules apply to it. 10 questions, 2 minutes, no legalese."))}">`);
  swap('<meta property="og:title" content="Hello, Brussels: which EU rules apply to your product?">',
    `<meta property="og:title" content="${esc(t("Hello, Brussels: which EU rules apply to your product?"))}">`);
  swap('<meta property="og:description" content="10 questions. 2 minutes. No legalese.">',
    `<meta property="og:description" content="${esc(t("10 questions. 2 minutes. No legalese."))}">`);
  swap(`<meta property="og:url" content="${SITE}">`, `<meta property="og:url" content="${SITE}${l}/">`);
  swap('href="icon.svg"', 'href="../icon.svg"');
  swap('<script src="scan.js?', `<script>window.HB_TR=${JSON.stringify(tr)};window.HB_BASE="../";</script>\n<script src="../scan.js?`);
  swap('<p class="beta">Beta. Rules not yet reviewed by a lawyer.</p>',
    `<p class="beta"><span class="full">${esc(t("Beta. Rules not yet reviewed by a lawyer. Translated with AI, not yet checked by a native speaker."))}</span><span class="short">${esc(t("Beta. Translated with AI, not yet checked."))}</span></p>`);
  swap('<main id="app" class="start"><div class="in"><h1>Hello, Brussels.</h1><p class="lead g">You built something. Find out which EU rules apply to it.</p></div></main>',
    `<main id="app" class="start"><div class="in"><h1>Hello, Brussels.</h1><p class="lead g">${esc(t("You built something. Find out which EU rules apply to it."))}</p></div></main>`);
  fs.mkdirSync(path.join(root, l), { recursive: true });
  fs.writeFileSync(path.join(root, l, "index.html"), h);
  console.log("wrote", l + "/index.html");
}

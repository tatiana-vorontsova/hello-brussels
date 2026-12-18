/* Hello, Brussels website scanner: a Cloudflare Worker.
   Loads one public home page, the way a first-time visitor's browser asks for it, and sends back
   the HTML and the names of the cookies the server sets. It runs no scripts and keeps nothing.
   The matching happens in the browser, in scan.js, so the rules stay in one place. */
const ORIGINS = ["https://tatiana-vorontsova.github.io", "https://hellobrussels.eu", "https://www.hellobrussels.eu"];
const MAX = 1_500_000, HOPS = 5, TIMEOUT = 8000;

const blockedHost = h => {
  h = h.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal") || !h.includes(".")) return true;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h) || h.includes(":")) return true; /* IP addresses: only names */
  return false;
};
const okUrl = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) && !x.username && !x.password && (!x.port || x.port === "80" || x.port === "443") && !blockedHost(x.hostname) ? x : null } catch { return null } };

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const cors = { "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0], "Vary": "Origin", "Cache-Control": "no-store" };
    const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...cors, "Access-Control-Allow-Methods": "GET" } });
    if (req.method !== "GET") return json({ error: "method" }, 405);
    if (origin && !ORIGINS.includes(origin)) return json({ error: "origin" }, 403);
    if (env.LIMIT) { const { success } = await env.LIMIT.limit({ key: req.headers.get("CF-Connecting-IP") || "x" }); if (!success) return json({ error: "limit" }, 429) }

    let url = okUrl(new URL(req.url).searchParams.get("url") || "");
    if (!url) return json({ error: "blocked" }, 400);
    const cookies = new Set();
    try {
      let r;
      for (let hop = 0; ; hop++) {
        r = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(TIMEOUT), headers: {
          "User-Agent": "Mozilla/5.0 (compatible; HelloBrusselsBot/0.1; +https://hellobrussels.eu)",
          "Accept": "text/html,application/xhtml+xml", "Accept-Language": "en" } });
        const set = r.headers.getSetCookie ? r.headers.getSetCookie() : (r.headers.getAll?.("Set-Cookie") || []);
        for (const c of set) { const n = c.split("=")[0].trim(); if (n) cookies.add(n) }
        if (r.status < 300 || r.status > 399) break;
        const next = okUrl(new URL(r.headers.get("Location") || "", url).href);
        if (!next || hop >= HOPS) return json({ error: "blocked" }, 400);
        url = next;
      }
      if (!/html/i.test(r.headers.get("Content-Type") || "")) return json({ error: "nothtml", status: r.status }, 422);
      const reader = r.body.getReader(), parts = []; let size = 0;
      while (size < MAX) { const { done, value } = await reader.read(); if (done) break; parts.push(value); size += value.length }
      reader.cancel().catch(() => {});
      const html = new TextDecoder().decode(await new Blob(parts).arrayBuffer()).slice(0, MAX);
      return json({ url: url.href, status: r.status, html, cookies: [...cookies] });
    } catch (e) {
      return json({ error: "site" }, 502);
    }
  }
};

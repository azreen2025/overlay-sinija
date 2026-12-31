const fs=require('fs');let h=fs.readFileSync('src/app.src.html','utf8');
const f=w=>`@font-face{font-family:"Barlow Condensed";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-${w}-normal.woff2`).toString('base64')}) format("woff2")}`;
h=h.replace('/*FONT*/',()=>f(600)+f(800));
const cf=h.replace('<html lang="ms">','<html lang="ms" data-cf>');
fs.writeFileSync('src/worker.js',`// Overlay Sinija: Cloudflare Worker. Perlu: D1 binding "DB" dan secret "PIN".
const HTML = ${JSON.stringify(cf).replace(/<\/script/g,'<\\/script')};
const j = (b, s) => new Response(b === null ? null : JSON.stringify(b), { status: s || 200, headers: { "content-type": "application/json", "cache-control": "no-store", "x-now": String(Date.now()) } });
const hash = async s => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
async function same(a, b) { const [x, y] = await Promise.all([hash(a), hash(b)]); let d = 0; for (let i = 0; i < 32; i++) d |= x[i] ^ y[i]; return d === 0; }
const init = db => db.prepare("CREATE TABLE IF NOT EXISTS ov (id INTEGER PRIMARY KEY, r INTEGER NOT NULL, s TEXT NOT NULL)").run();
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === "/api/state") {
      if (!env.DB) return j({ e: "Binding DB belum ada" }, 503);
      if (req.method === "GET") {
        let row;
        try { row = await env.DB.prepare("SELECT r FROM ov WHERE id=1").first(); } catch (e) { await init(env.DB); }
        if (!row || String(row.r) === u.searchParams.get("r")) return j(null, 204);
        row = await env.DB.prepare("SELECT r, s FROM ov WHERE id=1").first();
        return j({ r: row.r, s: JSON.parse(row.s) });
      }
      if (req.method === "POST") {
        let pin = ""; try { pin = decodeURIComponent(req.headers.get("x-pin") || ""); } catch (e) {}
        if (!env.PIN || !(await same(pin, env.PIN))) return j({ e: "Kata laluan salah" }, 401);
        const s = await req.text();
        if (s.length > 1500000) return j({ e: "Terlalu besar" }, 413);
        try { JSON.parse(s); } catch (e) { return j({ e: "Data rosak" }, 400); }
        const q = () => env.DB.prepare("INSERT INTO ov (id, r, s) VALUES (1, 1, ?1) ON CONFLICT(id) DO UPDATE SET r = r + 1, s = ?1").bind(s).run();
        try { await q(); } catch (e) { await init(env.DB); await q(); }
        return j({ ok: 1 });
      }
      return j({ e: "Tidak dibenarkan" }, 405);
    }
    if (u.pathname === "/" || u.pathname === "/live") return new Response(HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
    return new Response("Tiada halaman", { status: 404 });
  }
};
`);

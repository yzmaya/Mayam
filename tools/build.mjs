// Compila los .jsx del sitio a JavaScript listo para el navegador.
//   components/*.jsx -> js/components/*.js
//   pages/*.jsx      -> js/pages/*.js
// Usa la misma configuración que Babel standalone aplicaba en el navegador
// (presets react + env y los mismos plugins), así el comportamiento no cambia.
// Uso: npm run build

import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, basename } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const Babel = require('@babel/standalone');
const root = join(fileURLToPath(import.meta.url), '..', '..');

const OPTIONS = {
  presets: ['react', 'env'],
  plugins: ['transform-class-properties', 'transform-object-rest-spread', 'transform-flow-strip-types'],
  targets: { browsers: undefined },
  comments: false,
  minified: true,
};

let total = 0;
for (const dir of ['components', 'pages']) {
  const outDir = join(root, 'js', dir);
  await mkdir(outDir, { recursive: true });
  const files = (await readdir(join(root, dir))).filter(f => f.endsWith('.jsx'));
  for (const f of files) {
    const src = await readFile(join(root, dir, f), 'utf8');
    const { code } = Babel.transform(src, { ...OPTIONS, filename: f });
    await writeFile(join(outDir, basename(f, '.jsx') + '.js'), code + '\n');
    total++;
  }
}
console.log(`Compilados ${total} archivos en js/`);

// ── sitemap.xml ─────────────────────────────────────────────
// Páginas fijas + todos los artículos publicados en Supabase.
// Cloudflare sirve las páginas sin ".html", así que se listan las URLs finales.
const SITE = 'https://mayam.lat';
const SUPABASE_URL = 'https://wbujrdnolbdcleejnrft.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndidWpyZG5vbGJkY2xlZWpucmZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk3MTUzNTUsImV4cCI6MjA5NTI5MTM1NX0.vkzxEe7tvbXwQOOYGYKEJbsXQ-HOAobxnB-PRxOpkCc';

const today = new Date().toISOString().slice(0, 10);
const urls = [
  { loc: `${SITE}/`, priority: '1.0', changefreq: 'weekly', lastmod: today },
  { loc: `${SITE}/blog`, priority: '0.9', changefreq: 'daily', lastmod: today },
  ...['agentes-whatsapp', 'maquila-video', 'capacitacion', 'consultoria', 'nosotros', 'contacto']
    .map(p => ({ loc: `${SITE}/${p}`, priority: '0.8', changefreq: 'monthly' })),
];

const staticPosts = (await readdir(join(root, 'blog')))
  .filter(f => f.endsWith('.html') && f !== 'post.html');
for (const f of staticPosts) {
  urls.push({ loc: `${SITE}/blog/${basename(f, '.html')}`, priority: '0.7', changefreq: 'monthly' });
}

try {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/blog_posts?select=slug,published_at,updated_at,created_at&status=eq.published&order=published_at.desc`,
    { headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}` } },
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const posts = await res.json();
  for (const p of posts) {
    if (!p.slug) continue;
    const lastmod = (p.updated_at || p.published_at || p.created_at || '').slice(0, 10);
    urls.push({
      loc: `${SITE}/blog/post?slug=${encodeURIComponent(p.slug)}`,
      priority: '0.7', changefreq: 'monthly', ...(lastmod && { lastmod }),
    });
  }
  console.log(`sitemap: ${posts.length} artículos desde Supabase`);
} catch (e) {
  console.warn(`sitemap: no se pudieron leer los artículos de Supabase (${e.message}); se generan solo páginas fijas`);
}

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(u => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`),
  '</urlset>', ''].join('\n');
await writeFile(join(root, 'sitemap.xml'), xml);
console.log(`sitemap.xml: ${urls.length} URLs`);

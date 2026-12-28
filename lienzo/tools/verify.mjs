// Comprobaciones automáticas de la entrega de Lienzo (sin navegador).
// Uso: node tools/verify.mjs   (también funciona con Bun: bun tools/verify.mjs)
// Sale con código 1 si alguna comprobación falla. Imprime evidencia para review/3.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const P = (...a) => join(root, ...a);
const read = (p) => readFileSync(P(p), 'utf8');
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const rows = [];
const ok = (id, name, detail) => rows.push({ id, name, ok: true, detail: String(detail ?? '') });
const check = (id, name, fn) => {
  try {
    const d = fn();
    if (d === false) throw new Error('devolvió false');
    ok(id, name, d);
  } catch (e) {
    rows.push({ id, name, ok: false, detail: String(e?.message || e) });
  }
};
const must = (cond, msg) => { if (!cond) throw new Error(msg); };
const count = (re, s) => (s.match(re) || []).length;

// ---------- LIC: licencia y atribución ----------
check('LIC-01', 'Aviso MIT original y atribución a Paperwall en LICENSE, CREDITS y HTML', () => {
  const lic = read('LICENSE');
  must(/MIT License/.test(lic) && /Copyright \(c\) 2026 Manohar/.test(lic), 'LICENSE sin aviso MIT original');
  must(/Lienzo contributors/.test(lic), 'LICENSE sin mención de modificaciones');
  const cr = read('CREDITS.md');
  must(/github\.com\/manoharys\/paperwall/.test(cr) && /3d094911afdcaac9bab695012339d3dcf827ad5831af19ae9f0a5019498f083c/.test(cr), 'CREDITS sin origen o hash');
  for (const f of ['web/index.html', 'web/lienzo.html']) {
    const html = read(f);
    must(html.includes('Based on Paperwall (https://github.com/manoharys/paperwall)') && html.includes('Copyright (c) 2026 Manohar'), `${f} sin banner de atribución`);
  }
  for (const f of ['web/LICENSE', 'web/CREDITS.md']) must(existsSync(P(f)), `falta ${f}`);
  return 'LICENSE+CREDITS+web/{LICENSE,CREDITS.md}+banner en index/lienzo';
});
check('LIC-02', 'Licencias de fuentes e iconos presentes en el repo y en web/', () => {
  must(existsSync(P('assets/fonts/LICENSES.md')), 'sin assets/fonts/LICENSES.md');
  const fl = readdirSync(P('assets/fonts')).filter((f) => f.endsWith('.LICENSE.txt')).length;
  must(fl === 92, `se esperaban 92 licencias de fuente, hay ${fl}`);
  must(existsSync(P('assets/licenses/lucide.txt')) && /ISC License/.test(read('assets/licenses/lucide.txt')), 'sin licencia Lucide');
  const webFl = readdirSync(P('web/fonts')).filter((f) => f.endsWith('.LICENSE.txt')).length;
  must(webFl === 92, `web/fonts debería llevar 92 licencias, hay ${webFl}`);
  must(existsSync(P('web/licenses/lucide.txt')), 'falta web/licenses/lucide.txt');
  return `92 licencias de fuentes + Lucide ISC en repo y web/`;
});

// ---------- BLD: artefactos de compilación ----------
const REQUIRED = [
  'web/index.html', 'web/lienzo.html', 'web/sw.js', 'web/manifest.webmanifest',
  'web/icons/icon-192.png', 'web/icons/icon-512.png', 'web/og.png',
  'web/LICENSE', 'web/CREDITS.md', 'web/fonts/LICENSES.md', 'web/licenses/lucide.txt',
];
check('BLD-01', 'Salida web/ completa: hosted, un-archivo, sw, manifest, iconos, fuentes, licencias', () => {
  for (const f of REQUIRED) {
    must(existsSync(P(f)) && statSync(P(f)).size > 0, `falta o vacío: ${f}`);
  }
  const woff2 = readdirSync(P('web/fonts')).filter((f) => f.endsWith('.woff2')).length;
  must(woff2 === 152, `se esperaban 152 woff2, hay ${woff2}`);
  const man = JSON.parse(read('web/manifest.webmanifest'));
  must(man.name === 'Lienzo' && man.short_name === 'Lienzo', 'manifest sin marca Lienzo');
  for (const i of man.icons) must(existsSync(P('web', i.src)), `icono del manifest inexistente: ${i.src}`);
  return `${REQUIRED.length} obligatorios + 152 woff2; manifest ${man.name}`;
});
check('BLD-02', 'web/ generado desde src/ por scripts/build.mjs (90 módulos, sin restos de v2)', () => {
  const b = read('scripts/build.mjs');
  must(/const web = join\(root, 'web'\)/.test(b), 'build.mjs no escribe en web/');
  must(!existsSync(P('web/js')) && !existsSync(P('web/css')) && !existsSync(P('web/icon.svg')), 'restos de la web v2');
  const html = read('web/index.html');
  const mods = count(/^__m\[\d+\] = \(\(\) => \{$/gm, html);
  must(mods === 90, `módulos en el bundle: ${mods} (se esperaban 90)`);
  return `90 módulos; ${(html.length / 1024).toFixed(0)} KB index.html; ${(read('web/lienzo.html').length / 1e6).toFixed(2)} MB lienzo.html`;
});
check('BND-01', 'index.html: CSP con hashes SHA-256 válidos, sin /src/, scripts parseables', () => {
  const html = read('web/index.html');
  const csp = (html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1];
  must(csp, 'sin meta CSP');
  must(csp.includes("default-src 'none'"), 'CSP sin default-src none');
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  must(scripts.length === 2, `se esperaban 2 scripts inline, hay ${scripts.length}`);
  for (const s of scripts) {
    const hash = `'sha256-${createHash('sha256').update(s, 'utf8').digest('base64')}'`;
    must(csp.includes(hash), 'hash CSP no coincide con un script inline');
    new Function(s); // lanza SyntaxError si el bundle no es JavaScript válido
  }
  must(!html.includes('/src/'), 'queda una referencia /src/');
  return `CSP con ${scripts.length} hashes verificados; sintaxis JS válida`;
});
check('BND-02', 'lienzo.html autocontenido: 152 fuentes embebidas (92 familias) y sin LIENZO_FONTS externo', () => {
  const html = read('web/lienzo.html');
  must(!html.includes('globalThis.LIENZO_FONTS = "fonts/"'), 'lienzo.html no debe apuntar a fonts/');
  must(/globalThis\.LIENZO_ASSETS = \{"fonts":\{/.test(html), 'sin LIENZO_ASSETS');
  const embedded = count(/"data:font\/woff2;base64,/g, html);
  must(embedded === 152, `fuentes embebidas: ${embedded} (se esperaban 152)`);
  for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(m[1]);
  return `152 woff2 embebidos; ${(html.length / 1048576).toFixed(2)} MB; sintaxis válida`;
});
check('SITE-01', 'URL absoluta de vista previa (og:url/og:image) y configurable por LIENZO_SITE_URL', () => {
  const html = read('web/index.html');
  const url = (html.match(/<meta property="og:url" content="([^"]+)">/) || [])[1];
  const img = (html.match(/<meta property="og:image" content="([^"]+)">/) || [])[1];
  must(/^https:\/\/[^/]+\/.+/.test(url || ''), `og:url inválida: ${url}`);
  must(img === `${url}og.png`, `og:image (${img}) no deriva de og:url (${url})`);
  const b = read('scripts/build.mjs');
  must(b.includes('process.env.LIENZO_SITE_URL'), 'build.mjs no lee LIENZO_SITE_URL');
  const wf = read('../.github/workflows/deploy-lienzo-pages.yml');
  must(/LIENZO_SITE_URL:/.test(wf), 'Pages no define LIENZO_SITE_URL');
  return `og:url=${url}, og:image=${img}`;
});

// ---------- BRD: marca ----------
check('BRD-01', 'Marca Lienzo en título, boot, manifest, SW y textos; atribución conservada', () => {
  const idx = read('src/app/index.html');
  must(idx.includes('<title>Lienzo:') && idx.includes('<span class="logo"></span>Lienzo') && idx.includes('Lienzo is loading'), 'index.html sin marca Lienzo');
  for (const f of ['src/app/home.js', 'src/app/main.js']) must(read(f).includes("'Lienzo'"), `${f} sin marca Lienzo`);
  const sw = read('web/sw.js');
  must(sw.includes("CACHE = 'lienzo-") && sw.includes("FONT_CACHE = 'lienzo-fonts'"), 'SW sin caché Lienzo');
  const html = read('web/index.html');
  const brand = count(/Paperwall/g, html);
  const up = count(/github\.com\/manoharys\/paperwall/g, html) + count(/manoharys\.github\.io\/paperwall/g, html);
  // Solo el banner (Paperwall con mayúscula) y 2 URL de atribución pueden nombrar al original.
  must(brand === 1, `Paperwall (marca) en index.html: ${brand} (esperada 1, el banner)`);
  must(up === 3, `URL de atribución en index.html: ${up} (esperadas 3)`);
  return `Paperwall solo en banner + 3 URL de atribución; CACHE=${(sw.match(/const CACHE = '([^']+)'/) || [])[1]}`;
});
check('BRD-02', 'Textos de interfaz en 9 idiomas con Lienzo y sin Paperwall en src/', () => {
  const dir = P('src/app/locales');
  const files = readdirSync(dir).filter((f) => f.endsWith('.js')).sort();
  must(files.length === 9, `idiomas: ${files.length}`);
  for (const f of files) {
    const s = readFileSync(join(dir, f), 'utf8');
    must(!/Paperwall/.test(s), `${f} aún dice Paperwall`);
    must(/Lienzo/.test(s), `${f} sin marca Lienzo`);
  }
  const src = [];
  const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (/\.(js|html|css)$/.test(n)) src.push(p); } };
  walk(P('src'));
  const bad = src.filter((p) => /Paperwall/.test(readFileSync(p, 'utf8')));
  must(bad.length === 0, `quedan ${bad.length} archivos con Paperwall en src/`);
  return `${files.length} idiomas: ${files.map((f) => f.replace('.js', '')).join(', ')}; 0 Paperwall en src/`;
});

// ---------- PRT: paridad de la matriz de funciones ----------
check('PRT-01', 'Matriz de funciones conservada: 185 funciones en 17 áreas, todas con prueba E2E', () => {
  const f = JSON.parse(read('features.json'));
  const all = f.areas.flatMap((a) => a.features);
  must(f.areas.length === 17, `áreas: ${f.areas.length}`);
  must(all.length === 185, `funciones: ${all.length}`);
  must(new Set(all.map((x) => x.id)).size === all.length, 'ids duplicados');
  const e2e = readdirSync(P('test/e2e')).filter((x) => x.endsWith('.test.js')).map((x) => readFileSync(P('test/e2e', x), 'utf8')).join('\n');
  const covered = new Set([...e2e.matchAll(/\[([A-Z]+-\d+)\]/g)].map((m) => m[1]));
  const missing = all.filter((x) => !covered.has(x.id));
  must(missing.length === 0, `funciones sin prueba E2E: ${missing.map((x) => x.id).join(', ')}`);
  return `17 áreas, 185 funciones, 185 con id en test/e2e`;
});
check('PRT-02', 'Suite E2E conservada: 17 archivos .test.js de navegador (no se ejecutó aquí)', () => {
  const files = readdirSync(P('test/e2e')).filter((x) => x.endsWith('.test.js'));
  must(files.length === 17, `archivos e2e: ${files.length}`);
  const lines = files.reduce((n, x) => n + count(/^test\(/gm, readFileSync(P('test/e2e', x), 'utf8')), 0);
  must(lines >= 200, `declaraciones test(): ${lines}`);
  return `${files.length} archivos, ${lines} declaraciones test() (requieren Chromium: NO ejecutadas)`;
});

// ---------- WEB: servidor estático y service worker ----------
check('WEB-01', 'SW precachea index/manifest/iconos y 152 fuentes existentes; FILES existen', () => {
  const sw = read('web/sw.js');
  const files = (sw.match(/const FILES = (\[[^\]]+\]);/) || [])[1];
  const fonts = (sw.match(/const FONTS = (\[[^\]]+\]);/) || [])[1];
  must(files && fonts, 'sw.js sin FILES/FONTS');
  const listFiles = new Function(`return ${files}`)();
  for (const f of listFiles) {
    const p = f === './' ? 'web/index.html' : `web/${f.replace(/^\.\//, '')}`;
    must(existsSync(P(p)), `FILES inexistente: ${f}`);
  }
  const list = new Function(`return ${fonts}`)();
  must(list.length === 152, `FONTS: ${list.length}`);
  for (const f of list) must(existsSync(P('web', f.replace(/^\.\//, ''))), `fuente inexistente: ${f}`);
  return `FILES=${listFiles.length} ok; FONTS=${list.length} ok`;
});
await (async () => {
  let server;
  try {
    const { startServer } = await import('../scripts/serve.mjs');
    server = await startServer({ dir: 'web', listenPort: 0 });
    const base = `http://127.0.0.1:${server.address().port}`;
    const r1 = await fetch(`${base}/`);
    const r2 = await fetch(`${base}/lienzo.html`);
    const r3 = await fetch(`${base}/fonts/inter-400.woff2`);
    const r4 = await fetch(`${base}/manifest.webmanifest`);
    must(r1.status === 200 && (await r1.text()).includes('Lienzo:'), 'GET / no devuelve index de Lienzo');
    must(r2.status === 200, 'GET /lienzo.html falla');
    must(r3.status === 200 && /font\/woff2/.test(r3.headers.get('content-type') || ''), 'fuente no servida como woff2');
    must(r4.status === 200 && (await r4.json()).name === 'Lienzo', 'manifest no servido');
    ok('WEB-02', 'Servidor estático sirve index, lienzo.html, fuentes y manifest', `${base} → 200 en /, /lienzo.html, /fonts/inter-400.woff2, /manifest.webmanifest`);
  } catch (e) {
    rows.push({ id: 'WEB-02', name: 'Servidor estático sirve index, lienzo.html, fuentes y manifest', ok: false, detail: String(e?.message || e) });
  } finally {
    await new Promise((ok) => (server ? server.close(ok) : ok()));
  }
})();

// ---------- CI / Android ----------
check('CI-01', 'Flujos: CI ejecuta unit+E2E con Chromium; Pages compila y publica web; APK usa gradle -p lienzo', () => {
  const ci = read('../.github/workflows/ci-lienzo.yml');
  for (const s of ['node-version: 22', 'npm ci', 'playwright install', 'npm test', 'npm run build', 'npm run test:e2e', 'working-directory: lienzo']) {
    must(ci.includes(s), `ci-lienzo.yml sin «${s}»`);
  }
  const pages = read('../.github/workflows/deploy-lienzo-pages.yml');
  for (const s of ['npm run build', "path: 'lienzo/web'", 'LIENZO_SITE_URL', 'working-directory: lienzo']) must(pages.includes(s), `pages sin «${s}»`);
  const apk = read('../.github/workflows/build-lienzo-apk.yml');
  for (const s of ['gradle -p lienzo assembleDebug', 'lienzo/app/build/outputs/apk/debug/app-debug.apk', 'lienzo-apk']) must(apk.includes(s), `apk workflow sin «${s}»`);
  return 'ci-lienzo.yml + deploy-lienzo-pages.yml + build-lienzo-apk.yml revisados';
});
check('AND-01', 'APK: syncWeb copia web/, MainActivity carga assets/www y el bundle usa LienzoAndroid.saveBase64', () => {
  const g = read('app/build.gradle.kts');
  must(/val syncWeb = tasks\.register<Copy>\("syncWeb"\)/.test(g), 'sin tarea syncWeb');
  must(/from\(rootProject\.file\("web"\)\)/.test(g) && /into\(layout\.projectDirectory\.dir\("src\/main\/assets\/www"\)\)/.test(g), 'syncWeb no copia web/ a assets/www');
  must(/dependsOn\(syncWeb\)/.test(g), 'preBuild no depende de syncWeb');
  const kt = read('app/src/main/java/com/androidcode/lienzo/MainActivity.kt');
  must(/@JavascriptInterface\s+fun saveBase64/.test(kt), 'MainActivity sin saveBase64');
  must(kt.includes('appassets.androidplatform.net/assets/www/index.html'), 'MainActivity no carga assets/www/index.html');
  const ui = read('src/app/ui.js');
  must(ui.includes('LienzoAndroid') && ui.includes('saveBase64') && ui.includes('toast(String(result))'), 'ui.js sin puente de descarga Android');
  const html = read('web/index.html');
  must(html.includes('saveBase64') && html.includes('LienzoAndroid'), 'bundle sin puente Android');
  return 'syncWeb → assets/www; MainActivity.saveBase64 presente; puente en ui.js y bundle';
});
check('MOD-01', 'Documentación de entrega coherente: docs, evidencias review/3 y RUN-LEDGER con la iteración 3', () => {
  const required = [
    'README.md', 'DESIGN.md', 'PARITY.md', 'RUN-LEDGER.md', 'CREDITS.md',
    'review/3/iteration-plan-3.md', 'review/3/iteration-notes.md', 'review/3/gap-report.md',
    'review/3/review-1.md', 'review/3/review-2.md', 'review/3/score.txt',
    // static-checks.txt es la salida de este mismo verificador; no se auto-comprueba.
    'review/3/unit-tests.txt', 'review/3/build.txt',
    'review/3/site-url-check.txt',
  ];
  for (const f of required) {
    must(existsSync(P(f)) && statSync(P(f)).size > 0, `falta o vacío: ${f}`);
  }
  must(/iteración 3/i.test(read('README.md')), 'README no describe la iteración 3');
  const ledger = read('RUN-LEDGER.md');
  must(/## Entry 4/.test(ledger) && /## Entry 5/.test(ledger), 'RUN-LEDGER sin entradas 4-5 de la iteración 3');
  must(/iteración 3/i.test(ledger), 'RUN-LEDGER no describe la iteración 3');
  const parity = read('PARITY.md');
  must(parity.includes('review/3/review-1.md') && parity.includes('review/3/review-2.md'), 'PARITY no referencia las dos revisiones');
  return `${required.length} archivos de entrega/evidencia; RUN-LEDGER entries 4-5; doble revisión referenciada`;
});

// ---------- informe ----------
const pass = rows.filter((r) => r.ok).length;
console.log('# Comprobaciones de Lienzo (tools/verify.mjs)');
console.log(`# fecha: ${new Date().toISOString()}`);
console.log(`# resultado: ${pass}/${rows.length} comprobaciones OK\n`);
for (const r of rows) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.id} — ${r.name}\n      ${r.detail}`);
console.log('\n## SHA-256 de artefactos clave');
for (const f of ['web/index.html', 'web/lienzo.html', 'web/sw.js', 'web/manifest.webmanifest', 'web/LICENSE', 'src/app/main.js', 'scripts/build.mjs', 'features.json', 'LICENSE', 'CREDITS.md']) {
  if (existsSync(P(f))) console.log(`${sha(readFileSync(P(f)))}  ${f}`);
}
if (pass !== rows.length) process.exit(1);

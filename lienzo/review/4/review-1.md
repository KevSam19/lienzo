# Revisión 1 — iteración 4 (Lienzo v4, 0.9.0 «Studio indigo»)

- **Fecha:** 2026-12-28
- **Checklist:** `PARITY.md` v4 (19 must-haves, 5 should-haves, 4 out-of-scope), extensión
  de la v3 aprobada por el operador en el chat.
- **Build revisado:** árbol `lienzo/` sin repositorio git; `web/index.html` SHA-256
  `c7ac1ba56343c5272c1126d89adf8970c84b252e67c57c6fcde25f0da19d942d`, `web/lienzo.html`
  `9f9afe0c9ed6fdb7d467c53e1db032c829f551846a2664a831eaa7a936a3d56f`, `web/sw.js`
  `ddbf2a567ba9dd20749d26cc01972225f2401e44d4bf575e8d93aaa6620cc4a9`,
  `web/manifest.webmanifest` `b817c624a4c7b7d57ef83e23ee6b417eb2ebceef636174151e86631e569d21ac`.
- **Revisor:** agente de la sesión (primera pasada antes de la revisión independiente de
  ojos frescos registrada en `review-2.md`).
- **Método:** ejecución local con el motor Bun 1.4.4 embebido en AndroidCode
  (`BUN_BE_BUN=1`): `tools/verify.mjs` (18 comprobaciones estáticas) y `bun test test/unit`.
  No hay Chromium, JDK/Gradle ni ADB en este teléfono, así que E2E y APK no se ejecutan.

## Must-haves (19 / 19 pasan)

| id | resultado | evidencia |
|---|---|---|
| LIC-01 | pass | `static-checks.txt`: MIT de Manohar + Lienzo en LICENSE/CREDITS; banner en index y lienzo |
| LIC-02 | pass | `static-checks.txt`: 92 licencias de fuentes + Lucide ISC en repo y `web/` |
| BLD-01 | pass | `static-checks.txt`: 11 obligatorios, 152 woff2, manifest Lienzo, iconos v4 |
| BLD-02 | pass | `static-checks.txt` + `build.txt`: 92 módulos, `index.html` 2.370.563 B, `lienzo.html` 6.700.582 B, sin restos v2 |
| BND-01 | pass | `static-checks.txt`: CSP `default-src 'none'`, 2 hashes SHA-256, sin `/src/`, JS parseable |
| BND-02 | pass | `static-checks.txt`: 152 fuentes embebidas (92 familias), sin `fonts/` externo, JS parseable |
| SITE-01 | pass | `static-checks.txt`: `og:url`/`og:image` absolutas y derivadas de `LIENZO_SITE_URL` |
| BRD-01 | pass | `static-checks.txt`: Paperwall solo en banner + 2 URL de atribución; `CACHE=lienzo-0.9.0` |
| BRD-02 | pass | `static-checks.txt` + `unit-tests.txt`: 9 idiomas, 0 «Paperwall» en `src/`, test i18n verde |
| PRT-01 | pass | `static-checks.txt`: 185 funciones en 17 áreas, todas con id en `test/e2e` |
| PRT-02 | pass | `static-checks.txt`: 17 `.test.js` con 222 `test()` (no ejecutados aquí) |
| WEB-01 | pass | `static-checks.txt`: FILES=5 y FONTS=152 existen en `web/` |
| WEB-02 | pass | `static-checks.txt`: servidor 200 en `/`, `/lienzo.html`, fuente woff2 y manifest |
| CI-01 | pass | `static-checks.txt`: 3 flujos revisados (unit+E2E, Pages, APK) |
| AND-01 | pass | `static-checks.txt`: `syncWeb`, `saveBase64` y puente en `ui.js` y bundle |
| MOD-01 | pass | `static-checks.txt`: docs, `review/4/` y entradas 9–10 del ledger; doble revisión referenciada |
| V4-01 | pass | `static-checks.txt`: `icon.svg` + 192/512 RGBA + OG 1200×630 + paleta + boot animado + manifest + Android v4; copias idénticas en `web/` |
| V4-02 | pass | `static-checks.txt` + `unit-tests.txt`: 6 acentos, paleta Ctrl/Cmd+K, «Inspírame», 9 idiomas, 2 archivos nuevos, host Lienzo, 0.9.0 |
| UNIT-01 | pass | `unit-tests.txt`: 254 pass, 3 skip, 0 fail; 257 pruebas en 16 archivos |

**Puntuación must-haves de esta revisión: 19 / 19 (100 %).**

## Should-haves (0 / 5 verificados aquí; 5 / 5 pendientes de CI/escritorio)

| id | resultado | motivo |
|---|---|---|
| SH-01 | pendiente de CI | Las 185 funciones / 222 tests E2E requieren Chromium real. |
| SH-02 | pendiente de CI | PWA v4 offline instalable requiere navegador con service worker. |
| SH-03 | pendiente de CI | `access.test.js` y `look.test.js` requieren navegador; compatibilidad revisada por inspección (IBM Plex Sans, sin mayúsculas forzadas, `.preset-shape` sin fondo). |
| SH-04 | pendiente de CI | APK v4 requiere recompilar en CI y probar guardado en teléfono. |
| SH-05 | pendiente | Comparación visual lado a lado requiere revisión manual/escritorio. |

## Restricciones E2E comprobadas por inspección

- `look.test.js`: `--font` empieza por `"IBM Plex Sans"`, `loadFonts()` carga 400/700,
  no quedan `text-transform: uppercase` en la interfaz y `.preset-shape` no usa
  `background-image`.
- `access.test.js`: se conservan los selectores de contraste existentes con pares AA en
  claro y oscuro; los botones nuevos tienen `aria-label`/texto; IDs únicos; diálogos con
  `role=dialog`/`aria-modal`/título; foco visible global.
- `languages.test.js`: `.block h2` sigue siendo `home.create` y las 33 claves nuevas están
  en los 9 idiomas sin claves crudas.
- `designs.test.js`: `#boot` se elimina al arrancar; manifest/OG/precache compatibles.

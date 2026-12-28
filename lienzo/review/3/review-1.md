# Revisión 1 — iteración 3 (Lienzo v3)

- **Fecha:** 2026-12-28
- **Checklist:** `PARITY.md` v3 (17 must-haves, 5 should-haves, 4 out-of-scope), aprobada
  por el operador en el chat.
- **Build revisado:** árbol `lienzo/` sin repositorio git; `web/index.html` SHA-256
  `924f77aa9e64417fcbc964ed9b7ea55e3bece7db0817118ba680136ec944b84c`, `web/lienzo.html`
  SHA-256 `074278df0133bc3c3ebb55b69623dd56f6d3f4d4b400bdd011b0af40675728b7`,
  `web/sw.js` `e7e15a5a9197ddcd669a55a8edca1e77aa05fbee196ff7c3b89cdc402182ddef`,
  `web/manifest.webmanifest` `746d6c2503f2ae4b9ef543673119fabd64d9d01ba7cfbe8295ce9468b11c7a79`.
- **Revisor:** agente de la sesión (primera pasada tras corregir la pre-revisión de ojos
  frescos, que había disputado MOD-01 por faltar las entradas 4-5 del ledger y
  `review-2.md`; ya corregidos). La segunda pasada independiente está en `review-2.md`.
- **Método:** ejecución local con el motor Bun 1.4.4 embebido en AndroidCode (`BUN_BE_BUN=1`):
  `tools/verify.mjs` (16 comprobaciones estáticas) y `bun test test/unit`. No hay Chromium
  compatible con Android ni JDK/Gradle en este teléfono, así que las pruebas de navegador y
  la compilación del APK no se ejecutan aquí.

## Must-haves (17 / 17 pasan)

| id | resultado | evidencia |
|---|---|---|
| LIC-01 | pass | `static-checks.txt`: LICENSE conserva MIT/© 2026 Manohar y añade Lienzo; CREDITS y banner en `web/index.html` y `web/lienzo.html`; `web/LICENSE` y `web/CREDITS.md` existen |
| LIC-02 | pass | `static-checks.txt`: 92 `.LICENSE.txt` de fuentes y Lucide ISC en `assets/` y en `web/` |
| BLD-01 | pass | `static-checks.txt`: 11 obligatorios + 152 woff2 + manifest Lienzo con iconos existentes |
| BLD-02 | pass | `static-checks.txt` + `build.txt`: build desde `src/` a `web/`, 90 módulos, sin restos de la v2; 90 módulos compilados y `lienzo.html` 6.661.728 bytes |
| BND-01 | pass | `static-checks.txt`: CSP `default-src 'none'`, 2 hashes SHA-256 válidos, sin `/src/`, JS parseable |
| BND-02 | pass | `static-checks.txt`: 152 fuentes embebidas, sin `fonts/` externo, JS parseable |
| SITE-01 | pass | `static-checks.txt` (default `https://example.invalid/lienzo/` y `og.png`) + `site-url-check.txt` (override `https://lienzo.example/es/` se refleja en `og:url`/`og:image` y se restaura el default) |
| BRD-01 | pass | `static-checks.txt`: marca Lienzo en título, boot, manifiesto, SW y textos; Paperwall solo en banner + 3 URL de atribución |
| BRD-02 | pass | `static-checks.txt` + `unit-tests.txt`: 9 idiomas con Lienzo, 0 archivos de `src/` con Paperwall; test i18n pasa |
| PRT-01 | pass | `static-checks.txt`: `features.json` 185 funciones en 17 áreas, sin ids duplicados, 185 con id en E2E |
| PRT-02 | pass | `static-checks.txt`: 17 archivos `.test.js` con 222 `test()` (no ejecutados aquí) |
| WEB-01 | pass | `static-checks.txt`: FILES=5 y FONTS=152 existen en `web/` |
| WEB-02 | pass | `static-checks.txt`: servidor local responde 200 en `/`, `/lienzo.html`, `/fonts/inter-400.woff2` (woff2) y `/manifest.webmanifest` (Lienzo) |
| CI-01 | pass | `static-checks.txt`: `ci-lienzo.yml` (Node 22, npm ci, Playwright, unit, build, E2E), Pages compila con `LIENZO_SITE_URL` y sube `lienzo/web`, APK usa `gradle -p lienzo` |
| AND-01 | pass | `static-checks.txt`: `syncWeb` copia `web/` a `assets/www`, MainActivity guarda con `saveBase64`, `ui.js` y bundle contienen el puente |
| MOD-01 | pass | `static-checks.txt`: README, DESIGN, PARITY, RUN-LEDGER, CREDITS y `review/3/` presentes; README describe la iteración 3 |
| UNIT-01 | pass | `unit-tests.txt`: 244 pass, 3 skip, 0 fail; 247 pruebas en 14 archivos |

**Puntuación must-haves de esta revisión: 17 / 17 (100 %).**

## Should-haves (0 / 5 verificados aquí; 5 / 5 not testable)

| id | resultado | motivo / evidencia |
|---|---|---|
| SH-01 | not testable | Las 185 funciones requieren Chromium real; no hay Chromium para Android. Flujo CI y suite de 17 archivos listos (`ci-lienzo.yml`, `test/e2e/`). |
| SH-02 | not testable | PWA instalable/offline tras primera visita requiere navegador con service worker real; no disponible aquí. |
| SH-03 | not testable | Auditoría WCAG/teclado/contraste y `look.test.js` requieren navegador; no ejecutados. |
| SH-04 | not testable | APK: compilación y guardado en Galería/Descargas requieren JDK/Gradle/Android; no ejecutados. |
| SH-05 | not testable | Comparación visual lado a lado Paperwall vs Lienzo requiere navegador/escritorio; no realizada. |

## Regresiones

Ninguna: primera revisión de la checklist v3. Frente a la v2 (recreación a ciegas, 8/20
must-haves), el cambio de enfoque aprobado sustituye la lista; no hay comparación 1:1 de
ids.

## Nota de alcance

Esta revisión acredita los 17 must-haves definidos para el delta de Lienzo (licencia, build,
seguridad estática, publicación, marca, paridad estructural, SW/servidor, CI/Android,
documentación y pruebas unitarias). No acredita la paridad funcional en navegador real: esa
parte son los should-haves SH-01 a SH-05, reportados honestamente como `not testable` y no
contados como `pass`.

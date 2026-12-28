# Revisión 2 — iteración 3 (Lienzo v3), ojos frescos independientes

- **Fecha:** 2026-12-28
- **Identificación:** revisión 2 de ojos frescos independiente de la iteración 3, hecha por un
  subagente con contexto limpio sobre el árbol `lienzo/` (sin repositorio git). No se
  modificó ningún otro archivo que este `review/3/review-2.md`; no se ejecutó build ni se
  tocaron `web/`, `src/`, `tools/`, `test/` ni `RUN-LEDGER.md`.
- **Checklist revisada:** `PARITY.md` v3 (17 must-haves, 5 should-haves, 4 out-of-scope),
  aprobada por el operador en el chat el 2026-12-28.
- **Método:** ejecución local con el motor Bun 1.4.4 embebido en AndroidCode (`BUN_BE_BUN=1`)
  de `tools/verify.mjs` y `bun test test/unit`; además comprobaciones independientes propias
  (hashes SHA-256, recálculo de scripts/CSP, recálculo de la cadena `prev:` del ledger,
  recuento de `features.json`, E2E, SW/`FONTS`, revisión directa de workflows/Android y
  hashes de la skill y de `_staging/`). No hay Chromium compatible con Android, JDK/Gradle
  ni ADB/Termux en este teléfono.

## Hashes clave verificados (SHA-256, calculados de nuevo aquí)

- `web/index.html`: `924f77aa9e64417fcbc964ed9b7ea55e3bece7db0817118ba680136ec944b84c`
- `web/lienzo.html`: `074278df0133bc3c3ebb55b69623dd56f6d3f4d4b400bdd011b0af40675728b7`
- `web/sw.js`: `e7e15a5a9197ddcd669a55a8edca1e77aa05fbee196ff7c3b89cdc402182ddef`
- `web/manifest.webmanifest`: `746d6c2503f2ae4b9ef543673119fabd64d9d01ba7cfbe8295ce9468b11c7a79`
- `web/LICENSE` = `LICENSE`: `ce29a62030ea871e47835ba5426b25acb1976229fb4ad5d2a5343a9bc3a5f8f2` (`cmp` idéntico)
- `web/CREDITS.md` = `CREDITS.md`: `ab0062e4efacdd2d76dabb07fb68649a8a6f6323545ca5b59c8a3eb168866001` (`cmp` idéntico)
- `src/app/main.js`: `f56b692b098d87b321d8b557ead5ac7e5c64c4b0373f3651d76068635e8b0ead`
- `scripts/build.mjs`: `f1cd320a7f1e87f570bfd15c5548038d363781ffb9d57a107f991776c44003d0`
- `features.json`: `56b249649d33775299b2fde5ac103593f27ffd9b3a94bc2552d0e19ba99b8cda`
- Coinciden con `review/3/build.txt`, `review/3/static-checks.txt`, `RUN-LEDGER.md` y
  `review/3/review-1.md`.

## Re-ejecución propia

- **`tools/verify.mjs` antes de escribir este archivo:** **15/16 PASS**. El único fallo fue
  `FAIL MOD-01 — ... falta o vacío: review/3/review-2.md`. El resto de MOD-01 se comprobó a
  mano (docs, evidencias, ledger y referencias a las dos revisiones; ver tabla). Ningún otro
  check falló.
- **`bun test test/unit`:** **244 pass, 3 skip, 0 fail**; 247 pruebas en 14 archivos
  (2.27 s). Los 3 skip son los que requieren `ffmpeg`.
- **`tools/verify.mjs` después de escribir este archivo:** **16/16 PASS**.
- `bun test test/unit` después de escribir: **244 pass, 3 skip, 0 fail** (247/14).

## Must-haves (17 / 17 pasan en esta revisión independiente)

| id | resultado | evidencia concreta comprobada aquí |
|---|---|---|
| LIC-01 | pass | `LICENSE` conserva «MIT License» y «Copyright (c) 2026 Manohar» y añade «Lienzo contributors»; `CREDITS.md` cita el repo `github.com/manoharys/paperwall` y el SHA-256 del tarball `3d0949…083c`; banner `Based on Paperwall (https://github.com/manoharys/paperwall)` y `Copyright (c) 2026 Manohar` presentes en `web/index.html` y `web/lienzo.html` (1 vez cada uno); `web/LICENSE` y `web/CREDITS.md` existen y son idénticos byte a byte a los de la raíz |
| LIC-02 | pass | 92 `.LICENSE.txt` en `assets/fonts` y 92 en `web/fonts` (contados con `find`); `assets/fonts/LICENSES.md`; `assets/licenses/lucide.txt` y `web/licenses/lucide.txt` contienen «ISC License» |
| BLD-01 | pass | `web/` tiene 255 archivos: 2 HTML, `sw.js`, `manifest.webmanifest`, `og.png`, 2 iconos, 152 `.woff2`, 92 licencias de fuentes, `LICENSES.md`, licencia Lucide, `LICENSE` y `CREDITS.md`; manifiesto con `name`/`short_name` = Lienzo e iconos presentes |
| BLD-02 | pass | `web/index.html` contiene 90 bloques `__m[\d+] = (() => {`; `scripts/build.mjs` escribe en `web/`; no existen `web/js`, `web/css` ni `web/icon.svg` (restos de la v2); `review/3/build.txt` registra `web/index.html` 2.331.709 bytes y `web/lienzo.html` 6.661.728 bytes |
| BND-01 | pass | CSP con `default-src 'none'`; 2 scripts inline; recalculé sus SHA-256 en base64 (`h1X0xAMaU0FogmfRMYX949ykffFrtv3Nz1/9JmNgcDU=` y `2RjOSsejw+py0JVruuOfrw46+pcj5Wn7r0cxhF5nMDU=`) y ambos hashes están en la CSP; sin `/src/`; los scripts parsean como JS (verify) |
| BND-02 | pass | `web/lienzo.html` contiene 152 ocurrencias de `"data:font/woff2;base64,` (92 familias), `LIENZO_ASSETS` presente y sin `LIENZO_FONTS` externo a `fonts/`; scripts parseables; 6,24 MB |
| SITE-01 | pass | `og:url=https://example.invalid/lienzo/` y `og:image=https://example.invalid/lienzo/og.png` (derivada); `scripts/build.mjs` lee `process.env.LIENZO_SITE_URL`; `deploy-lienzo-pages.yml` define `LIENZO_SITE_URL`; `review/3/site-url-check.txt` documenta el override `https://lienzo.example/es/` y la restauración del default con el hash `924f77aa…b84c` |
| BRD-01 | pass | Título/boot/manifiesto/SW con marca Lienzo (`CACHE=lienzo-0.8.1`, `FONT_CACHE=lienzo-fonts`); en `web/index.html` «Paperwall» aparece 1 vez (solo el banner) y hay 3 URL de atribución (`repo`+`sitio`), como exige la lista |
| BRD-02 | pass | 9 locales (`ar, de, en, es, fr, hi, ja, kn, pt-BR`) con «Lienzo»; 0 archivos de `src/` contienen «Paperwall» (`grep -rl`); suite unitaria (incluye i18n) pasa 244/3/0 |
| PRT-01 | pass | `features.json`: 17 áreas, 185 funciones, 185 ids únicos; los 185 ids aparecen entre corchetes en `test/e2e` |
| PRT-02 | pass | 17 archivos `.test.js` en `test/e2e` (+ 2 auxiliares `audit.js`, `helpers.js`), 222 declaraciones `test(`; **no ejecutadas aquí** (requieren Chromium) |
| WEB-01 | pass | `web/sw.js`: `FILES` con 5 entradas (todas existen en `web/`) y `FONTS` con 152 fuentes, las 152 existen |
| WEB-02 | pass | `tools/verify.mjs` arrancó `scripts/serve.mjs` en puerto efímero y comprobó 200 en `/`, `/lienzo.html`, `/fonts/inter-400.woff2` (content-type `font/woff2`) y `/manifest.webmanifest` (nombre Lienzo) |
| CI-01 | pass | Revisados los 3 flujos: `ci-lienzo.yml` (Node 22, `npm ci`, `playwright install`, `npm test`, `npm run build`, `npm run test:e2e`, `working-directory: lienzo`); `deploy-lienzo-pages.yml` (`LIENZO_SITE_URL`, build, `path: 'lienzo/web'`); `build-lienzo-apk.yml` (`gradle -p lienzo assembleDebug`, APK y artefacto `lienzo-apk`) |
| AND-01 | pass | `app/build.gradle.kts`: `syncWeb` copia `rootProject.file("web")` a `src/main/assets/www` y `preBuild` depende de `syncWeb`; `MainActivity.kt`: `@JavascriptInterface fun saveBase64` y carga `assets/www/index.html`; `src/app/ui.js` y `web/index.html` contienen `LienzoAndroid` y `saveBase64` (2 ocurrencias cada uno) |
| MOD-01 | pass | Antes de crear este archivo faltaba solo `review/3/review-2.md`; aquí comprobé a mano que existen y no están vacíos README, DESIGN, PARITY, RUN-LEDGER, CREDITS, plan, notas, gap-report, review-1, score, static-checks, unit-tests, build y site-url-check; README describe la iteración 3; `RUN-LEDGER.md` tiene Entry 4 y Entry 5 con «iteración 3»; **cadena `prev:` recalculada**: SHA-256 del contenido previo (con un solo `\n` final antes de la línea en blanco que antecede a cada entrada) coincide con `b1f7a0b9…792b` (Entry 2), `f541a168…9797` (Entry 3), `214d3d9b…9cb2` (Entry 4) y `c7e6d650…e9d9` (Entry 5); `PARITY.md` cita `review/3/review-1.md` y `review/3/review-2.md`. Tras crear este archivo, verify da PASS MOD-01 |
| UNIT-01 | pass | `bun test test/unit` re-ejecutado: 244 pass, 3 skip, 0 fail (247 pruebas, 14 archivos) antes y después de escribir este archivo |

**Puntuación must-haves: 17 / 17 (100 %).**

## Should-haves (honestidad: 0 / 5 verificados aquí; 5 / 5 not testable)

| id | resultado | motivo comprobado |
|---|---|---|
| SH-01 | not testable | Las 185 funciones requieren Chromium real; este teléfono no tiene Chromium Android. La suite E2E (17 `.test.js`, 222 `test()`) y `ci-lienzo.yml` están listos, pero no se ejecutaron. No se declara `pass`. |
| SH-02 | not testable | PWA instalable/offline tras primera visita requiere navegador con service worker real; no disponible aquí. |
| SH-03 | not testable | Auditoría WCAG/teclado/contraste y `look.test.js` requieren navegador; no ejecutados. |
| SH-04 | not testable | Compilar y probar el APK (Galería/Descargas) requiere JDK/Gradle/Android; no disponible en el teléfono. |
| SH-05 | not testable | Comparación visual lado a lado Paperwall vs Lienzo requiere navegador/escritorio; no realizada. |

`PARITY.md`, `gap-report.md`, `iteration-notes.md`, `score.txt` y `review-1.md` reportan
honestamente estos 5 como `not testable` (no `pass`) y dejan explícito que el cierre `done`
requiere aceptación del residual por el operador. El residual declarado (`share.js` con host
de Paperwall en `file:`, extras opcionales, sin paridad funcional verificada localmente) es
coherente con lo observado.

## Integridad de la skill y lecciones en staging

- Carpeta de la skill **no modificada**: `SKILL.md` SHA-256
  `9a04075a36586e5147f7cb1e43a2e75ab7405a7704f3327a6f7053b1484bb3be` (coincide con el
  ledger); referencias con sus hashes originales: `parity-checklist.md`
  `475258fb…4419`, `review.md` `41cd6ea8…0f19`, `fix-recipes.md` `69c7a0f9…5c13d`
  (coinciden con `_staging/README.md` y el ledger).
- Las 6 lecciones nuevas están **solo en `_staging/`** como parches sin aplicar; hashes
  comprobados: `01` `fca158e0…23eb`, `02` `3afb5eeb…fd40`, `03` `1c545519…370d`,
  `04` `ebec1033…8ab3`, `05` `def9d084…f94`, `06` `a1931a2d…c6ce`; todos coinciden con
  `_staging/README.md` y el ledger. El índice `_staging/README.md` tiene SHA-256 actual
  `aeab144a73c4b441d777c946ce76110cd4098b1fd6ff8f7c1cc2972155d190bd` (se actualizó al
  añadir las lecciones 4–6; el hash `5223af…` del ledger corresponde a la versión de Entry 3).

## Regresiones

Ninguna. Es la primera revisión de la checklist v3; la incidencia MOD-01 de la pre-revisión
(faltaban ledger 4–5 y `review-2.md`) quedó corregida y verificada. Frente a la v2
(recreación a ciegas, 8/20) la lista se sustituyó por la v3 aprobada, por lo que no hay
comparación 1:1 de ids.

## Candidatos / observaciones (no bloquean)

- `review/3/static-checks.txt` conserva el texto de una ejecución previa de `verify.mjs`
  (resumen de MOD-01 «Documentación de entrega presente…» y BND-02 «92 fuentes embebidas»)
  anterior al endurecimiento del verificador; su resultado 16/16 y los hashes de artefactos
  siguen siendo válidos, pero convendría regenerarlo cuando el operador cierre la iteración
  (en esta revisión solo se podía escribir `review/3/review-2.md`).
- `RUN-LEDGER.md` (Entry 5) dice que `review-2.md` estaba pendiente y «se registra en
  Entry 6»; Entry 6 aún no existe porque esta revisión no puede editar el ledger. El
  operador/sesión debería añadirla.
- Siguen vigentes los candidatos de `gap-report.md` (URL de Pages si el repo es
  `<owner>.github.io`, host de compartir en `lienzo.html` desde `file:`, CSP de hosts
  opcionales, colisión documental de ids `BRD-01/02`, memoria del puente `saveBase64`).

## Veredicto

**17/17 must-haves pasan; 0/5 should verificables aquí (5/5 not testable); residual
pendiente de aceptación del operador.**

# Revisión 2 — iteración 4 (Lienzo v4, 0.9.0 «Studio indigo»), ojos frescos independientes

- **Fecha:** 2026-12-28
- **Identificación:** revisión 2 de ojos frescos independiente de la iteración 4, hecha
  por un subagente con contexto limpio sobre el árbol `lienzo/` (sin repositorio git). No
  se modificó ningún archivo del proyecto salvo este `review/4/review-2.md`; no se ejecutó
  build ni se tocaron `web/`, `src/`, `tools/`, `test/`, `app/`, `RUN-LEDGER.md` ni otros
  documentos. Los scripts temporales de comprobación vivieron solo en
  `/data/data/com.androidcode.app/cache/tmp/opencode/` y se borraron al terminar.
- **Checklist revisada:** `PARITY.md` v4 (sección «Iteración 4»; 19 must-haves, 5
  should-haves, 4 out-of-scope), extensión de la v3 aprobada por el operador en el chat el
  2026-12-28. Los must-haves son 18 checks de `tools/verify.mjs` + `UNIT-01`.
- **Método:** ejecución local con el motor Bun 1.4.4 embebido en AndroidCode (`BUN_BE_BUN=1`)
  de `tools/verify.mjs` y `bun test test/unit/*.test.js`; además comprobaciones
  independientes propias (recálculo de SHA-256 de artefactos y árboles de `review/4/build.txt`,
  cadena `prev:` de `RUN-LEDGER.md`, dimensiones/tipo/canal alfa de los PNG, recuento y
  comparación de claves i18n entre los 9 locales y contra Paperwall 0.8.1, CSP con hashes
  recalculados, recuentos de marca/URL, colores v3, revisión por inspección de las
  restricciones E2E conocidas y de los flujos/Android). En este teléfono no hay Chromium,
  JDK/Gradle, ADB, Node, Python ni git del sistema (`command -v` devuelve ausente para todos).

## Hashes clave verificados (SHA-256, calculados de nuevo aquí)

- `web/index.html`: `c7ac1ba56343c5272c1126d89adf8970c84b252e67c57c6fcde25f0da19d942d`
- `web/lienzo.html`: `9f9afe0c9ed6fdb7d467c53e1db032c829f551846a2664a831eaa7a936a3d56f`
- `web/sw.js`: `ddbf2a567ba9dd20749d26cc01972225f2401e44d4bf575e8d93aaa6620cc4a9`
- `web/manifest.webmanifest`: `b817c624a4c7b7d57ef83e23ee6b417eb2ebceef636174151e86631e569d21ac`
- `web/og.png`: `7dd45b0a2745eb9a74832f52ec6b5119753a5be29416eccb7424238491d334ea`
- `web/icons/icon-192.png`: `df42a9ff1393bb1bf6934841a925b8a829d2b68a068e1dd219e4eaf6de3f19c1`
- `web/icons/icon-512.png`: `4763c62a83879d89004f11ec1af3c1ce7d71804bafe7c6fb21f6f1502692a2c5`
- `assets/icons/icon.svg`: `ed82e89a82e3e7b567ae3697e86756e738fb7c00d20a32c3df0e210cf468bc65`
- `web/LICENSE` = `LICENSE`: `ce29a62030ea871e47835ba5426b25acb1976229fb4ad5d2a5343a9bc3a5f8f2` (`cmp` idéntico)
- `web/CREDITS.md` = `CREDITS.md`: `ab0062e4efacdd2d76dabb07fb68649a8a6f6323545ca5b59c8a3eb168866001` (`cmp` idéntico)
- `src/app/main.js`: `be0974cc3ac904e321136cf86b02137bdeb00b1ae7b4c9b5152dbf3bf37259a4`
- `scripts/build.mjs`: `6db95a665fef4ba9eb8016b49a0c9e6c72ef07ff0b3e5267432b45df3690ae0e`
- `features.json`: `56b249649d33775299b2fde5ac103593f27ffd9b3a94bc2552d0e19ba99b8cda`
- `README.md` (`dad6d9b4…4ec9`), `DESIGN.md` (`2fd45469…1024`) y `PARITY.md`
  (`fd38b451…2a27`) coinciden con los hashes que cita `RUN-LEDGER.md` Entry 10.
- **`review/4/build.txt`:** los 8 hashes de archivo y los 6 hashes de árbol
  (`web/` 255, `src/` 95, `scripts/` 8, `test/` 40, `assets/` 250, `app/` 9) recalculados
  coinciden exactamente: 14/14. Los iconos de `web/icons/` y `web/og.png` son byte a byte
  iguales a los de `assets/icons/`, y los tamaños/bytes de `web/index.html` (2.370.563 B),
  `web/lienzo.html` (6.700.582 B), `sw.js` (6.685 B), manifest (540 B), iconos y `og.png`
  coinciden con `build.txt`.

## Re-ejecución propia

- **`tools/verify.mjs` antes de escribir este archivo:** **17/18 PASS**. Fallo:
  `FAIL MOD-01 — ... falta o vacío: review/4/review-2.md`. Los otros 17 checks pasan,
  incluidos BLD-02 (92 módulos), BND-01/BND-02, BRD-01 (1 «Paperwall» + 2 URL), V4-01,
  V4-02, WEB-01/WEB-02, CI-01, AND-01 y UNIT-01 no aplica a este script. Importante:
  MOD-01 usa `must()` y corta en la primera aserción fallida, así que la ausencia de
  `review-2.md` ocultaba un fallo posterior de ese mismo check (ver más abajo).
- **`bun test test/unit/*.test.js`:** **254 pass, 3 skip, 0 fail**; 257 pruebas en 16
  archivos (≈2,9 s). Los 3 skip son las pruebas `[MOT-06]` de `containers.test.js` que
  requieren `ffmpeg`. `appearance.test.js` (4 pruebas) y `commands.test.js` (6) pasan, así
  como `i18n.test.js`.
- **`tools/verify.mjs` después de escribir este archivo:** **17/18 PASS**, no 18/18.
  Al existir ya `review/4/review-2.md`, MOD-01 supera la comprobación de archivos y
  falla en la siguiente aserción: `FAIL MOD-01 — ... README no describe la iteración 3`
  (`tools/verify.mjs:303` exige `/iteración 3/i` en `README.md`). `README.md` menciona
  «iteración 4» y «v3», pero no la cadena literal «iteración 3». Es un fallo documental
  previo, enmascarado por la falta inicial de `review-2.md`; esta revisión no puede
  corregirlo porque solo puede escribir `review/4/review-2.md`. Los otros 17 checks
  siguen pasando (ver sección final con la salida).

## Must-haves (18 / 19 pasan; MOD-01 falla)

| id | resultado | evidencia concreta comprobada aquí |
|---|---|---|
| LIC-01 | pass | verify PASS LIC-01; `LICENSE` con aviso MIT original «Copyright (c) 2026 Manohar» y mención «Lienzo contributors»; `CREDITS.md` con repo y SHA-256 del tarball `3d0949…083c`; banner `Based on Paperwall (https://github.com/manoharys/paperwall)` + `Copyright (c) 2026 Manohar` presente 1 vez en `web/index.html` y 1 en `web/lienzo.html`; `web/LICENSE` y `web/CREDITS.md` idénticos byte a byte a los de la raíz |
| LIC-02 | pass | verify PASS LIC-02; 92 `.LICENSE.txt` en `assets/fonts` y 92 en `web/fonts` contados con `find`; `assets/fonts/LICENSES.md` existe; `assets/licenses/lucide.txt` y `web/licenses/lucide.txt` contienen «ISC License» |
| BLD-01 | pass | verify PASS BLD-01; `web/` tiene 255 archivos con los 11 obligatorios no vacíos, 2 HTML (`index.html`, `lienzo.html`), `sw.js`, manifest Lienzo con iconos existentes, `og.png`, 2 iconos, 152 `.woff2`, 92 licencias, `LICENSES.md`, Lucide, `LICENSE` y `CREDITS.md` |
| BLD-02 | pass | verify PASS BLD-02; 92 bloques `__m[\d+] = (() => {` en `web/index.html`; `scripts/build.mjs` escribe en `web/`; no existen `web/js`, `web/css` ni `web/icon.svg`; `review/4/build.txt` (`rc=0`, «Bundled 92 modules», 6.544 KB) y sus hashes de `web/` coinciden |
| BND-01 | pass | verify PASS BND-01: CSP con `default-src 'none'`, 2 scripts inline; recalculé los SHA-256 base64 de ambos (`sha256-fUkbCyYpbnVp0m2ir0Zgf0yKNj2OUAoTx60cOgCovyU=` y `sha256-f5B2XP/0IGoOUspmGTI0s1GOpe2oOTnume6TpWl6BHM=`) y ambos están en la CSP; sin `/src/`; ambos scripts parsean como JS |
| BND-02 | pass | verify PASS BND-02: `web/lienzo.html` con 152 ocurrencias de `"data:font/woff2;base64,` (92 familias), `LIENZO_ASSETS` presente, sin `LIENZO_FONTS = "fonts/"`, 6.700.582 B y scripts parseables |
| SITE-01 | pass | verify PASS SITE-01: `og:url=https://example.invalid/lienzo/`, `og:image=https://example.invalid/lienzo/og.png` (derivada); `scripts/build.mjs` lee `process.env.LIENZO_SITE_URL` y añade la barra final; `deploy-lienzo-pages.yml` define `LIENZO_SITE_URL` con `working-directory: lienzo`. No re-ejecuté el override en v4 para no reescribir `web/` (anotado en límites) |
| BRD-01 | pass | verify PASS BRD-01: título/boot/manifiesto/SW/textos con marca Lienzo; `CACHE = 'lienzo-0.9.0'` y `FONT_CACHE = 'lienzo-fonts'`; en `web/index.html` «Paperwall» aparece exactamente 1 vez y hay 2 URL de atribución (ambas `github.com/manoharys/paperwall`: banner y pie) |
| BRD-02 | pass | verify PASS BRD-02: 9 locales (`ar, de, en, es, fr, hi, ja, kn, pt-BR`) con «Lienzo»; 0 archivos de `src/` contienen «Paperwall»; `i18n.test.js` verde en la suite |
| PRT-01 | pass | verify PASS PRT-01 y comprobación propia: `features.json` tiene 17 áreas, 185 funciones, 185 ids únicos y los 185 ids aparecen entre corchetes en `test/e2e` |
| PRT-02 | pass | verify PASS PRT-02 y recuento propio: 17 archivos `test/e2e/*.test.js` (+ 2 auxiliares), 222 declaraciones `test(`; **no ejecutadas aquí** (requieren Chromium) |
| WEB-01 | pass | verify PASS WEB-01: `web/sw.js` con `FILES` de 5 entradas (todas existen en `web/`) y `FONTS` de 152 fuentes (las 152 existen); `CACHE` actualizado a `lienzo-0.9.0` |
| WEB-02 | pass | verify PASS WEB-02: `scripts/serve.mjs` arrancó en puerto efímero (35253) y devolvió 200 en `/`, `/lienzo.html`, `/fonts/inter-400.woff2` (`font/woff2`) y `/manifest.webmanifest` (nombre Lienzo) |
| CI-01 | pass | verify PASS CI-01: revisados los 3 flujos; `ci-lienzo.yml` (Node 22, `npm ci`, `playwright install`, `npm test`, `npm run build`, `npm run test:e2e`, `working-directory: lienzo`), `deploy-lienzo-pages.yml` (`LIENZO_SITE_URL`, build, `path: 'lienzo/web'`) y `build-lienzo-apk.yml` (`gradle -p lienzo assembleDebug`, APK y artefacto `lienzo-apk`) |
| AND-01 | pass | verify PASS AND-01: `syncWeb` copia `rootProject.file("web")` a `src/main/assets/www` y `preBuild` depende de `syncWeb`; `MainActivity.kt` expone `@JavascriptInterface fun saveBase64` y carga `assets/www/index.html`; `src/app/ui.js` y `web/index.html` contienen el puente `LienzoAndroid`/`saveBase64` |
| MOD-01 | **fail** | `tools/verify.mjs` devuelve `FAIL MOD-01 — README no describe la iteración 3`. Comprobé una a una las condiciones: los 22 archivos obligatorios existen y no están vacíos (incluido ya `review/4/review-2.md`); `RUN-LEDGER.md` tiene Entry 4/5, Entry 9/10 y describe «iteración 3» e «iteración 4»; `PARITY.md` cita las dos revisiones de v3 y de v4; `DESIGN.md` dice «Studio indigo». La única condición que falla es `tools/verify.mjs:303`: `/iteración 3/i.test(README.md)` es falso porque `README.md` habla de «iteración 4» y «v3», no de «iteración 3». Al crear este archivo solo se desbloqueó esa primera aserción; el must no puede declararse pass. (Ver disputas 2 y 3) |
| V4-01 | pass | verify PASS V4-01 y comprobación propia: `icon.svg` con `viewBox="0 0 512 512"`, `#1b1a4b/#2dd4bf/#fb7185` y sin naranja v3; `icon-192.png` 192×192, `icon-512.png` 512×512 y `og.png` 1200×630 (decodificados: IHDR 8 bits; 192/512 tipo 6 RGBA con esquina `[0,0,0,0]` transparente y centro opaco; OG tipo 2 RGB sin alfa); copias `web/` idénticas por SHA-256; `styles.css` con `--paper: #f4f6fc`, `--accent: #4f46e5`, `--panel: #ffffff`, sin `#f25c2a` ni `#f7f4ef`; index con `theme-color #4338ca`, `boot-mark`, `boot-l` y favicon v4; manifest `background_color #f4f6fc`/`theme_color #4338ca`; Android con `#2DD4BF/#FB7185/#818CF8`, `colors.xml` `#1B1A4B` y `themes.xml` `#818CF8` |
| V4-02 | pass | verify PASS V4-02 y comprobación propia: 6 acentos (`indigo/teal/rose/amber/violet/forest`) con persistencia `localStorage lienzo-accent` + setting `accent`, contraste AA en claro/oscuro probado por `appearance.test.js` (4 pruebas); paleta `Ctrl/Cmd+K` con `filterCommands`/`openCommandPalette` y `commands.test.js` (6 pruebas); «Inspírame» (`inspire`/`palette.inspire`, `readyTemplate`+`newDesign`); 9 locales con las **33** claves nuevas v4 (todas con los mismos placeholders; el «35» de los docs es inexacto, ver disputa); 2 archivos de prueba nuevos; `share.js` con `https://kevsam19.github.io/lienzo/`; `package.json` `0.9.0` |
| UNIT-01 | pass | `bun test test/unit/*.test.js` re-ejecutado: 254 pass, 3 skip, 0 fail (257 pruebas, 16 archivos), antes y después de escribir este archivo; los 3 skip son `[MOT-06]` de `containers.test.js` por falta de `ffmpeg`; los 2 archivos nuevos tienen 4 y 6 pruebas |

**Puntuación must-haves: 18 / 19 (94,7 %).** Los 17 checks de `tools/verify.mjs` distintos
de MOD-01 y UNIT-01 pasan; **MOD-01 falla** por `README.md` (ver disputa 3). No se declara
19/19 ni se maquilla el fallo: la corrección de `README.md` corresponde a la sesión
principal, ya que esta revisión tiene prohibido modificar archivos distintos de
`review/4/review-2.md`.

## Should-haves (honestidad: 0 / 5 verificados aquí; 5 / 5 pendientes de CI/escritorio)

| id | resultado | motivo comprobado |
|---|---|---|
| SH-01 | pendiente de CI | Las 185 funciones y 222 tests E2E heredados requieren Chromium real; este teléfono no tiene Chromium/Playwright. No se declara `pass`. |
| SH-02 | pendiente de CI | PWA v4 instalable/offline con manifest e iconos nuevos requiere navegador con service worker real; no ejecutada aquí. |
| SH-03 | pendiente de CI | `access.test.js`, `look.test.js` y auditoría WCAG requieren navegador; compatibilidad revisada solo por inspección (abajo). |
| SH-04 | pendiente de CI | Recompilar el APK v4 con icono/tema nuevos y probar el guardado en Galería/Descargas requiere JDK/Gradle/Android; no hay JDK/Gradle/ADB aquí. |
| SH-05 | pendiente | Comparación visual lado a lado para confirmar que la identidad v4 ya no parece Paperwall requiere revisión manual/escritorio. |

`PARITY.md`, `gap-report.md`, `iteration-notes.md`, `score.txt` y `review-1.md` reportan
correctamente 0/5 verificados y 5/5 pendientes; no se cuentan como `pass`.

## Compatibilidad E2E revisada por inspección (no ejecutada)

- **`look.test.js`:** `--font` empieza por `"IBM Plex Sans", system-ui…`; `fonts.js`
  carga IBM Plex Sans 400/700 y `web/fonts/ibm-plex-sans-{400,700}.woff2` existen; 0
  declaraciones `text-transform: uppercase` en `styles.css` (la única `textTransform` de
  `src/` es la de texto con `caps` dentro del canvas de un diseño, no la interfaz);
  `.preset-shape` solo tiene borde y no usa `background-image`; los rótulos nuevos están en
  caja de frase.
- **`access.test.js`:** los botones nuevos tienen nombre accesible (texto o
  `aria-label`/`title`), los 6 botones de acento llevan `aria-label` y `aria-pressed`, el
  selector de idioma tiene `aria-label`, los diálogos usan `dialog()` con
  `role="dialog"`, `aria-modal="true"` y `aria-label`, y `:focus-visible` global da anillo
  visible; no se añadieron `id` reales duplicados; los pares de contraste nuevos calculados
  a mano superan AA (`muted/paper` 5,83; `muted/panel` 6,30; `muted/panel2` 5,61;
  oscuro 9,26/8,33; `accent-2/paper` 7,31; `accent-2/panel` 7,90; blanco sobre
  `#4338ca` 7,90) y `appearance.test.js` comprueba los 6 acentos en claro y oscuro.
  Los `data-testid` originales de la portada siguen todos presentes; los nuevos son
  `palette-open`, `hero-create` e `inspire`.
- **`languages.test.js`:** el primer `.block h2` de la portada sigue siendo
  `home.create` (la sección del hero no usa `.block`); las claves nuevas están en los 9
  locales con los mismos placeholders y `i18n.test.js` verde; no hay claves crudas
  visibles.
- **`designs.test.js`:** `#boot` con `role="status"` sigue en los primeros bytes de
  `index.html` y se elimina al arrancar; manifest con `display: standalone` e iconos
  192/512; `og:url` absoluta y `og:image` = `og:url + og.png`; SW con `FILES`/`FONTS`
  existentes y caché `lienzo-0.9.0`. Nota: la prueba de fuente lenta bloquea ahora
  `/fonts/inter-*` aunque la interfaz use IBM Plex Sans; sigue siendo válida porque solo
  comprueba que la portada abre a tiempo y el arranque limita la espera de fuentes a 1,5 s.

## Disputas, inexactitudes y must fallido

1. **«35 claves nuevas» i18n es en realidad 33.** El locale inglés actual tiene **1026**
   claves frente a **993** de Paperwall 0.8.1: se añadieron exactamente **33** claves v4
   (5 de `home.*`, `appearance.accent`, 6 `accent.*` y 21 `palette.*`), sin eliminar
   ninguna; hay 18 claves existentes con texto modificado. Las 33 existen en los 9 locales
   con los mismos marcadores (0 discrepancias), pero la cifra «35» aparece en
   `DESIGN.md:162`, `README.md:25`, `review/4/iteration-notes.md:48`,
   `review/4/iteration-plan-4.md:15`, `review/4/review-1.md:61` y `RUN-LEDGER.md` Entry 9.
   El must V4-02 («9 idiomas con claves v4») sí pasa; es una inexactitud documental.
2. **Evidencias citadas que no existen:** no hay `review/4/static-checks.txt` (citado
   como evidencia en las 19 filas de `PARITY.md` 125–143, en todas las filas de
   `review/4/review-1.md`, en `review/4/gap-report.md:8`, en
   `review/4/iteration-notes.md:64` y en `RUN-LEDGER.md` Entry 10) ni
   `review/4/handover.sha256` (citado en `RUN-LEDGER.md` Entry 10, línea 127, que dice
   incluir `static-checks.txt` y los árboles). `tools/verify.mjs` no autoexige
   `static-checks.txt`; MOD-01 no falla por estos archivos ausentes sino por `README.md`
   (ver disputa 3), pero la lección «una ruta de evidencia es un archivo que existe» queda
   incumplida hasta que la sesión principal genere esos archivos o corrija las referencias.
   Además, `review/4/gap-report.md` aún dice que la revisión de ojos frescos está
   «pendiente de registrar», y `review/4/score.txt`/Entry 10 daban 18/18 y citaban
   `review-2.md` antes de que el archivo existiera (eran anticipados; ahora `review-2.md`
   existe, pero faltan los otros dos archivos y el 18/18 tampoco se sostiene porque verify
   falla MOD-01).
3. **Must MOD-01 falla: `README.md` no contiene «iteración 3».** Re-ejecutado
   `tools/verify.mjs` después de crear este archivo, el resultado es **17/18 PASS**
   (código de salida 1) con `FAIL MOD-01 — Documentación de entrega coherente: docs,
   evidencias review/3 y review/4 y RUN-LEDGER con iteraciones 3 y 4` y detalle
   `README no describe la iteración 3`. La causa exacta es la aserción
   `/iteración 3/i.test(readme)` de `tools/verify.mjs:303`: `README.md` dice «Estado
   (iteración 4, 2026-12-28)», «v3», «desde v3» y «review/3 = v3», pero nunca «iteración
   3». Antes de crear `review-2.md`, la aserción previa (`falta o vacío:
   review/4/review-2.md`) cortaba MOD-01 y ocultaba este fallo; por eso el «18/18» de
   `review/4/score.txt`, `review/4/review-1.md` y `RUN-LEDGER.md` Entry 10 no se
   corresponde con la salida real de esta revisión. Para pasar MOD-01 haría falta añadir
   «iteración 3» a `README.md` (o relajar la regex); esta revisión no lo hace porque no
   puede modificar `README.md`, y registra el must como fallido.
4. **Precisión menor de atribución:** `DESIGN.md` §1 dice que se mantienen «las URL de
   atribución al repositorio y al sitio originales», pero en `web/index.html` las 2 URL
   son al repositorio (`github.com/manoharys/paperwall`; 0 a
   `manoharys.github.io/paperwall`), lo que coincide con lo que exige BRD-01.

## RUN-LEDGER: cadena `prev:` verificada

Recalculé el SHA-256 del archivo hasta el final de la entrada anterior con un solo `\n`
final para cada salto; **coinciden todos** (entradas 4–10, y también 2–3):

- Entry 4: `214d3d9b2019ef4fd9cfdd1644f6e0eaadcd3281294c66fa79ad1add32b59cb2`
- Entry 5: `c7e6d650b12d2a6eb40434898d7aa15ca3c581e94d705b4343ba5210820de9d9`
- Entry 6: `f285ec61f83c21c77feb345802c93e92fc550d8529727e55ce241b5db7029d58`
- Entry 7: `c45db8ad56f8bc56188df8ddae696dd0c9d7bfdc09887c3bcc181892a29c7304`
- Entry 8: `dd7ea1bc0253399c357fd44485a8ca341d4436da98a1a181374a5998f0f73d0d`
- Entry 9: `4008d87421461d790fe5ebbb2dde447026b5f8e41ff6b632ec6d822cd3d2f78b`
- Entry 10: `49d53d235cfb53c86194351232f79ee6b3c34156cf953fa3e9a778ccf5032c87`

Los hashes de artefactos de Entry 9 (`web/index.html`, `web/lienzo.html`, `sw.js`,
`manifest`, `og.png`, iconos) y los de docs de Entry 10 (`PARITY`, `DESIGN`, `README`)
también coinciden con los archivos actuales.

## Regresiones

Ninguna en los checks estáticos distintos de MOD-01 ni en la suite unitaria. La falta de
`review-2.md` queda resuelta al crear este archivo, pero al superar esa primera aserción
MOD-01 revela un fallo previo en `README.md` que estaba enmascarado; no es una regresión
de comportamiento, sino documentación pendiente de corregir. Las disputas documentales
anteriores tampoco son regresiones de comportamiento.

## Candidatos / observaciones (no bloquean)

- El APK ya publicado sigue incrustando el `web/` de v3 hasta que se recompile en CI con
  el icono/tema v4; v4 aún no está publicada en Pages/GitHub (hace falta reautorizar
  GitHub y ejecutar los 3 flujos).
- Corregir `README.md` para que mencione «iteración 3» (y idealmente «iteración 4» de
  forma explícita además de la actual) y vuelva a verde MOD-01; después re-ejecutar
  `tools/verify.mjs` y actualizar `score.txt`/Entry 10 con el resultado real.
- `review/4/static-checks.txt` y `review/4/handover.sha256` deben generarse antes de
  cerrar (o corregirse las citas) y `gap-report.md` debería registrar esta revisión 2.
- El override de `LIENZO_SITE_URL` no se re-ejecutó en v4 porque el build reescribe
  `web/` y esta revisión no podía tocar el proyecto; se verificó por lectura y por
  `verify.mjs`, y `review/3/site-url-check.txt` cubre el comportamiento en v3.
- El popover de acento y el diálogo de paleta de comandos son nuevos; su contraste,
  nombres accesibles y foco se confirmarán en Chromium real en CI (SH-03).
- Los iconos PNG usan el rasterizador SDF propio; se verificaron dimensiones, tipo de
  color y transparencia, pero conviene mirarlos a ojo en escritorio/CI.

## Límites de esta revisión

No hay Chromium/Playwright, JDK/Gradle ni ADB en el teléfono: SH-01–SH-05 quedan
pendientes de CI/escritorio y no se cuentan como pass. El APK publicado aún es v3. No se
ejecutó build ni se modificó `web/`/`src/`/`tools/`/`test/` ni el resto de docs (incluido
`README.md`, que es donde falla MOD-01).

## Veredicto

**18/19 must-haves pasan (94,7 %); MOD-01 falla; 0/5 should-haves verificables aquí (5/5
pendientes de CI/escritorio).** `tools/verify.mjs` da **17/18 PASS** (falla MOD-01 porque
`README.md` no contiene «iteración 3»), y UNIT-01 pasa (254 pass, 3 skip, 0 fail).
Se registran tres disputas documentales (33 vs 35 claves nuevas i18n;
`review/4/static-checks.txt` y `review/4/handover.sha256` citados pero ausentes; README sin
«iteración 3» que hace fallar MOD-01) y una precisión menor de atribución para que la
sesión principal las corrija. Este veredicto no es 19/19: el must fallido se reporta sin
maquillarlo.

## Comprobación posterior a escribir este archivo

Comando ejecutado con el motor Bun embebido de AndroidCode
(`BUN_BE_BUN=1 ... tools/verify.mjs`) sobre el árbol final, ya con `review/4/review-2.md`
escrito y actualizado:

- Salida: `# resultado: 17/18 comprobaciones OK` (código de salida 1).
- **PASS:** LIC-01, LIC-02, BLD-01, BLD-02, BND-01, BND-02, SITE-01, BRD-01, BRD-02,
  PRT-01, PRT-02, V4-01, V4-02, WEB-01, WEB-02, CI-01, AND-01.
- **FAIL:** MOD-01 — `README no describe la iteración 3`.
- Los SHA-256 de artefactos clave impresos por el verificador coinciden con los listados
  arriba (`web/index.html`, `web/lienzo.html`, `web/sw.js`, `web/manifest.webmanifest`,
  `web/LICENSE`, `src/app/main.js`, `scripts/build.mjs`, `features.json`, `LICENSE`,
  `CREDITS.md`).
- `bun test test/unit/*.test.js` re-ejecutado tras la actualización: **254 pass, 3 skip,
  0 fail**; 257 pruebas en 16 archivos (2,45 s).

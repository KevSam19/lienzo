# Lista de paridad — Lienzo v3 (derivado MIT de Paperwall 0.8.1)

Aprobada por el operador en el chat el **2026-12-28**: enfoque **base MIT + paridad total**,
destino `lienzo/web`, marca **Lienzo**. La lista v2 (recreación a ciegas, 8/20) queda
archivada en `review/2/PARITY-v2.md`; esta v3 la sustituye para la iteración 3.

- **Objetivo examinado:** Paperwall 0.8.1 (rama `main`), archivo
  `paperwall-main.tar.gz`, SHA-256 `3d094911afdcaac9bab695012339d3dcf827ad5831af19ae9f0a5019498f083c`,
  sitio https://manoharys.github.io/paperwall/ (mismo `index.html` de 2.331.452 bytes).
- **Autoridad:** licencia MIT de Paperwall (© 2026 Manohar) y CC0 de plantillas/iconos
  propios/pegatinas; fuentes OFL/Apache y Lucide ISC/MIT. El operador pidió recrearlo y
  aprobó usar la base MIT con atribución.
- **Modo:** examen estático del código y los datos públicos; sin backend del original.
- **Build:** `lienzo/` (sin repositorio git en el teléfono); `$W` =
  `/data/user/0/com.androidcode.app/cache/tmp/pw-work` (fuera del workspace).
- **Hecho (done):** todos los `must` pasan en dos revisiones consecutivas (hecho en
  `review/3/review-1.md` y `review/3/review-2.md`) y el operador acepta el residual.
  Los `should` no bloquean; los `not testable` no se cuentan como `pass`.

## Must-haves (delta de Lienzo y paridad estructural)

Cada uno se verifica con `node tools/verify.mjs` (o su equivalente Bun) salvo los indicados.

| id | área | comportamiento | verificación | evidencia | resultado |
|---|---|---|---|---|---|
| LIC-01 | licencia | Se conserva el aviso MIT original y la atribución a Paperwall en LICENSE, CREDITS y en el HTML compilado | `tools/verify.mjs` LIC-01 | `review/3/static-checks.txt` | pass |
| LIC-02 | licencia | Las 92 licencias de fuentes y la de Lucide están en el repo y en `web/` | verify LIC-02 | `review/3/static-checks.txt` | pass |
| BLD-01 | build | `web/` contiene hosted, un-archivo, sw, manifest, iconos, 152 woff2, licencias y manifiesto Lienzo | verify BLD-01 | `review/3/static-checks.txt` | pass |
| BLD-02 | build | `scripts/build.mjs` compila 90 módulos desde `src/` a `web/` sin restos de la v2 | verify BLD-02 + build | `review/3/static-checks.txt`, `review/3/build.txt` | pass |
| BND-01 | seguridad | `web/index.html` lleva CSP `default-src 'none'` con hashes SHA-256 que casan con sus 2 scripts, sin `/src/` y con JS parseable | verify BND-01 | `review/3/static-checks.txt` | pass |
| BND-02 | offline | `web/lienzo.html` es autocontenido: 152 fuentes embebidas, sin `fonts/`, JS parseable | verify BND-02 | `review/3/static-checks.txt` | pass |
| SITE-01 | publicación | `og:url` y `og:image` son absolutas y derivan de `LIENZO_SITE_URL`; Pages lo define | verify SITE-01 + override | `review/3/static-checks.txt`, `review/3/site-url-check.txt` | pass |
| BRD-01 | marca | Título, boot, manifest, SW y textos dicen Lienzo; Paperwall solo queda en banner y URLs de atribución | verify BRD-01 | `review/3/static-checks.txt` | pass |
| BRD-02 | i18n | Los 9 idiomas tienen Lienzo y `src/` no contiene «Paperwall» | verify BRD-02 + test i18n | `review/3/static-checks.txt`, `review/3/unit-tests.txt` | pass |
| PRT-01 | paridad | `features.json`: 185 funciones en 17 áreas, todas con id en `test/e2e` | verify PRT-01 | `review/3/static-checks.txt` | pass |
| PRT-02 | paridad | Suite E2E conservada: 17 archivos `.test.js` (222 `test()`) | verify PRT-02 | `review/3/static-checks.txt` | pass |
| WEB-01 | offline | El SW precachea FILES existentes y las 152 fuentes listadas | verify WEB-01 | `review/3/static-checks.txt` | pass |
| WEB-02 | servidor | `scripts/serve.mjs` sirve `/`, `/lienzo.html`, fuentes woff2 y manifest (200) | verify WEB-02 | `review/3/static-checks.txt` | pass |
| CI-01 | CI | `ci-lienzo.yml` ejecuta unit + Playwright E2E; Pages compila y sube `lienzo/web`; APK usa `gradle -p lienzo` | verify CI-01 | `review/3/static-checks.txt` | pass |
| AND-01 | Android | `syncWeb` copia `web/` → `assets/www`; MainActivity guarda con `saveBase64`; `ui.js` usa el puente y el bundle lo incluye | verify AND-01 | `review/3/static-checks.txt` | pass |
| MOD-01 | entrega | README, DESIGN, PARITY, RUN-LEDGER, CREDITS y `review/3/` documentan la iteración | verify MOD-01 | `review/3/static-checks.txt` | pass |
| UNIT-01 | calidad | Pruebas unitarias: 244 pasan, 0 fallan, 3 omitidas (247) | `test test/unit` (Bun 1.4.4 / Node) | `review/3/unit-tests.txt` | pass |

**Puntuación must-haves: 17 / 17 (100 %)** en las dos revisiones consecutivas
(`review/3/review-1.md`, `review/3/review-2.md`). **Estado de cierre:** el operador
**aceptó el residual** (los 5 should-haves `not testable` aquí) en el chat el 2026-12-28;
run **done** (ver `RUN-LEDGER.md` Entry 7). **Publicación:** subido a
<https://github.com/KevSam19/lienzo> y <https://kevsam19.github.io/lienzo/> el 2026-12-28;
CI en Chromium real ejecutada (`Lienzo tests`, run 52266171753), además de
`Publicar Lienzo (PWA)` y `Build Lienzo APK` (ver `review/3/github-publish.txt` y Entry 8).

## Should-haves (paridad funcional heredada; requieren navegador/CI)

| id | área | comportamiento | verificación | resultado |
|---|---|---|---|---|
| SH-01 | paridad funcional | Las 185 funciones de `features.json` pasan en Chromium real (185/185) con la suite E2E heredada | `npm run test:e2e` o CI `Lienzo tests` | pass en CI — 222/222 pruebas E2E, 0 fallos, 0 omitidas (run 52266171753); 185 funciones cubiertas según PRT-01 |
| SH-02 | PWA | Instalable y funciona sin conexión tras la primera visita | test E2E `APP-06` en Chromium | pass en CI — `[APP-01] [APP-06] installable, and works offline after the first visit` en verde (run 52266171753) |
| SH-03 | accesibilidad | Auditoría WCAG/teclado/contraste y prueba de aspecto (`look.test.js`) | `test/e2e/access.test.js`, `look.test.js` | pass en CI — 12 pruebas de accesibilidad + prueba de aspecto en verde (run 52266171753) |
| SH-04 | Android | El APK compila en CI y guarda en Galería/Descargas | `Build Lienzo APK` + prueba en teléfono | parcial — APK compila en CI (`run 52265776712`, artifact `lienzo-apk` 10.673.287 B); falta probar el guardado en Galería/Descargas en teléfono |
| SH-05 | comparación visual | Capturas lado a lado Paperwall vs Lienzo (solo cambia la marca) | revisión manual en escritorio/CI | pendiente — no realizada; requiere revisión visual manual |

Resultado should-haves: **3 / 5 pass verificados en CI (SH-01, SH-02, SH-03);
SH-04 parcial; SH-05 pendiente**. No bloquean el hecho según la lista y el residual
original fue aceptado por el operador.

## Out of scope

| id | comportamiento | motivo |
|---|---|---|
| X-01 | Añadir o cambiar funciones respecto a Paperwall 0.8.1 | El encargo es recrear con paridad, no extender |
| X-02 | Publicar en un GitHub Pages real o dominio propio | Fuera del alcance cerrado; realizado después a petición del operador en https://kevsam19.github.io/lienzo/ (ver Entry 8) |
| X-03 | Cambios posteriores de Paperwall | Fuera del artefacto examinado (0.8.1) |
| X-04 | Play Store / iOS / firma de release | Sin herramientas ni cuentas en el teléfono |

## Residual y decisiones de alcance

- **SH-01 a SH-05 no eran ejecutables en este teléfono** (no hay Chromium compatible con
  Android, JDK/Gradle ni ADB/Termux operativo). Tras publicar el repo, GitHub Actions
  ejecutó la suite E2E en Chromium real y pasó 222/222 (SH-01, SH-02 y SH-03 verificados
  en CI) y compiló el APK (SH-04 parcial: falta probar el guardado en un teléfono). SH-05
  (comparación visual lado a lado) sigue pendiente. No se declara 100 % de paridad
  visual verificada localmente.
- `share.js` conserva el host de Paperwall solo como destino de enlaces cuando
  `lienzo.html` se abre desde `file:` (el formato de enlace es compatible); al publicar
  Lienzo por HTTPS se usa el origen propio.
- El pie de inicio enlaza al repositorio original como atribución; el APK conserva la
  marca Lienzo y el puente de guardado nativo.
- `features.json` tiene 185 funciones (el README de Paperwall mostraba una tabla
  desactualizada de 181).

## Registro de versiones

- v1 (2026-12-28): borrador de la recreación a ciegas (20 must, 5 should, 5 out), sin firmar.
  Archivada en `review/1/..` y `review/2/PARITY-v2.md`.
- v2 (2026-12-28): rediseño de interfaz clara de la recreación a ciegas; 8/20 must.
  Archivada en `review/2/PARITY-v2.md`.
- v3 (2026-12-28): **aprobada por el operador en el chat**; 17 must, 5 should, 4 out;
  objetivo = Paperwall 0.8.1 (MIT); build = Lienzo sobre base MIT con atribución.

---

# Iteración 4 — Lienzo v4 (0.9.0) «Studio indigo»

Origen: encargo del operador en el chat el 2026-12-28 tras publicar v3:
**«mejora la app, tooodoo, que no se note que salio de una pagina copiada, mejora y agrega
funciones, diseño, y todoo y el icono de la app que sea diferente»**. Extiende la lista v3
sin retirar ninguno de sus 17 must-haves; levanta el antiguo X-01 (no añadir funciones) para
esta iteración y mantiene la base MIT, la atribución a Paperwall y la paridad funcional
heredada (185 funciones, 9 idiomas, 397 plantillas, 1.956 iconos, 198 pegatinas, 92 familias
de fuentes/152 woff2, 17 archivos E2E con 222 `test()`).

- **Build:** árbol `lienzo/` sin repositorio git; `web/` reconstruido desde `src/` con Bun
  1.4.4 (92 módulos, 255 archivos, `CACHE=lienzo-0.9.0`). `$W` =
  `/data/user/0/com.androidcode.app/cache/tmp/pw-work` (fuera del workspace).
- **Hecho (done):** todos los must pasan en dos revisiones consecutivas (hecho en
  `review/4/review-1.md` y `review/4/review-2.md`) y el operador acepta el residual. Los
  `should` no bloquean; los `not testable` no se cuentan como `pass`.

## Must-haves v4 (19 = 18 checks estáticos + UNIT-01)

Cada uno se verifica con `node tools/verify.mjs` (o su equivalente Bun) y la suite unitaria.

| id | área | comportamiento v4 | verificación | evidencia | resultado |
|---|---|---|---|---|---|
| LIC-01 | licencia | Se conserva el aviso MIT original y la atribución a Paperwall en LICENSE, CREDITS y HTML | verify LIC-01 | `review/4/static-checks.txt` | pass |
| LIC-02 | licencia | Las 92 licencias de fuentes y la de Lucide están en repo y `web/` | verify LIC-02 | `review/4/static-checks.txt` | pass |
| BLD-01 | build | `web/` contiene hosted, un-archivo, sw, manifest, iconos v4, 152 woff2 y licencias | verify BLD-01 | `review/4/static-checks.txt` | pass |
| BLD-02 | build | `scripts/build.mjs` compila **92 módulos** desde `src/` a `web/` sin restos de v2/v3 | verify BLD-02 + build | `review/4/static-checks.txt`, `review/4/build.txt` | pass |
| BND-01 | seguridad | `web/index.html` CSP `default-src 'none'` con 2 hashes SHA-256 válidos, sin `/src/`, JS parseable | verify BND-01 | `review/4/static-checks.txt` | pass |
| BND-02 | offline | `web/lienzo.html` autocontenido: 152 fuentes embebidas, sin `fonts/` externo, JS parseable | verify BND-02 | `review/4/static-checks.txt` | pass |
| SITE-01 | publicación | `og:url` y `og:image` absolutas y derivadas de `LIENZO_SITE_URL` | verify SITE-01 | `review/4/static-checks.txt` | pass |
| BRD-01 | marca | Marca Lienzo en título, boot, manifest, SW y textos; 1 «Paperwall» (banner) y 2 URL de atribución | verify BRD-01 | `review/4/static-checks.txt` | pass |
| BRD-02 | i18n | 9 idiomas con Lienzo y 0 «Paperwall» en `src/` | verify BRD-02 + test i18n | `review/4/static-checks.txt`, `review/4/unit-tests.txt` | pass |
| PRT-01 | paridad | `features.json`: 185 funciones en 17 áreas, todas con id en `test/e2e` | verify PRT-01 | `review/4/static-checks.txt` | pass |
| PRT-02 | paridad | Suite E2E conservada: 17 archivos `.test.js` (222 `test()`) | verify PRT-02 | `review/4/static-checks.txt` | pass |
| WEB-01 | offline | El SW precachea FILES existentes y las 152 fuentes listadas | verify WEB-01 | `review/4/static-checks.txt` | pass |
| WEB-02 | servidor | `scripts/serve.mjs` sirve `/`, `/lienzo.html`, fuentes woff2 y manifest (200) | verify WEB-02 | `review/4/static-checks.txt` | pass |
| CI-01 | CI | `ci-lienzo.yml` ejecuta unit + Playwright E2E; Pages compila y sube `lienzo/web`; APK usa `gradle -p lienzo` | verify CI-01 | `review/4/static-checks.txt` | pass |
| AND-01 | Android | `syncWeb` copia `web/` → `assets/www`; MainActivity guarda con `saveBase64`; `ui.js` usa el puente | verify AND-01 | `review/4/static-checks.txt` | pass |
| MOD-01 | entrega | README, DESIGN, PARITY, RUN-LEDGER, CREDITS y `review/4/` documentan la iteración 4 | verify MOD-01 | `review/4/static-checks.txt` | pass |
| V4-01 | identidad | Icono propio «L + chispa» SVG/PNG RGBA/OG 1200×630, paleta Studio indigo, arranque animado, manifest y Android v4; iconos copiados a `web/` | verify V4-01 | `review/4/static-checks.txt` | pass |
| V4-02 | funciones | 6 acentos persistentes con contraste AA, paleta de comandos `Ctrl/Cmd+K`, «Inspírame», 9 idiomas con claves v4, 2 archivos de prueba nuevos, host `kevsam19.github.io/lienzo` y versión `0.9.0` | verify V4-02 + tests appearance/commands | `review/4/static-checks.txt`, `review/4/unit-tests.txt` | pass |
| UNIT-01 | calidad | Pruebas unitarias: **254 pasan**, 0 fallan, 3 omitidas (257 en 16 archivos) | `test test/unit` (Bun 1.4.4 / Node) | `review/4/unit-tests.txt` | pass |

**Puntuación must-haves v4: 19 / 19 (100 %)** en las dos revisiones consecutivas
(`review/4/review-1.md`, `review/4/review-2.md`).

## Should-haves v4 (requieren CI/escritorio/Android)

| id | área | comportamiento | verificación | resultado |
|---|---|---|---|---|
| SH-01 | paridad funcional | Las 185 funciones y los 222 tests E2E heredados pasan en Chromium real con la interfaz v4 | CI `Lienzo tests` | pass en CI — 222/222 E2E, 0 fallos, 0 omitidas (run 52280624957); unitarias 254 pass / 3 skip / 0 fail (257) |
| SH-02 | PWA | PWA v4 instalable y offline con el nuevo icono/manifest | test E2E `APP-06` en CI | pass en CI — `[APP-01] [APP-06] installable, and works offline after the first visit` en verde (run 52280624957) |
| SH-03 | accesibilidad y aspecto | Auditoría WCAG/teclado/contraste, `access.test.js` y `look.test.js` (IBM Plex Sans, sin mayúsculas forzadas, `.preset-shape` sin fondo) siguen en verde con v4 | CI `Lienzo tests` | pass en CI — access.test.js + look.test.js en verde con la interfaz v4 (run 52280624957) |
| SH-04 | Android | APK v4 compila en CI con el icono/tema nuevos y guarda en Galería/Descargas | `Build Lienzo APK` + prueba en teléfono | parcial — APK v4 compila en CI (run 52280625009, artifact `lienzo-apk` 10.794.845 B); falta probar el guardado en Galería/Descargas en teléfono |
| SH-05 | comparación visual | Captura lado a lado para confirmar que la identidad v4 ya no parece Paperwall | revisión visual manual/CI | pendiente — no realizada; requiere revisión visual manual |

Resultado should-haves v4: **3 / 5 pass verificados en CI (SH-01, SH-02, SH-03);
SH-04 parcial; SH-05 pendiente**.

## Out of scope v4

| id | comportamiento | motivo |
|---|---|---|
| X-01 | Conservar la restricción v3 de no añadir funciones | Levantada para v4 por el encargo explícito del operador; en v4 se añaden acentos, paleta de comandos e «Inspírame» |
| X-02 | Cambiar la base MIT o retirar la atribución a Paperwall | La licencia MIT obliga a conservar aviso y atribución |
| X-03 | Play Store / iOS / firma de release | Sin herramientas ni cuentas en el teléfono |
| X-04 | Rediseñar el modelo de documentos o los formatos de archivo | Se conserva la paridad de los 185 features |

## Cierre v4

El operador pidió una mejora integral y un icono distinto. Los must-haves v4 (19/19) se
verificaron localmente con `tools/verify.mjs` y la suite unitaria; tras reautorizar GitHub,
la v4 se publicó en el commit `dba1caf5755c707486a9ef9e0de3379ffff681cb` (run `Lienzo tests`
52280624957 con 257 unitarias 254/3/0 y E2E 222/222; `Publicar Lienzo (PWA)` 52280625069;
`Build Lienzo APK` 52280625009). El sitio publicado sirve `lienzo-0.9.0` con el icono y el
manifest v4 (detalle en `review/4/github-publish.txt` y Entry 12). SH-01, SH-02 y SH-03
quedan en pass en CI; SH-04 parcial (falta probar el APK en un teléfono) y SH-05 pendiente
(comparación visual manual). El operador puede aceptar el residual o pedir una nueva
iteración.

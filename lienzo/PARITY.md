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
run **done** (ver `RUN-LEDGER.md` Entry 7). No se declara paridad funcional verificada en
navegador real: SH-01–SH-05 siguen `not testable` hasta ejecutar CI/escritorio/Android.

## Should-haves (paridad funcional heredada; requieren navegador/CI)

| id | área | comportamiento | verificación | resultado |
|---|---|---|---|---|
| SH-01 | paridad funcional | Las 185 funciones de `features.json` pasan en Chromium real (185/185) con la suite E2E heredada | `npm run test:e2e` o CI `Lienzo tests` | not testable aquí (sin Chromium en Android; flujo CI listo) |
| SH-02 | PWA | Instalable y funciona sin conexión tras la primera visita | test E2E `APP-06` en Chromium | not testable aquí |
| SH-03 | accesibilidad | Auditoría WCAG/teclado/contraste y prueba de aspecto (`look.test.js`) | `test/e2e/access.test.js`, `look.test.js` | not testable aquí |
| SH-04 | Android | El APK compila en CI y guarda en Galería/Descargas | `Build Lienzo APK` + prueba en teléfono | not testable aquí (sin JDK/Gradle/CI) |
| SH-05 | comparación visual | Capturas lado a lado Paperwall vs Lienzo (solo cambia la marca) | revisión manual en escritorio/CI | not testable aquí |

Resultado should-haves: **0 / 5 verificados aquí; 5 / 5 not testable** (no se cuentan
como pass ni bloquean el hecho según la lista).

## Out of scope

| id | comportamiento | motivo |
|---|---|---|
| X-01 | Añadir o cambiar funciones respecto a Paperwall 0.8.1 | El encargo es recrear con paridad, no extender |
| X-02 | Publicar en un GitHub Pages real o dominio propio | Requiere credenciales/repositorio del operador |
| X-03 | Cambios posteriores de Paperwall | Fuera del artefacto examinado (0.8.1) |
| X-04 | Play Store / iOS / firma de release | Sin herramientas ni cuentas en el teléfono |

## Residual y decisiones de alcance

- **SH-01 a SH-05 no son ejecutables en este teléfono** (no hay Chromium compatible con
  Android, JDK/Gradle ni ADB/Termux operativo). La suite E2E y los flujos CI quedaron
  listos; el operador debe subir el repo a GitHub para obtener la verificación en
  navegador real. No se declara 100 % de paridad funcional verificada localmente.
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

# Plan de iteración 3 — base MIT + paridad total

Origen: decisión del operador en el chat (2026-12-28) tras la revisión 2: **«Base MIT +
paridad total»** y **«En lienzo/web, marca Lienzo»**. Checklist vigente: v3 (17 must, 5
should, 4 out), aprobada por el operador en el chat; sustituye a la v2 (20 must, 8/20).
Presupuesto: una sesión; sin navegador Chromium Android, JDK/Gradle ni ADB/Termux en el
teléfono. Recall: lecciones 01–03 de `_staging/` y referencias de la skill revisadas; no
había ejecuciones previas con una base MIT.

| orden | gaps / ids | severidad | cambio planificado | checks que deben pasar | regresión a re-ejecutar |
|---|---|---|---|---|---|
| 1 | LIC-01, LIC-02, BLD-01, BLD-02 | bloquea uso | Copiar `src/`, `assets/`, `scripts/`, `test/`, `features.json` y config de Paperwall 0.8.1 a `lienzo/`; renombrar build a `web/` y archivo único a `lienzo.html`; conservar `LICENSE` original, `CREDITS.md` y licencias de fuentes/Lucide dentro de `web/` | LIC-01, LIC-02, BLD-01, BLD-02 | todo el bloque estático |
| 2 | BND-01, BND-02, SITE-01, WEB-01, WEB-02 | bloquea uso | Mantener CSP con hashes y archivo único autocontenido; añadir banner de atribución; hacer `og:url`/`og:image` absolutas con `LIENZO_SITE_URL` por defecto y override de Pages; conservar SW y servidor | BND-01, BND-02, SITE-01, WEB-01, WEB-02 | LIC-01, LIC-02, BLD-01 |
| 3 | BRD-01, BRD-02 | resultado incorrecto | Rebranding a Lienzo en título, boot, manifiesto, SW, textos y 9 idiomas; proteger banner, URL de atribución y fixture QR dorado | BRD-01, BRD-02 | BLD-01, BND-01 |
| 4 | PRT-01, PRT-02, UNIT-01 | bloquea uso | Conservar `features.json` (185 funciones/17 áreas), los 17 `.test.js` E2E y la suite unitaria; restaurar el fixture QR original para que casen 244 pruebas | PRT-01, PRT-02, UNIT-01 | LIC-02, BRD-02 |
| 5 | AND-01, CI-01 | bloquea uso en Android/CI | Puente `LienzoAndroid.saveBase64` en `ui.js`; `syncWeb` de `app/build.gradle.kts` copia `web/` a `assets/www`; flujos `ci-lienzo.yml`, `deploy-lienzo-pages.yml` y `build-lienzo-apk.yml` coherentes | AND-01, CI-01 | BLD-01, BND-01 |
| 6 | MOD-01 | cosmético | Documentar licencia, créditos, README, `PARITY.md` v3, `DESIGN.md`, `RUN-LEDGER.md`, evidencias `review/3/` y lecciones en `_staging/` | MOD-01 | todos los estáticos |

**No entran en este lote:** SH-01 a SH-05 (paridad funcional E2E en Chromium real, PWA
offline instalada, auditoría de accesibilidad, compilación/prueba del APK y comparación
visual lado a lado) porque requieren navegador de escritorio/CI o JDK/Gradle; quedan
`not testable` y no bloquean el hecho según la checklist v3. Cualquier función nueva o
cambio de formato queda fuera de alcance (X-01).

**Paradas a vigilar:** no hay material protegido que reutilizar (la licencia MIT cubre la
base); si el operador retira la autorización de la base MIT se revierte al enfoque a
ciegas; si el operador no acepta el residual de los 5 should-haves, el run no se declara
«done» aunque los must estén 17/17.

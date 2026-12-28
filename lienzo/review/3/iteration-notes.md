# Notas de iteración 3 — base MIT + paridad total, marca Lienzo

## Punto de partida y decisión

La iteración 2 era una recreación a ciegas de un editor tipo Canva, con 8/20 must-haves y
12 de comportamiento `not testable` en este teléfono. El operador eligió después
**«Base MIT + paridad total (Recomendado)»** y **«En lienzo/web, marca Lienzo
(Recomendado)»**. La lista v3 sustituye a la v2; la web v2 se archivó en
`_archive/web-v2.tar.gz` y sus docs en `review/2/`.

## Cambios realizados

- **Base autorizada:** se copiaron de Paperwall 0.8.1 `src/`, `assets/`, `scripts/`,
  `test/`, `features.json`, `package.json`, `package-lock.json` a `lienzo/`; se conservaron
  `LICENSE` MIT original, `CREDITS.md`, `assets/fonts/LICENSES.md`, 92 `.LICENSE.txt` y
  `assets/licenses/lucide.txt`.
- **Build y rutas:** `scripts/build.mjs` compila `src/` en `web/` (antes `dist/`), genera
  `web/index.html` (hosted/PWA) y `web/lienzo.html` (archivo único), copia licencias y
  `CREDITS.md`, e incluye banner MIT de atribución en el HTML. `scripts/serve.mjs` y las
  pruebas usan `web/`. `web/` contiene 255 archivos: 2 HTML, `sw.js`,
  `manifest.webmanifest`, `og.png`, 2 iconos, 152 woff2, 92 licencias de fuentes,
  `LICENSES.md`, Lucide, `LICENSE` y `CREDITS.md`.
- **Marca Lienzo:** título, boot, manifiesto, service worker (`lienzo-0.8.1`), textos de
  los 9 idiomas y pruebas dicen Lienzo; se conservaron sin tocar el banner de copyright,
  las 3 URL de atribución y el fixture QR dorado (`hi paperwall`) para no romper la
  prueba QR.
- **URL de vista previa:** `LIENZO_SITE_URL` controla `og:url` y `og:image`; default
  `https://example.invalid/lienzo/`; el flujo de Pages lo calcula desde el repo. Se
  verificó override y restauración del default.
- **Android:** `src/app/ui.js` detecta `globalThis.LienzoAndroid.saveBase64` y guarda por
  el puente nativo cuando existe; `app/build.gradle.kts` copia `web/` a
  `app/src/main/assets/www/` con la tarea `syncWeb` antes de `preBuild`; `MainActivity.kt`
  conserva `saveBase64` y la carga de `assets/www/index.html`.
- **CI:** nuevo `.github/workflows/ci-lienzo.yml` (Node 22, `npm ci`, Playwright con
  Chromium, unit, build, E2E, artefactos); `deploy-lienzo-pages.yml` compila con
  `LIENZO_SITE_URL` y publica `lienzo/web`; `build-lienzo-apk.yml` ejecuta
  `gradle -p lienzo assembleDebug`.
- **Verificador y documentación:** `tools/verify.mjs` con 16 comprobaciones estáticas
  (MOD-01 endurecido para exigir evidencias de `review/3` y entradas 4-5 del ledger);
  `README.md`, `DESIGN.md`, `PARITY.md` v3, `CREDITS.md` y `RUN-LEDGER.md` actualizados.

## Verificación (evidencias en `review/3/`)

- `tools/verify.mjs`: 16/16 PASS (`static-checks.txt`).
- `bun test test/unit`: 244 pass, 3 skip, 0 fail, 247 pruebas en 14 archivos
  (`unit-tests.txt`). Los 3 skip son pruebas de contenedores que requieren `ffmpeg`.
- Build por defecto: 90 módulos, `web/index.html` 2.331.709 bytes, `web/lienzo.html`
  6.661.728 bytes, 152 woff2 embebidos (`build.txt`).
- Override `LIENZO_SITE_URL=https://lienzo.example/es/`: `og:url` y `og:image` cambian; al
  recompilar sin variable vuelve el default y el hash de `web/index.html` coincide con el
  build por defecto (`site-url-check.txt`).
- Revisión 1 y revisión 2 (ojos frescos) en `review-1.md` y `review-2.md`: 17/17 must.

## Correcciones de la pre-revisión de ojos frescos

- MOD-01 estaba disputado: faltaban las entradas 4-5 de `RUN-LEDGER.md` y `review-2.md`
  referenciado en PARITY/DESIGN. Se corrigió antes de la revisión 1.
- README precisado: 247 pruebas (244 pasan, 3 omitidas por `ffmpeg`), 17 `.test.js` + 2
  auxiliares E2E, 92 familias/152 woff2, CSP solo permite hosts declarados.
- `tools/verify.mjs`: BND-02 dice 152 fuentes (92 familias); MOD-01 valida docs,
  evidencias, entradas del ledger y referencias a las dos revisiones.

## Límites de esta iteración

No se ejecutaron las E2E en Chromium real (sin Chromium Android), ni la PWA offline, ni la
auditoría de accesibilidad/visual, ni la compilación/prueba del APK (sin JDK/Gradle/ADB).
Quedan como SH-01–SH-05 `not testable` y no bloquean la puntuación must de la v3. El cierre
del run requiere que el operador acepte el residual (o lo rechace y pida una nueva
iteración con CI/escritorio).

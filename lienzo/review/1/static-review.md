# Revisión estática (iteración 1) — notas por ítem

Sin runtime disponible (no hay navegador, Node, Python, Java, Gradle, ADB ni Termux
RUN_COMMAND en este entorno). Solo se marcan como `pass` los ítems estructurales que un
comando o inspección directa puede probar; todo comportamiento queda `not testable`.

## Evidencia de los `pass`

- **LIC-01**: `grep -rniE "(^|[^a-z])canva([^a-z]|$)" web app` sin coincidencias (la palabra
  "canvas" del código no cuenta). Plantillas en `web/js/model.js` (`LZ.TEMPLATES`, 11), formas y
  fuentes en `web/js/core.js`, iconos SVG propios en `web/js/editor.js` (`app.icon`), logo SVG
  propio en `web/index.html`, icono Android vectorial propio.
- **OFF-01**: `web/index.html` solo enlaza `css/app.css`, `manifest.webmanifest`, `icon.svg` y
  los 7 scripts locales; `grep -rnE "https?://" web --include="*.html" --include="*.js"
  --include="*.css"` → 0; `grep -rnE "fetch\(" web/js` → 0 (el único `fetch` está en `sw.js`,
  same-origin para la caché). Sin XHR/WebSocket/import() remoto.
- **FREE-01**: sin formularios de acceso, pasarela de pago ni texto de suscripción; el modal de
  exportación (`openExportModal` en `editor.js`) no condiciona la descarga; `renderPage` y
  `renderToCanvas` en `core.js` no dibujan marca de agua; no hay contador de exportaciones.
- **PRIV-01**: `model.js` define `LZ.storage` con `indexedDB` (`DB_NAME`) y reserva
  `localStorage` (`LS_PREFIX`, `LS_INDEX`); no hay envío de datos.
- **SAFE-01**: `normalizeProject` en `model.js` limita a 100 páginas y 2000 elementos por
  página, sanea fondo (tipo en lista blanca, ángulo numérico), paleta (`cleanPalette`), colores
  (`normColor`: hex válido o reserva segura), tamaño de página 16–8000, tamaño de letra
  4–1200, recursos (`cleanAssets`: solo `data:image/`, tope 20 MB) y miniaturas
  (`data:image/...;base64,`, tope 2 MB). Corregido tras la revisión de ojos frescos (antes
  `normColor` dejaba pasar valores crudos y un fondo con color inválido podía romper
  `addColorStop`).
- **BLD-01**: `app/build.gradle.kts`: `namespace`/`applicationId` = `com.androidcode.lienzo`;
  `syncWeb` = `from(rootProject.file("web"))` a `layout.projectDirectory.dir("src/main/assets/www")`;
  `tasks.configureEach { if (name == "preBuild") dependsOn(syncWeb) }`; `MainActivity.kt` usa
  paquete `com.androidcode.lienzo` y carga
  `https://appassets.androidplatform.net/assets/www/index.html`; `AndroidManifest.xml` declara
  `.MainActivity`.
- **CI-01**: `build-lienzo-apk.yml` ejecuta `gradle -p lienzo assembleDebug` y sube
  `lienzo/app/build/outputs/apk/debug/app-debug.apk` como `lienzo-apk`; `deploy-lienzo-pages.yml`
  sube `lienzo/web`. Ambas rutas y `lienzo/settings.gradle.kts` existen.
- **SW-01**: las 12 entradas de `ASSETS` en `web/sw.js` existen en `lienzo/web/` (comprobado una a
  una).
- **SH-05**: botones icónicos de `index.html` y `panels.js` llevan `aria-label`/`title`;
  `#modal-root` y `#toast-root` tienen `aria-live="polite"`.

## Comprobaciones estructurales adicionales (no son ítems de paridad)

- `bcheck.awk` (equilibrio de llaves/paréntesis/corchetes con cadenas, plantillas y regex):
  pasa en los 7 JS; `actions.js` tiene una línea con regex tras `return` que el comprobador
  interpreta mal (falso positivo, pasa al normalizar esa línea en copia temporal).
- Llaves CSS: 0 de desbalance.
- `sha256sum` de los archivos web/Android: ver `static-checks.txt`.

## Lo que NO se ha podido probar

- Ningún render, gesto, exportación, guardado, compilación Gradle ni instalación de APK.
- Los 14 checks de `selftest.js` no se han ejecutado; solo se revisó su código.
- Los workflows YAML no se han ejecutado en GitHub Actions.

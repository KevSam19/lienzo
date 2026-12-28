# Decisiones de diseño — Lienzo (iteración 3)

Este archivo registra qué se observó en el producto de referencia, qué se eligió para
Lienzo y por qué difiere. La documentación de la recreación a ciegas anterior (v2) quedó
archivada en `review/2/DESIGN-v2.md`; Lienzo v3 es un **derivado autorizado de Paperwall
0.8.1** bajo licencia MIT.

## 1. Alcance, autoridad y material reutilizado

- **Objetivo examinado:** Paperwall 0.8.1 (rama `main`, archivo `paperwall-main.tar.gz`,
  SHA-256 `3d094911afdcaac9bab695012339d3dcf827ad5831af19ae9f0a5019498f083c`).
- **Autoridad:** licencia MIT (© 2026 Manohar) para el código; CC0 1.0 para plantillas,
  iconos propios y pegatinas; OFL 1.1 / Apache 2.0 para las fuentes; ISC / MIT para Lucide.
  El operador aprobó en el chat usar la base MIT con atribución, mantener paridad total y
  publicar con marca Lienzo en `lienzo/web`.
- **Reutilizado con atribución:** código fuente, modelo, plantillas, iconos, pegatinas,
  traducciones (9 idiomas), fuentes y pruebas. El aviso MIT original y la atribución a
  Paperwall se conservan en `LICENSE`, `CREDITS.md`, el banner del HTML y el pie de inicio.
- **No reutilizado como identidad:** la marca «Paperwall» como nombre del producto ni la
  marca «Canva»; el banner y las URL de atribución al repositorio y al sitio originales se
  mantienen solo para cumplir la licencia y dar crédito.

## 2. Qué se observó en el examen estático

- 90 módulos empaquetados por `scripts/build.mjs` (sin bundler externo), 185 funciones en
  17 áreas (`features.json`), 9 idiomas de interfaz y 17 archivos de pruebas E2E
  (`.test.js`, 222 declaraciones `test()`).
- 397 plantillas generadas por código, 1.956 iconos, 198 pegatinas y 92 familias de fuentes
  (152 archivos `woff2` con 92 licencias `.LICENSE.txt`).
- Suite unitaria original: 244 pruebas pasan y 3 se omiten; las pruebas E2E requieren
  Chromium/Playwright.
- Salida publicada original: `dist/index.html` (hosted/PWA) y un archivo único grande para
  abrir desde disco; CSP estricta con hashes SHA-256 para los scripts inline; service worker
  con precache de recursos y fuentes; proveedores en línea opcionales, apagados por defecto.

## 3. Decisiones de Lienzo y diferencias con Paperwall

| Decisión | Por qué | Diferencia con Paperwall |
|---|---|---|
| Base MIT autorizada en lugar de recreación a ciegas | El operador eligió paridad total sobre una licencia permisiva; evita perder funciones y conserva la obligación de atribución | Es un derivado declarado, no una obra independiente; la v2 a ciegas (8/20) se archivó en `_archive/web-v2.tar.gz` y `review/2/` |
| Marca visible «Lienzo» en título, boot, manifiesto, service worker y los 9 idiomas | Identidad propia del destino pedido sin romper la atribución | Solo cambia la marca; el banner de copyright y las 3 URL de atribución siguen intactos |
| Salida en `web/` con `index.html` (hosted/PWA) y `lienzo.html` (archivo único) | El operador pidió `lienzo/web`; el archivo único conserva su uso con doble clic | Antes `dist/` y `paperwall.html`; `serve.mjs` y las pruebas usan `web/` |
| `LIENZO_SITE_URL` para `og:url` y `og:image` | Las URL de vista previa deben ser absolutas y correctas en GitHub Pages | Valor por defecto local `https://example.invalid/lienzo/`; el flujo de Pages lo calcula con `github.repository_owner` y `github.event.repository.name` |
| Banner MIT y copia de `LICENSE`, `CREDITS.md`, licencias de fuentes y Lucide dentro de `web/` | La licencia viaja con el artefacto publicado | Paperwall llevaba su propio README/licencia; Lienzo añade el banner de atribución al HTML compilado |
| Puente `LienzoAndroid.saveBase64` en `src/app/ui.js` | El APK existente expone esa interfaz para guardar en Galería/Descargas sin permisos de almacenamiento | En navegador se usa la descarga normal; el puente solo se activa si existe `globalThis.LienzoAndroid.saveBase64` |
| `syncWeb` copia `web/` a `app/src/main/assets/www/` | El APK sirve los mismos archivos que la PWA sin mantener dos copias | Misma arquitectura WebView, con rutas y marca Lienzo |
| Flujos `ci-lienzo.yml` (unit + Playwright), `deploy-lienzo-pages.yml` y `build-lienzo-apk.yml` | Verificación en navegador real y publicación desde CI cuando el repo se suba a GitHub | En este teléfono no hay Chromium Android, JDK/Gradle ni ADB; el CI es la vía de ejecución real |
| `tools/verify.mjs` con comprobaciones estáticas y evidencias en `review/3/` | Dejar prueba reproducible de licencia, build, CSP, marca, paridad, SW, servidor, CI, Android y documentación | Paperwall no traía este verificador; es una aportación de Lienzo |
| Fixture QR dorado restaurado (`test/fixtures/qr-golden.json` con «hi paperwall») | Es un vector de entrada de una prueba, no marca visible; cambiarlo deja de casar con el QR esperado | Se conserva el dato original de la prueba |

## 4. Decisiones de comportamiento (heredadas sin cambios)

- Se conserva el comportamiento de Paperwall 0.8.1: editor completo, inicio con tamaños,
  plantillas, búsqueda, diseños guardados, kit de marca, documentos, pizarras, animaciones,
  exportación sin marca de agua (PNG/JPG/WebP/SVG/PDF/PPTX/ZIP/impresión), edición por
  páginas y capas, autoguardado local en IndexedDB con reserva en localStorage, y los extras
  en línea opcionales apagados por defecto con CSP estricta.
- No se añadieron funciones nuevas ni se cambiaron formatos de archivo o el aspecto visual;
  el alcance es paridad con el artefacto examinado (ver `PARITY.md`, X-01).
- En `web/lienzo.html` abierto desde `file:`, `share.js` conserva el host de Paperwall como
  destino de enlaces porque el formato de enlace es compatible; al publicar por HTTPS se usa
  el origen propio.

## 5. Diferencias deliberadas y límites

- **Distribución:** PWA estática en GitHub Pages y APK debug por Actions; sin Play Store,
  iOS ni firma de release (fuera de alcance).
- **No se declara paridad funcional verificada localmente:** las E2E y la PWA offline en
  navegador real, la auditoría de accesibilidad y la compilación/prueba del APK quedan como
  `should-have` **not testable** en este teléfono y se ejecutan en CI (`SH-01`–`SH-05`).
- **Sin repositorio git en el teléfono:** el «build» es el árbol de `lienzo/` con los
  SHA-256 registrados en `review/3/` y `RUN-LEDGER.md`.
- **Riesgos residuales:** el APK hay que recompilarlo para incrustar el nuevo `web/`; el
  puente `saveBase64` cruza base64 grande por la interfaz JS en exportaciones 3× y puede
  consumir memoria en equipos modestos; el service worker se omite dentro del WebView; el
  host de compartir de `lienzo.html` desde `file:` apunta al sitio original como se indicó.
- **Carpeta del proyecto raíz:** los widgets de la raíz no se tocaron; los cambios de Lienzo
  viven en `lienzo/` y en los flujos de `.github/workflows/`.

## 6. Historial

- **Iteración 1 (v1):** recreación a ciegas tipo editor de diseño; 8/20 must-haves,
  evidencia en `review/1/`.
- **Iteración 2 (v2):** rediseño claro de la recreación a ciegas; sin runtime seguía en
  8/20; notas en `review/2/iteration-notes.md` y docs archivados en `review/2/`.
- **Iteración 3 (v3):** cambio de enfoque aprobado por el operador: base MIT de Paperwall
  0.8.1 con paridad total, marca Lienzo y salida `lienzo/web`; checklist v3 con 17
  must-haves, 5 should-haves y 4 out-of-scope; resultado 17/17 en dos revisiones
  consecutivas y 5 should-haves not testables aquí.

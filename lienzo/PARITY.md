# Parity checklist: Lienzo (versión 2, borrador sin firmar)

Signed by: **[pendiente de firma del operador]**, 2026-12-28 (redactado por el agente; el operador
debe firmar o corregir la lista). Cambios posteriores a la firma: nueva versión, una línea por
cambio en el registro inferior.

Original: **sin artefacto original**. Referencia = comportamiento público observado de editores
de diseño en línea (tipo Canva), sin examinar código, recursos ni marcas. Build: `lienzo/`
(sin repositorio git; digests de la iteración 2 en `review/2/static-checks.txt`).
Alcance dentro: inicio, plantillas, editor (texto, formas, imágenes, capas, páginas, diseño),
historial, almacenamiento local, exportación PNG/JPG/WebP, proyecto JSON, APK Android, PWA,
Diagnóstico. Alcance fuera: los puntos `X-*`.

Done = todos los `must` pasan en dos revisiones consecutivas y el operador acepta el residual.

| id | area | behaviour | input → expected | verified by | evidence | tier | result |
|---|---|---|---|---|---|---|---|
| LIC-01 | licencia | La app no contiene código, recursos, plantillas, fuentes ni marcas de Canva | `grep` de la palabra `canva` como token en `lienzo/web` y `lienzo/app` → 0 coincidencias; plantillas/formas/iconos definidos en el proyecto | `grep -rniE "(^|[^a-z])canva([^a-z]|$)" web app` + inspección | `review/1/static-checks.txt`, `DESIGN.md` | must | pass |
| OFF-01 | offline | La app funciona sin red y no llama a servicios externos | URLs `http(s)://` en runtime web → 0; `fetch(`/XHR/WebSocket en `web/js` → 0; sin `<link>`/`<script>` externos en `index.html` | grep + inspección de `index.html` y `sw.js` | `review/1/static-checks.txt` | must | pass |
| FREE-01 | gratis | Sin cuentas, suscripción, marca de agua ni cuota de exportación | grep de login/premium/watermark en `web` → 0; `openExportModal` no muestra cuota ni marca; `renderPage` no dibuja marca; solo hay un tope técnico de tamaño (12000 px / 64 MP) | inspección estática de `editor.js`, `core.js` | `review/1/static-review.md` | must | pass |
| PRIV-01 | datos | Los proyectos se guardan solo en el dispositivo | `LZ.storage` usa IndexedDB con reserva en localStorage; sin envío de datos | inspección de `model.js` (`storage`) | `review/1/static-review.md` | must | pass |
| SAFE-01 | importación | Un JSON importado se sanea antes de cargarse | `normalizeProject` valida tipos de fondo, colores hex (con reserva segura), paleta, tamaños 16–8000, ≤100 páginas, ≤2000 elementos/página, `assets` solo `data:image/` ≤20 MB, miniaturas ≤2 MB | inspección de `model.js` | `review/1/static-review.md` | must | pass |
| BLD-01 | empaquetado | El APK empaqueta la misma web de `lienzo/web` | `syncWeb` copia `rootProject.file("web")` → `app/src/main/assets/www`; `preBuild` depende de `syncWeb`; namespace/package `com.androidcode.lienzo` coinciden | inspección de `app/build.gradle.kts`, `MainActivity.kt`, `AndroidManifest.xml` | `review/1/static-checks.txt` | must | pass |
| CI-01 | CI | Los flujos de GitHub Actions apuntan a rutas reales | build sube `lienzo/app/build/outputs/apk/debug/app-debug.apk` como `lienzo-apk`; Pages sube `lienzo/web`; ambos usan `gradle -p lienzo` / `path` existentes | inspección de los dos YAML + existencia de rutas | `review/1/static-checks.txt` | must | pass |
| SW-01 | PWA | La caché offline lista todos los archivos de la app | lista `ASSETS` de `sw.js` → 12 rutas, todas existen en `lienzo/web` | bucle `[ -f ]` sobre la lista | `review/1/static-checks.txt` | must | pass |
| HOME-01 | inicio | Crear diseño, elegir tamaño, ver/abrir/borrar diseños guardados e importar | tocar "Nuevo diseño" → modal con 16 tamaños; elegir uno → editor vacío; diseños guardados aparecen con miniatura; Importar abre selector JSON | ejecución en navegador/APK + Diagnóstico | pendiente (requiere runtime) | must | not testable (sin navegador/APK) |
| TPL-01 | inicio | Las 11 plantillas se construyen y se dibujan | tocar cada plantilla → proyecto con páginas y elementos; `Diagnóstico` prueba 9 dibuja cada una | Diagnóstico en dispositivo | pendiente (requiere runtime) | must | not testable (sin navegador/APK) |
| TXT-01 | edición | Añadir y editar texto con ajuste de línea, estilos y contorno | texto largo en caja de 220 px → varias líneas y alto mayor; negrita/cursiva/MAYÚSCULAS/color/contorno/sombra se reflejan y persisten | Diagnóstico (checks 3 y 10) + prueba manual | pendiente (requiere runtime) | must | not testable (sin navegador/APK) |
| SHP-01 | edición | Formas con relleno, borde, esquinas, rotación, alineación, orden y bloqueo | añadir forma → seleccionable; cambiar color/grosor/esquinas/rotación → se dibuja; alinear/ordenar/bloquear → efecto visible | Diagnóstico (checks 4–7) + prueba manual | pendiente (requiere runtime) | must | not testable (sin navegador/APK) |
| IMG-01 | edición | Insertar imagen y aplicar filtros, esquinas y volteo | subir imagen → aparece en página y en Capas; mover sliders de filtros → cambia el dibujo y la exportación | prueba manual en dispositivo | pendiente (requiere runtime) | must | not testable (sin navegador/APK) |
| LAY-01 | edición | Capas: seleccionar, ocultar, bloquear, reordenar, duplicar, eliminar | tocar capa → se selecciona; ocultar → desaparece del lienzo; subir/bajar → cambia el orden de dibujo | prueba manual | pendiente (requiere runtime) | must | not testable (sin navegador/APK) |
| PAGE-01 | edición | Varias páginas: añadir, duplicar, eliminar, reordenar y miniaturas | Añadir página → nueva miniatura; duplicar copia elementos; eliminar quita la página; subir/bajar reordena | prueba manual + Diagnóstico (check 2) | pendiente (requiere runtime) | must | not testable (sin navegador/APK) |
| HIST-01 | edición | Deshacer/rehacer, autoguardado y atajos | cambiar un elemento → Deshacer lo revierte y Rehacer lo restaura; salir y volver → cambios guardados; Ctrl+Z/Y/D/S y flechas funcionan | prueba manual + Diagnóstico (check 13) | pendiente (requiere runtime) | must | not testable (sin navegador/APK) |
| EXP-01 | exportación | Exportar PNG/JPG/WebP a 1×/2×/3×, todas las páginas, transparencia solo PNG | exportar página 200×100 a 2× → archivo 400×200; PNG con fondo "Ninguno" y transparente → alfa 0 fuera; JPG/WebP → fondo blanco; archivo guardado o descargado | Diagnóstico (check 11) + exportación real | pendiente (requiere runtime) | must | not testable (sin navegador/APK) |
| EXP-02 | proyecto | Exportar e importar proyecto JSON conserva páginas, elementos y recursos | exportar `.json` → reimportar → mismo número de páginas/elementos y se puede seguir editando; formato inválido muestra error | Diagnóstico (check 2) + ida y vuelta real | pendiente (requiere runtime) | must | not testable (sin navegador/APK) |
| AND-01 | Android | El APK compila, abre y guarda en Pictures/Lienzo y Downloads/Lienzo | CI `lienzo-apk` genera APK; instalar → abre Inicio; exportar PNG → `Pictures/Lienzo/<nombre>.png`; exportar JSON → `Downloads/Lienzo/<nombre>.json`; Atrás vuelve a Inicio | build CI + prueba en teléfono | pendiente (CI y dispositivo) | must | not testable (sin Gradle/CI ni dispositivo con APK) |
| DIA-01 | calidad | El Diagnóstico ejecuta sus 16 comprobaciones y todas pasan | Inicio > Diagnóstico → 16 resultados `ok: true` | pantalla de Diagnóstico en dispositivo | pendiente (requiere runtime) | must | not testable (sin navegador/APK) |
| SH-01 | compartir | Compartir imagen por la hoja del sistema | pulsar Compartir → hoja nativa con el archivo; si el archivo supera el límite, mensaje | prueba manual | pendiente | should | not testable |
| SH-02 | PWA | Instalable y usable sin conexión tras primera carga | publicar en Pages → instalar; modo avión → recarga y edita | prueba manual en navegador | pendiente | should | not testable |
| SH-03 | entrada | Arrastrar y soltar o pegar imágenes | soltar/pegar imagen → se añade a la página | prueba manual | pendiente | should | not testable |
| SH-04 | diseño | Paleta de colores propia por proyecto | añadir color → aparece en muestras; quitarlo → desaparece | prueba manual | pendiente | should | not testable |
| SH-05 | accesibilidad | Controles icónicos con nombre accesible | `aria-label`/`title` presentes en botones sin texto; toasts con `aria-live` | grep + inspección de `index.html`, `panels.js` | `review/1/static-review.md` | should | pass |
| X-01 | colaboración | Edición en tiempo real y cuentas | — | — | — | out | — |
| X-02 | recursos | Banco de fotos, fuentes web y quitar fondos con IA | — | — | — | out | — |
| X-03 | formatos | Importar archivos de Canva, vídeo, animación o PDF editable | — | — | — | out | — |
| X-04 | distribución | Publicación en Play Store y sincronización en nube | — | — | — | out | — |
| X-05 | edición | Recorte libre de imagen y herramientas de dibujo a mano alzada | — | — | — | out | — |

Score: **8 / 20 must-haves (40 %)** (8 estructurales verificados estáticamente; 12 de
comportamiento no testables sin runtime). Should-haves: **1 / 5**. No testables: HOME-01, TPL-01,
TXT-01, SHP-01, IMG-01, LAY-01, PAGE-01, HIST-01, EXP-01, EXP-02, AND-01, DIA-01 (todas requieren
ejecutar la app en navegador/APK; el entorno del agente no tiene navegador, motor JS, Java, Gradle
ni puente a Termux/ADB).

## Registro de versiones

- v1, 2026-12-28: borrador inicial (20 must, 5 should, 5 out). **Sin firmar por el operador.**
  Nota de proceso: se redactó al cerrar la primera construcción, no antes de empezar; se corrige
  en la próxima iteración firmando antes de construir.
- v2, 2026-12-28: rediseño a interfaz clara solicitada por el operador (barra superior con
  degradado, escenario claro, rail inferior blanco deslizable, hoja cerrable, menú Más,
  fondos listos, plantillas en el editor, biblioteca de subidos, gráficas SVG, indicador de
  páginas). Sin cambios en la puntuación: los 12 must de comportamiento siguen sin ser
  ejecutables en este entorno. **Sin firmar por el operador.**

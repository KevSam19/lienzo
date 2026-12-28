# Iteración 2 — interfaz limpia y nuevas funciones

Petición del operador tras ver v1: «no me gusto, dame una interfaz y funciones asi de limpias»,
con referencia visual de editor móvil claro (barra superior con degradado azul→violeta,
escenario gris claro, hoja blanca y rail inferior de iconos con etiqueta corta).

## Cambios
- `web/index.html`: barra superior añade `#btn-more`; escenario añade `#page-dots` y pill de
  páginas; `#panel` se divide en hoja `#sheet` (con `#sheet-title`, `#btn-sheet-close`,
  `#sheet-handle`) y rail `#tabs`. Se conservan todos los IDs de v1.
- `web/css/app.css`: tema claro completo (fondo `#f3f5f9`, hoja y rail blancos, tarjeta de
  página blanca con sombra suave, barra superior `linear-gradient(135deg,#5573f6,#7f5cf0)`),
  rail horizontal deslizable con pestaña activa, hoja `max-height:46vh`, toasts y modales claros,
  adaptación a escritorio (panel lateral).
- `web/js/editor.js`: iconos nuevos (`more`, `chart`, `save`, `share`, `center`), estado
  `tab:'elements'`, `sheetOpen:false`, menú **Más** (guardar, exportar, proyecto, nueva página,
  diagnóstico, acerca de).
- `web/js/workspace.js`: `updatePagePill` + puntos de página, `relayoutStage`, `setTab`,
  `closePanel`, botones superiores y de hoja vinculados, Atrás cierra la hoja antes que la
  selección o el editor.
- `web/js/panels.js`: rail contextual (`Editar` al seleccionar) + 9 pestañas; 8 fondos listos;
  generador de gráficas SVG (barras, líneas, circular, progreso); paneles claros reescritos.
- `web/js/actions.js`: `applyTemplate` (reemplaza única página vacía o añade páginas),
  `addAssetImage`, `bgPreset`, `addChart`, `saveNow`, `openExport`, `centerEl`; clic en pestaña
  activa alterna la hoja; `LZ.actions` expuesto para el menú Más.
- `web/sw.js` caché `lienzo-v2`; `manifest.webmanifest` e `icon.svg` a colores claros.
- `web/js/selftest.js`: comprobación 15 añadida (gráficas SVG y assets incrustados); ahora 16.

## Verificación
- `sh tools/static-checks.sh` → `review/2/static-checks.txt`: sin referencias a Canva, sin
  URLs externas en runtime, sin fetch/XHR/WebSocket, 12 rutas de caché presentes, llaves CSS
  equilibradas, delimitadores JS equilibrados (excepto el falso positivo conocido de la regex
  `/^image\//` en `actions.js`, validado con `new RegExp` en copia temporal).
- Todos los IDs referenciados por `$('...')` existen en `index.html`; todos los iconos usados
  existen en `ICONS`.
- **No verificado en runtime**: este teléfono no tiene navegador, motor JS, Node, Python,
  Java, Gradle, ADB ni Termux ejecutable; por tanto interfaz, gestos y exportaciones siguen
  sin probarse en pantalla. La puntuación de `PARITY.md` permanece en 8/20 must-haves.

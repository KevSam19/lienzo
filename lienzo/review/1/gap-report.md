# Gap report: iteración 1

Score: **8 / 20 must-haves (40 %)** (Δ vs iteración 0: n/a, primera revisión). Should-haves:
**1 / 5**. Checklist: v1 (borrador sin firmar). Build: `lienzo/` sin commit (digests en
`review/1/static-checks.txt`). Evidence: `review/1/`.

## Regresiones (arreglar antes de trabajo nuevo)

Ninguna (primera revisión).

## Must-haves que fallan, por severidad

Ninguno marcado `fail`; 12 quedan **no testables** (ver abajo). Dos `pass` estuvieron a punto de
caer y se corrigieron durante la revisión:

| id | severidad | qué difería | evidencia | diagnóstico |
|---|---|---|---|---|
| SAFE-01 | resultado incorrecto (potencial) | `normColor` devolvía el valor crudo si no era hex y `cleanBackground` conservaba tipos inválidos; un JSON importado con fondo `linear` y color inválido podía lanzar `SyntaxError` en `addColorStop`. No había tope de páginas/elementos/tamaño de letra | revisión de ojos frescos; `model.js` antes/después | cierto (corregido en esta iteración): `normColor` devuelve reserva segura, tipo de fondo en lista blanca, ángulo numérico, topes 100 páginas / 2000 elementos por página / letra 4–1200 |
| FREE-01 | cosmético (texto) | "sin límites" sobreafirmaba: hay tope técnico de 12000 px / 64 MP y reducción de imágenes a 2400 px | README, `index.html`, `DESIGN.md` | cierto (corregido): textos ajustados; sin cuota, cuenta ni marca de agua |
| DIA-01 | cosmético (conteo) | el Diagnóstico tiene 15 resultados, no 14 | `selftest.js` (dos `add` en el check 13) | cierto (corregido en README/PARITY/DESIGN) |

## No testables

| id | motivo | qué haría falta para probarlo |
|---|---|---|
| HOME-01 | requiere navegador o APK | abrir `web/index.html` o instalar el APK y recorrer Inicio |
| TPL-01 | requiere runtime | Diagnóstico (check 9) y abrir cada plantilla |
| TXT-01 | requiere runtime | Diagnóstico (checks 3, 10) + editar texto a mano |
| SHP-01 | requiere runtime | Diagnóstico (checks 4–7) + editar forma a mano |
| IMG-01 | requiere runtime | subir imagen, mover filtros y exportar |
| LAY-01 | requiere runtime | ocultar/bloquear/reordenar en panel Capas |
| PAGE-01 | requiere runtime | añadir/duplicar/eliminar/reordenar páginas |
| HIST-01 | requiere runtime | deshacer/rehacer, salir y volver, atajos |
| EXP-01 | requiere runtime | exportar PNG/JPG/WebP 1×/2×/3× y revisar archivo |
| EXP-02 | requiere runtime | exportar JSON, reimportar y comparar |
| AND-01 | requiere CI/Gradle y teléfono | ejecutar workflow `lienzo-apk`, instalar y exportar |
| DIA-01 | requiere runtime | abrir Inicio > Diagnóstico y ver 15 `ok` |

## Resultados de should-haves

| id | resultado | evidencia |
|---|---|---|
| SH-01 | not testable (además, en WebView sin Web Share el botón se oculta por diseño) | `editor.js` `openExportModal` |
| SH-02 | not testable | — |
| SH-03 | not testable | — |
| SH-04 | not testable | — |
| SH-05 | pass (estático) | `aria-label`/`title` y `aria-live` en `index.html`, `panels.js` |

## Revisión de ojos frescos

Revisor: subagente `explore` con contexto limpio, sin modificar archivos.
Muestra re-ejecutada: LIC-01, OFF-01, PRIV-01, FREE-01, SW-01, BLD-01, CI-01 → reproducidos.
Disputados: ninguno; matices incorporados (LIC-01 solo prueba ausencia del token "canva";
FREE-01 reformulado con el tope técnico; SAFE-01 corregido).

Candidatos (comportamientos que la checklist no nombra; decide el operador):
- Gestos de lienzo: zoom, pan, pinza y ajuste a pantalla; guías de alineación.
- Límite de historial (~50), deshacer/rehacer tras operaciones de página y memoria de recursos.
- Renombrar proyecto/página/capa (el panel Capas dice "Toca un nombre para editarlo" pero solo
  selecciona) y duplicar proyecto.
- Cuota de almacenamiento llena / fallo de autoguardado (debounce 700 ms) y recuperación.
- Imágenes: orientación EXIF, SVG importado, tope del JSON de importación; liberar recursos
  reemplazados.
- Seguridad: CSP estricta (no añadida aún para no romper `file://` sin probar).
- Android: `saveBase64` cruza base64 grande por el puente JS (riesgo de memoria en 3× grandes);
  botón Compartir oculto en WebView.
- Accesibilidad del lienzo por teclado/lector de pantalla; idioma único (`es`).

## Atacar primero en la próxima iteración

Conseguir runtime: publicar en GitHub Actions/Pages, abrir la app, ejecutar Diagnóstico y
recorrer Inicio → plantilla → editar → exportar → reimportar; con eso los 12 no testables pasan a
pass/fail reales.

# Lienzo

Editor de diseño gráfico **gratuito, sin cuentas, sin marcas de agua y sin conexión**. Hecho como
proyecto original (clean-room) para móvil y escritorio: una PWA en HTML/CSS/JS sin dependencias y
un envoltorio Android mínimo en Kotlin (WebView).

> Estado: **v2, iteración 2** (interfaz clara rediseñada). Revisión estática superada; la
> verificación en dispositivo/CI sigue pendiente (ver `PARITY.md` y `review/2/`). Puntuación
> honesta: **8 / 20 must-haves (40 %)**, porque 12 must-haves de comportamiento no son
> verificables sin ejecutar la app en este teléfono.

## Qué incluye

- **Inicio**: crear diseño por tamaño (redes, presentación, impresión, cuadrado/logo), 11
  plantillas originales editables, diseños guardados en el dispositivo (miniaturas), importar
  proyecto JSON y Diagnóstico.
- **Editor (interfaz clara)**: barra superior con degradado azul→violeta (inicio, nombre,
  deshacer, rehacer, **Más**, Compartir), escenario gris claro con página blanca y sombra suave,
  zoom + indicador de páginas, y un **rail inferior blanco deslizable** con icono y etiqueta:
  **Editar** (aparece al seleccionar), Plantillas, Elementos, Texto, Subidos, Fondo,
  Herramientas, Gráficas, Capas y Páginas. Toca la pestaña activa o la X de la hoja para
  cerrarla; el botón Atrás de Android cierra primero la hoja.
  - Texto: 8 familias tipográficas del sistema, tamaño, negrita, cursiva, subrayado, MAYÚSCULAS,
    color, contorno, sombra, altura de línea, espaciado entre letras, alineación; ajuste de línea
    automático con redistribución de alto.
  - Formas: 12 formas (rectángulo, redondeado, elipse, triángulo, rombo, estrella, pentágono,
    hexágono, corazón, bocadillo, flecha, línea) con relleno, borde, grosor y esquinas.
  - Imágenes: subir, arrastrar, pegar, reemplazar, filtros (brillo, contraste, saturación,
    desenfoque, escala de grises, sepia, tono), esquinas redondeadas y volteo.
  - Emojis: 64 emojis insertables como texto.
  - Capas: seleccionar, ocultar, bloquear, subir/bajar, al frente/al fondo, duplicar, eliminar.
  - Páginas: múltiples páginas con miniaturas, añadir, duplicar, eliminar y reordenar.
  - Diseño: fondos listos (8 presets), fondo sólido/degradado/radial/ninguno, aplicar tamaño y
    fondo a todas las páginas, paleta de colores propia, cuadrícula.
  - Plantillas en el editor: se aplican a la página vacía o se añaden como páginas nuevas.
  - Subidos: biblioteca de imágenes del proyecto para reinsertarlas con un toque.
  - Gráficas: generador vectorial SVG sin red (barras, líneas, circular, progreso) con título,
    datos y paleta; se inserta como imagen incrustada.
  - Herramientas: duplicar, eliminar, bloquear, ordenar, alinear/centrar, opacidad y rotación.
  - Más: Guardar ahora, Exportar imagen, Exportar proyecto, Nueva página, Diagnóstico y Acerca de.
  - Historial: deshacer/rehacer, autoguardado local y atajos de teclado (Ctrl/Cmd+Z, Y, D, C, V,
    S, flechas, Supr, Esc).
- **Exportar**: PNG, JPG o WebP a resolución completa con factor 1×/2×/3×, una página o todas;
  sin cuentas, marca de agua ni cuota (solo un tope técnico de 12000 px por lado y 64 MP por
  página para no desbordar el lienzo del navegador);
  transparencia solo en PNG (el resto lleva fondo blanco); nombre de archivo con página; guarda
  en `Pictures/Lienzo` (imágenes) o `Downloads/Lienzo` (JSON) en Android, o descarga directa en
  el navegador. Botón Compartir usa la hoja del sistema si existe.
- **Proyecto**: exportar/importar `.json` (formato `lienzo-project` v1) con páginas y recursos
  incrustados; la importación se sanea antes de cargar.
- **Privacidad**: todo se guarda en el dispositivo (IndexedDB con reserva en localStorage); la
  app no hace peticiones de red ni llama a servicios externos.

## Cómo usarla

**En el navegador (sin instalar):** abre `web/index.html`, o publica la carpeta `web/` como sitio
estático. Para instalarla como PWA y usarla sin conexión, publícala por HTTPS (por ejemplo
GitHub Pages) y usa "Añadir a pantalla de inicio".

**APK Android (gratis, compilado por GitHub Actions):**

1. Sube el repositorio a GitHub con la carpeta `lienzo/` y los flujos de `.github/workflows/`.
2. En la pestaña **Actions**, abre **Build Lienzo APK** > **Run workflow**.
3. Descarga el artefacto **`lienzo-apk`** (`app-debug.apk`) e instálalo en el teléfono.
   - También se adjunta a una Release si publicas un tag `lienzo-v1.0`.
4. Compilación local (requiere JDK 17 y Gradle 8.7): `gradle -p lienzo assembleDebug`. El APK
   queda en `lienzo/app/build/outputs/apk/debug/app-debug.apk`. El flujo de compilación solo usa
   `lienzo/**`; el proyecto de widgets de la raíz no se toca.

**PWA por GitHub Pages:** el flujo **Publicar Lienzo (PWA)** sube `lienzo/web`; en el repositorio
activa Settings > Pages > Source: **GitHub Actions**.

## Probar y diagnosticar

Abre **Inicio > Diagnóstico** (o **Más > Diagnóstico**): ejecuta 16 comprobaciones dentro de la
app (ids únicos, ida y vuelta JSON, ajuste de texto, geometría de formas, rotación mundo↔local,
límites, manijas, filtros, construcción y dibujo de las 11 plantillas, saltos de línea/mayúsculas,
exportación con transparencia y tamaño, blob↔base64, almacenamiento guardar/leer/listar,
almacenamiento eliminar, utilidades de color y gráficas SVG con assets incrustados). Debe salir
todo en verde; si algo falla, copia el detalle para corregirlo.

## Estructura

```
lienzo/
  web/            PWA: index.html, css/app.css, manifest.webmanifest, sw.js, icon.svg, js/
    js/core.js      geometría, texto, formas, imágenes, render
    js/model.js     proyecto, plantillas, saneado, almacenamiento
    js/editor.js    inicio, modales, importar/exportar, arranque
    js/workspace.js lienzo, gestos, historial, autoguardado
    js/panels.js    rail inferior, hoja de herramientas y generador de gráficas
    js/actions.js   acciones y atajos
    js/selftest.js  Diagnóstico
  app/            envoltorio Android (MainActivity.kt, WebView + puente de guardado)
  build.gradle.kts, settings.gradle.kts, gradle.properties
  .github/workflows en la raíz: build-lienzo-apk.yml, deploy-lienzo-pages.yml
  DESIGN.md, PARITY.md, RUN-LEDGER.md, review/, _staging/
```

La web es la única fuente; la tarea Gradle `syncWeb` copia `lienzo/web` a
`lienzo/app/src/main/assets/www` antes de `preBuild` (esa carpeta no se versiona).

## Límites conocidos

- Sin colaboración en tiempo real, cuentas ni nube (por diseño).
- Sin recorte/recorte libre de imágenes ni borrador mágico; sin fuentes web (solo familias del
  sistema para funcionar sin conexión).
- En Android, el guardado usa el puente `LienzoAndroid.saveBase64`; en navegador usa descargas.
- La compilación del APK necesita Android SDK/Gradle (no disponible en el teléfono); usa GitHub
  Actions.

## Licencia

MIT. Código, plantillas, formas e iconos son originales; no contiene recursos de Canva.

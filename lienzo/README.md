# Lienzo

Editor de diseño gráfico **gratuito, sin cuentas, sin marcas de agua y sin conexión**:
pósteres, redes, invitaciones, presentaciones, documentos y pizarras. Hecho como PWA en
HTML/CSS/JS sin dependencias, con un envoltorio Android mínimo (WebView) y publicación por
GitHub Pages.

> **Estado (iteración 4, 2026-12-28):** Lienzo **0.9.0**, identidad visual propia
> **«Studio indigo»** con icono nuevo, acentos seleccionables, paleta de comandos
> (`Ctrl/Cmd+K`) e «Inspírame». Sigue siendo el **derivado MIT autorizado de Paperwall
> 0.8.1** con las 185 funciones de paridad y la atribución conservada. En el teléfono pasan
> **254 pruebas unitarias** (3 omitidas por falta de `ffmpeg`, 257 en 16 archivos); la suite
> **E2E de 222 pruebas** y la compilación del APK quedan pendientes de CI al publicar v4.
> La v3 (iteración 3) quedó publicada en <https://kevsam19.github.io/lienzo/> y
> <https://github.com/KevSam19/lienzo> con CI en verde. Detalles en `PARITY.md`,
> `review/4/`, `review/3/github-publish.txt` y `RUN-LEDGER.md`.

## Qué incluye

- **Novedades v4 (0.9.0)**: identidad **Studio indigo** (paleta fría índigo/turquesa/coral,
  pantalla de arranque con la L animada e **icono propio** en web, PWA y Android); selector
  de **6 colores de acento** (índigo, turquesa, rosa, ámbar, violeta y bosque) persistente y
  con contraste AA; **paleta de comandos** con `Ctrl/Cmd+K` para portada y editor;
  **«Inspírame»** abre una plantilla al azar; portada nueva con tarjeta de presentación y
  arte decorativo; 33 claves nuevas traducidas a los 9 idiomas.
- **Inicio**: 16 tamaños listos (redes, presentación, impresión, logo), **397 plantillas**
  originales en 44 categorías con búsqueda y filtros, diseños guardados con miniaturas,
  importar/abrir archivos, copia de todos los diseños, tema claro/oscuro e interfaz en
  **9 idiomas** (incluido español y RTL).
- **Editor completo**: texto (fuentes, estilos, efectos, combinaciones), 12 formas, líneas y
  conectores, imágenes con filtros y recorte, **1.956 iconos** y **198 pegatinas**, códigos QR,
  gráficas y tablas, dibujo a mano alzada, capas, páginas múltiples, guías, cuadrícula,
  márgenes y sangrado.
- **Kit de marca**: colores y fuentes propios aplicables en un toque; redimensionar un diseño
  a otro formato conservando proporciones.
- **Documentos y pizarras**: estilos de documento, notas y presentación con ponente.
- **Movimiento**: animaciones (fundido, subida y más) y exportación a GIF animado, MP4 y WebM.
- **Exportación sin marca de agua**: PNG transparente 1×/2×/3×, JPG, WebP, SVG con fuentes
  incrustadas, **PDF vectorial** con texto buscable y fuentes incrustadas, **PDF de impresión
  con sangrado y marcas de corte**, **PowerPoint (.pptx)** editable, ZIP de páginas e
  impresión directa.
- **Extras en línea opcionales** (apagados por defecto; el CSP solo permite los hosts declarados):
  fotos de Openverse/Unsplash/Pexels, IA de escritura y diseño con tu propia clave u Ollama
  local, y quitar fondos simples con un modelo ONNX en tu dispositivo.
- **Todo en el dispositivo**: proyectos, imágenes y kit de marca en IndexedDB; sin cuentas
  ni subidas. La app funciona sin red y es instalable (PWA).

## Créditos y licencia

Lienzo es un derivado autorizado de **Paperwall** (MIT, © 2026 Manohar,
https://github.com/manoharys/paperwall). El nombre visible, el empaquetado `web/`, el aviso
de atribución en el HTML y el puente de guardado Android son cambios de Lienzo desde v3;
en v4 se añadieron identidad visual propia, icono nuevo, acentos, paleta de comandos e
«Inspírame» sin retirar ninguna de las 185 funciones de paridad. Ver **`CREDITS.md`** y
**`LICENSE`**.

- Código: MIT (se conserva el aviso de copyright original).
- Plantillas, iconos propios y pegatinas: CC0 1.0.
- Fuentes: SIL OFL 1.1 / Apache 2.0 (`assets/fonts/LICENSES.md`).
- Iconos Lucide/Feather: ISC / MIT (`assets/licenses/`).

## Cómo usarla

**En el navegador:** abre `web/index.html`, o publica la carpeta `web/` como sitio estático
(GitHub Pages). Para instalarla como app y usarla sin conexión, sírvela por HTTPS y pulsa
«Instalar».

**Un solo archivo:** `web/lienzo.html` contiene toda la app y las 92 familias de fuentes
(152 archivos woff2); funciona con doble clic desde el disco.

**APK Android (gratis, por GitHub Actions):**

1. Sube el repositorio a GitHub.
2. En **Actions**, ejecuta **Build Lienzo APK**.
3. Descarga el artefacto `lienzo-apk` (`app-debug.apk`) e instálalo.
4. En el APK, las descargas se guardan con el puente nativo en
   `Galería/Pictures/Lienzo` (imágenes) o `Descargas/Lienzo` (PDF, PPTX, ZIP, JSON).

**Publicar la PWA:** el flujo **Publicar Lienzo (PWA)** compila desde `src/` y sube
`lienzo/web`; activa Settings > Pages > Source: **GitHub Actions**. Define
`LIENZO_SITE_URL` (el flujo ya lo calcula) para las URL absolutas de vista previa.

## Desarrollar, compilar y probar

Requisitos: Node 20+ (para pruebas E2E, Playwright 1.56 y Chromium). La app no tiene
dependencias de ejecución.

```bash
cd lienzo
npm test            # 257 pruebas unitarias: 254 pasan, 3 omitidas (node --test)
npm run build       # compila src/ + assets/ -> web/ (index.html y lienzo.html)
npm run dev         # servidor local en http://127.0.0.1:5173
npm run test:e2e    # compila y ejecuta las pruebas de navegador (requiere Chromium)
npm run scoreboard  # ejecuta todo y regenera SCOREBOARD.md / docs/scoreboard.*
```

En este teléfono no hay Node del sistema; las mismas órdenes se ejecutaron con el motor
Bun 1.4.4 incluido en AndroidCode (`BUN_BE_BUN=1`), válido para `test`, `build` y el servidor.

## Estructura

```
lienzo/
  src/app/        interfaz, editor, inicio, paneles, exportación, IA, idiomas (9)
  src/model/      modelo puro: geometría, texto, color, render SVG, PDF, PPTX,
                  ZIP, fuentes, QR, gráficas, movimiento, formatos...
  src/templates/  397 plantillas generadas por código (CC0)
  assets/         92 familias de fuentes (152 woff2 + licencias), iconos, og.png
  scripts/        build.mjs (empaqueta a web/), serve.mjs, scoreboard.mjs, demo
  test/unit/      16 archivos, 257 pruebas (254 pasan, 3 omitidas; node:test)
  test/e2e/       17 archivos .test.js + 2 auxiliares (Playwright)
  web/            SALIDA COMPILADA: index.html, lienzo.html, fonts/, icons/, sw.js,
                  manifest.webmanifest, og.png, LICENSE, CREDITS.md
  app/            envoltorio Android (WebView + puente saveBase64)
  review/         revisiones por iteración; review/4 = esta iteración (review/3 = v3)
  tools/          comprobaciones estáticas y make-icons.mjs (rasteriza los iconos v4)
  PARITY.md       lista de paridad y puntuación
  DESIGN.md       decisiones de diseño y cambios respecto al original
  RUN-LEDGER.md   registro append-only con hashes
  CREDITS.md      atribución y licencias
```

La copia histórica de la web v2 (recreación anterior a ciegas) está en
`_archive/web-v2.tar.gz`; no se usa.

## Límites conocidos de esta iteración

- Las pruebas E2E de navegador (v4) no se ejecutaron aquí (sin Chromium en Android); la
  suite heredada de 222 pruebas pasa en CI para v3 y se re-ejecutará al publicar v4.
  Ver `PARITY.md` y `review/4/`.
- El APK no se compiló aquí (sin Android SDK/Gradle); el flujo de Actions lo compila con
  el icono v4.
- La app usa la misma arquitectura de Paperwall: sin colaboración en tiempo real, sin nube
  ni banco de fotos propio; los extras en línea son opcionales y usan claves del usuario.
- En la app de un solo archivo (`web/lienzo.html`), compartir un enlace usa el sitio de
  Lienzo (`https://kevsam19.github.io/lienzo/`) como destino cuando no hay origen HTTPS.

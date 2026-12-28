# Notas de iteración 4 — Lienzo v4 (0.9.0) «Studio indigo»

## Punto de partida y decisión

Lienzo v3 era un derivado MIT de Paperwall 0.8.1 con marca Lienzo, publicado y con CI en
verde (17/17 must; E2E 222/222; APK compilado). El operador pidió después mejorar «todo»,
que no se notara que salía de una página copiada, añadir funciones y diseño, y un icono
diferente. La iteración 4 responde con una identidad visual propia completa («Studio
indigo»), icono nuevo en web/PWA/Android y tres funciones transversales, conservando la
paridad de 185 funciones, los 9 idiomas, las plantillas, fuentes y la atribución MIT.

## Cambios realizados

- **Identidad visual (`src/app/styles.css`, `src/app/index.html`):** nueva paleta fría
  (`#f4f6fc` papel, `#ffffff` panel, `#eef2fa` panel-2, `#0f172a` tinta, `#4f46e5` acento,
  `#4338ca` texto/acción; oscuro `#090e1a`/`#121a2c`/`#a5b4fc`); interfaz en **IBM Plex
  Sans** (400/700 ya en el catálogo de 92 familias) sin mayúsculas forzadas; esquinas,
  sombras, foco y movimiento renovados; `prefers-reduced-motion` respetado.
- **Icono propio «L + chispa»:** `assets/icons/icon.svg` (L turquesa con degradado, chispa
  coral, punto violeta sobre tile índigo), `icon-192.png`/`icon-512.png` RGBA y `og.png`
  1200×630 RGB generados por `tools/make-icons.mjs` con SDF + PNG propio (`node:zlib`);
  favicon data-URI, `theme-color #4338ca`, manifest `background_color #f4f6fc`; arranque
  animado con la L, chispa, fichas y barra; Android: `ic_launcher_foreground.xml`,
  `colors.xml` (`#1B1A4B`), `themes.xml` (`#818CF8`, fondos oscuros v4).
- **Portada nueva (`src/app/home.js`):** cabecera fija con marca, Comandos, abrir archivo,
  instalar, idioma, extras en línea, acento y tema; hero en dos columnas (kicker, título
  «Design without / the paywall.», texto, CTA `hero-create`, botón «Inspírame» `inspire`,
  tres puntos de confianza) y arte CSS decorativo `hero-art` (`aria-hidden`); se conservan
  los 16 tamaños con `.preset-shape` sin fondo, IA opcional, plantillas, diseños guardados,
  copia de seguridad y pie con privacidad/atribución.
- **Acentos (`src/app/appearance.js`, `main.js`):** seis acentos (`indigo`, `teal`, `rose`,
  `amber`, `violet`, `forest`) con valores claro/oscuro y contraste AA; `data-accent` en
  `<html>`; persistencia en localStorage `lienzo-accent` y ajuste `accent` en IndexedDB;
  popover `accent-btn`/`accent-popover` en portada (clase `accent-open` excluida del cierre
  exterior de `widgets.js`) y fila `menu-accent-*` en el menú «Más».
- **Paleta de comandos (`src/app/commands.js`, `main.js`):** `filterCommands` puro
  (normaliza mayúsculas/acentos, todas las palabras en etiqueta/grupo/claves, orden por
  coincidencia exacta/prefijo/inicio de palabra/subcadena/grupo, empates estables);
  `openCommandPalette` con diálogo, búsqueda `palette-search`, `role=listbox`/`option`,
  flechas/Inicio/Fin/Enter/Esc, estado vacío traducido y toast de error; atajo global
  `Ctrl/Cmd+K` (ignorado con diálogo abierto), botón `palette-open` en portada, botón
  `palette-btn` y `menu-palette` en editor; comandos para tamaños, «Inspírame», tema,
  acentos, online, descargar, guardar, compartir, presentar, reproducir, buscar, historial,
  reglas, añadir elementos/página, duplicar página, atajos y volver a diseños.
- **«Inspírame»:** botón y comando `palette.inspire`; elige plantilla aleatoria de
  `TEMPLATES`, `readyTemplate()` + `newDesign(doc, { fit: true })`, con cerrojo anti doble
  clic.
- **i18n:** 33 claves nuevas en los 9 locales (`en`, `es`, `fr`, `de`, `pt-BR`, `hi`, `ar`,
  `ja`, `kn`) con los mismos marcadores; `share.js` usa `https://kevsam19.github.io/lienzo/`;
  versión `0.9.0`.
- **Pruebas y verificador:** `test/unit/appearance.test.js` (4 pruebas) y
  `test/unit/commands.test.js` (6 pruebas); `tools/verify.mjs` añade V4-01 y V4-02, BLD-02
  espera 92 módulos, BRD-01 espera 1 «Paperwall» + 2 URL de atribución y MOD-01 exige
  `review/4/` y entradas 9–10 del ledger.
- **Documentación:** `DESIGN.md` reescrito para v4, `README.md` con estado/novedades v4,
  `PARITY.md` extendido con checklist v4, `RUN-LEDGER.md` con entradas 9–10.

## Verificación (evidencias en `review/4/`)

- Build por defecto: 92 módulos, `web/index.html` 2.370.563 bytes, `web/lienzo.html`
  6.700.582 bytes, 255 archivos en `web/`, 152 woff2 embebidos (`build.txt`).
- `bun test test/unit`: **254 pass, 3 skip, 0 fail (257 pruebas, 16 archivos)**
  (`unit-tests.txt`); los 3 skip son los contenedores que requieren `ffmpeg`.
- `tools/verify.mjs`: **18/18 PASS** (`static-checks.txt`).
- Compatibilidad E2E revisada por inspección: `look.test.js` (IBM Plex Sans cargada, sin
  `text-transform: uppercase`, `.preset-shape` sin `background-image`), `access.test.js`
  (selectores de contraste existentes, nombres accesibles, IDs únicos, diálogos, foco),
  `languages.test.js` (`.block h2` sigue siendo `home.create`, sin claves crudas),
  `designs.test.js` (boot/manifest/OG y precache compatible).

## Publicación y CI

Tras reautorizar GitHub por OAuth se publicó la v4 en el commit `dba1caf5755c707486a9ef9e0de3379ffff681cb`
(52 blobs: 15 nuevos + 37 modificados, sin borrados). Los tres flujos pasaron:
`Lienzo tests` run 52280624957 (unitarias 257/254/0/3; E2E 222/222/0/0), `Publicar Lienzo
(PWA)` run 52280625069 y `Build Lienzo APK` run 52280625009 (artifact `lienzo-apk`
10.794.845 B). Pages sirve `lienzo-0.9.0` con los hashes v4 (ver `github-publish.txt`).
SH-01, SH-02 y SH-03 pasan en CI; SH-04 queda parcial (falta probar el APK en teléfono) y
SH-05 pendiente (comparación visual manual).

## Límites de esta iteración

No hay Chromium/Playwright, JDK/Gradle ni ADB en el teléfono, así que la ejecución real se
hizo en CI tras publicar. SH-04 (prueba del APK en teléfono) y SH-05 (comparación visual)
siguen fuera de este entorno.

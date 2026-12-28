# Decisiones de diseño — Lienzo (iteración 4, «Studio indigo»)

Este archivo registra qué se observó en el producto de referencia, qué se eligió para
Lienzo y por qué difiere. La documentación de la recreación a ciegas anterior (v2) quedó
archivada en `review/2/DESIGN-v2.md`; Lienzo v3 fue un **derivado autorizado de Paperwall
0.8.1** bajo licencia MIT. Lienzo v4 (0.9.0) conserva esa base y la atribución, y añade
identidad visual propia, icono nuevo y funciones nuevas pedidas por el operador.

## 1. Alcance, autoridad y material reutilizado

- **Objetivo examinado:** Paperwall 0.8.1 (rama `main`, archivo `paperwall-main.tar.gz`,
  SHA-256 `3d094911afdcaac9bab695012339d3dcf827ad5831af19ae9f0a5019498f083c`).
- **Autoridad:** licencia MIT (© 2026 Manohar) para el código; CC0 1.0 para plantillas,
  iconos propios y pegatinas; OFL 1.1 / Apache 2.0 para las fuentes; ISC / MIT para Lucide.
  El operador aprobó en el chat usar la base MIT con atribución, mantener paridad total y
  publicar con marca Lienzo en `lienzo/web`.
- **Encargo v4:** el operador pidió «mejora la app, tooodo, que no se note que salio de una
  pagina copiada, mejora y agrega funciones, diseño, y todoo y el icono de la app que sea
  diferente». Eso levanta para v4 el antiguo X-01 (no añadir funciones) y justifica el
  rediseño visual y los iconos propios, sin retirar funciones de paridad.
- **Reutilizado con atribución:** código fuente, modelo, plantillas, iconos, pegatinas,
  traducciones (9 idiomas), fuentes y pruebas. El aviso MIT original y la atribución a
  Paperwall se conservan en `LICENSE`, `CREDITS.md`, el banner del HTML y el pie de inicio.
- **No reutilizado como identidad:** la marca «Paperwall» como nombre del producto ni la
  marca «Canva»; el banner y las URL de atribución al repositorio original se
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
- La interfaz original usaba una paleta crema/naranja cálida con Inter y un icono de
  caballete naranja; visualmente era reconocible como Paperwall.

## 3. Decisiones de Lienzo y diferencias con Paperwall

| Decisión | Por qué | Diferencia con Paperwall |
|---|---|---|
| Base MIT autorizada en lugar de recreación a ciegas | El operador eligió paridad total sobre una licencia permisiva; evita perder funciones y conserva la obligación de atribución | Es un derivado declarado, no una obra independiente; la v2 a ciegas (8/20) se archivó en `_archive/web-v2.tar.gz` y `review/2/` |
| Marca visible «Lienzo» en título, boot, manifiesto, service worker y los 9 idiomas | Identidad propia del destino pedido sin romper la atribución | Solo cambia la marca en v3; el banner de copyright y las URL de atribución siguen intactos |
| Salida en `web/` con `index.html` (hosted/PWA) y `lienzo.html` (archivo único) | El operador pidió `lienzo/web`; el archivo único conserva su uso con doble clic | Antes `dist/` y `paperwall.html`; `serve.mjs` y las pruebas usan `web/` |
| `LIENZO_SITE_URL` para `og:url` y `og:image` | Las URL de vista previa deben ser absolutas y correctas en GitHub Pages | Valor por defecto local `https://example.invalid/lienzo/`; el flujo de Pages lo calcula con `github.repository_owner` y `github.event.repository.name` |
| Banner MIT y copia de `LICENSE`, `CREDITS.md`, licencias de fuentes y Lucide dentro de `web/` | La licencia viaja con el artefacto publicado | Paperwall llevaba su propio README/licencia; Lienzo añade el banner de atribución al HTML compilado |
| Puente `LienzoAndroid.saveBase64` en `src/app/ui.js` | El APK existente expone esa interfaz para guardar en Galería/Descargas sin permisos de almacenamiento | En navegador se usa la descarga normal; el puente solo se activa si existe `globalThis.LienzoAndroid.saveBase64` |
| `syncWeb` copia `web/` a `app/src/main/assets/www/` | El APK sirve los mismos archivos que la PWA sin mantener dos copias | Misma arquitectura WebView, con rutas y marca Lienzo |
| Flujos `ci-lienzo.yml` (unit + Playwright), `deploy-lienzo-pages.yml` y `build-lienzo-apk.yml` | Verificación en navegador real y publicación desde CI cuando el repo se suba a GitHub | En este teléfono no hay Chromium Android, JDK/Gradle ni ADB; el CI es la vía de ejecución real |
| `tools/verify.mjs` con comprobaciones estáticas y evidencias por iteración | Dejar prueba reproducible de licencia, build, CSP, marca, paridad, SW, servidor, CI, Android, identidad v4 y documentación | Paperwall no traía este verificador; es una aportación de Lienzo |
| Fixture QR dorado restaurado (`test/fixtures/qr-golden.json` con «hi paperwall») | Es un vector de entrada de una prueba, no marca visible; cambiarlo deja de casar con el QR esperado | Se conserva el dato original de la prueba |

## 4. Iteración 4: identidad «Studio indigo»

El operador pidió que Lienzo **no pareciera una página copiada** y que tuviera icono y
funciones propias. La respuesta no fue solo un cambio de color: se rehízo la hoja de estilos
completa, la portada, el arranque, los iconos de app y se añadieron tres funciones
transversales. Se mantienen las restricciones de las pruebas E2E: la interfaz sigue en
**IBM Plex Sans** (cargada de verdad), sin etiquetas en mayúsculas forzadas, `.preset-shape`
sin `background-image`, contraste WCAG AA en claro y oscuro, nombres accesibles, IDs únicos,
diálogos válidos y foco visible.

### 4.1 Paleta y tipografía

- **Paleta fría Studio indigo** (`src/app/styles.css`): papel `#f4f6fc`, panel `#ffffff`,
  panel secundario `#eef2fa`, tinta `#0f172a`, texto apagado `#566077`, línea `#dbe3f1`,
  acento `#4f46e5`, acento de texto/botón `#4338ca` (hover `#3730a3`), suave `#e7e9fc`,
  escenario `#e4e9f5` y resplandores índigo/turquesa. En oscuro: papel `#090e1a`, panel
  `#121a2c`, panel-2 `#1a243a`, tinta `#eef2ff`, apagado `#a7b4d0`, línea `#27344f`,
  acento `#818cf8`, texto de acento `#a5b4fc`, suave `#232a5c` y escenario `#050912`.
- **Tipografía de interfaz:** IBM Plex Sans 400/700, ya presente en el catálogo de 92
  familias; se carga con `loadFonts()` y el `@font-face` del build. Se retiró Inter de la
  interfaz sin borrar su archivo del catálogo (los diseños pueden usarlo).
- **Sin mayúsculas forzadas:** todos los rótulos nuevos (kicker, hero, puntos, paleta de
  comandos, acentos) se escriben en caja de frase; `look.test.js` sigue en verde por diseño.
- **Movimiento reducido:** el arranque animado, el flotar de las tarjetas del hero y las
  transiciones respetan `prefers-reduced-motion` (se apagan o duran 0,01 ms).

### 4.2 Icono propio «L + chispa» y pantalla de arranque

- **Marca nueva:** cuadrado redondeado índigo oscuro (`#1b1a4b` → `#2f2a7a`) con una **L**
  de trazo turquesa redondeado (`#2dd4bf` → `#5eead4`), una **chispa coral** (`#fb7185`) y un
  punto violeta (`#818cf8`). Sustituye por completo al caballete naranja de v3/Paperwall; no
  queda `#f25c2a` en `icon.svg` ni en `styles.css`.
- **Web/PWA:** `assets/icons/icon.svg` (con degradados y brillo), `icon-192.png` y
  `icon-512.png` con canal alfa real (esquinas redondeadas) y `og.png` 1200×630 RGB con la
  marca y tres tableros de diseño. El build los copia a `web/icons/` y `web/og.png`.
  `tools/make-icons.mjs` los rasteriza sin dependencias nativas: distancias con signo
  (SDF) para rectángulos redondeados, círculos y polilínea de la L, y un codificador PNG
  propio con `node:zlib` y CRC-32.
- **Favicon y `theme-color`:** `src/app/index.html` usa el SVG de la L + chispa como
  favicon en `data:` y `theme-color` `#4338ca`; el manifiesto usa `background_color`
  `#f4f6fc` y `theme_color` `#4338ca`.
- **Arranque animado:** `#boot` dibuja la L con `stroke-dasharray`/`dashoffset`, aparece la
  chispa con rebote, flotan tres fichas de color y una barra de progreso; el texto de carga
  se traduce con `app.loading`. La animación es CSS puro (sin scripts extra) y se respeta
  `prefers-reduced-motion`.
- **Android:** `ic_launcher_foreground.xml` dibuja la misma L turquesa, chispa coral y punto
  violeta sobre `ic_launcher_background` `#1B1A4B`; `themes.xml` usa `colorAccent` `#818CF8`
  y fondos oscuros `#090E1A`/`#121A2C`.
- **Logo de la interfaz:** `.logo` en `styles.css` usa el mismo SVG en `data:` (cabecera de
  portada y barra del editor), de modo que la marca del icono y la de la UI coinciden.

### 4.3 Portada nueva

- **Cabecera fija** (`home-top`) con marca, botón de **Comandos** (`palette-open`),
  abrir archivo, instalar (si hay prompt), selector de idioma, extras en línea, botón de
  acento (`accent-btn`), modo oscuro/claro.
- **Hero de dos columnas:** a la izquierda kicker con chip, título grande en dos líneas con
  la segunda en color de acento, texto de apoyo, CTA primaria **«Crear un diseño»**
  (`hero-create`, baja y enfoca el primer tamaño) y botón **«Inspírame»** (`inspire`);
  debajo tres puntos de confianza (privado, gratis sin cuenta, tu trabajo es tuyo). A la
  derecha un **arte CSS decorativo** (`hero-art`, `aria-hidden="true"`) con dos tableros
  flotantes, sol coral, arco, barras y paleta de puntos; se oculta en pantallas pequeñas.
- **Resto de la portada sin romper paridad:** los 16 tamaños con `.preset-shape` solo con
  borde (`background-image: none`), tamaño personalizado, bloque de IA opcional, 397
  plantillas con búsqueda/filtros, diseños guardados con miniatura, acciones de renombrar,
  duplicar, borrar y copia de seguridad, y pie con privacidad y atribución.

### 4.4 Funciones nuevas

1. **Seis acentos seleccionables y persistentes** (`src/app/appearance.js`):
   - `ACCENTS` define `indigo` (por defecto), `teal`, `rose`, `amber`, `violet` y `forest`,
     cada uno con su color de muestra, valores claros y oscuros (`strong`, `hover`, `link`,
     `vivid`, `soft`). `normalizeAccent()` cae a `indigo` ante valores desconocidos.
   - `applyAccentTo()` escribe `data-accent` en `<html>` (sin atributo para el índigo
     predeterminado). El CSS define `:root[data-accent="…"]` y sus variantes oscuras; todas
     las parejas de texto usadas se comprueban con contraste WCAG AA en la prueba unitaria.
   - Persistencia doble: `localStorage` (`lienzo-accent`) para aplicar el acento al instante
     en el arranque y ajuste `accent` en IndexedDB (`store.getSetting/setSetting`) para
     sobrevivir a la limpieza del almacén local.
   - UI: botón de paleta en la cabecera de portada (`accent-btn`) que abre un popover
     (`accent-popover`) con seis muestras etiquetadas, y una fila de muestras en el menú
     «Más» del editor (`menu-accent-*`). El botón lleva la clase `accent-open` para que el
     cierre por clic exterior de `widgets.js` no lo trate como fuera del popover.
2. **Paleta de comandos `Ctrl/Cmd+K`** (`src/app/commands.js`):
   - `filterCommands(commands, query)` es una función pura: normaliza mayúsculas y acentos,
     exige que todas las palabras aparezcan en etiqueta/grupo/palabras clave y ordena por
     coincidencia exacta de etiqueta (100), prefijo (60), inicio de palabra (40), subcadena
     (20) y solo grupo/clave (5), conservando el orden original en empates. Descarta
     comandos sin `label` o `run`.
   - `openCommandPalette(commands)` abre un diálogo modal con búsqueda (`palette-search`),
     lista `role="listbox"` (`palette-list`) con opciones `role="option"`, navegación con
     flechas/Inicio/Fin, Enter para ejecutar, Esc/close para cerrar, estado vacío traducido
     y toast de error si un comando lanza.
   - Portada: botón `palette-open` y atajo global `Ctrl/Cmd+K`; comandos para los 16
     tamaños (nuevo diseño), «Inspírame», cambio de tema, los 6 acentos y extras en línea.
   - Editor: botón `palette-btn` en la barra superior, entrada `menu-palette` en «Más»,
     atajo global y comandos de descargar, guardar archivo, compartir, presentar, reproducir,
     buscar, historial, reglas, añadir texto/rectángulo/círculo/línea/página, duplicar
     página, tema, atajos, volver a diseños y los 6 acentos. El atajo no secuestra el teclado
     si ya hay un diálogo abierto (`backdrop`).
3. **«Inspírame»**: botón en el hero (`inspire`) y comando de paleta (`palette.inspire`).
   Elige una plantilla al azar de `TEMPLATES`, la prepara con `readyTemplate()`, le pone su
   nombre y abre un diseño nuevo con `newDesign(doc, { fit: true })`; un cerrojo evita
   dobles clics mientras carga.
4. **Internacionalización:** 33 claves nuevas (`home.kicker`, `home.inspire`,
   `home.pointPrivate/Free/Own`, `appearance.accent`, `accent.*`, `palette.*`) en los 9
   idiomas (`en`, `es`, `fr`, `de`, `pt-BR`, `hi`, `ar`, `ja`, `kn`), con los mismos
   marcadores `{…}`; la prueba i18n existente lo comprueba.

### 4.5 Pruebas añadidas y verificador

- `test/unit/appearance.test.js` (4 pruebas): seis acentos únicos con índigo por defecto,
  `normalizeAccent`/`applyAccentTo`, contraste AA de botones/enlaces/suaves en claro y
  oscuro, y coincidencia exacta de colores entre `ACCENTS` y `styles.css`.
- `test/unit/commands.test.js` (6 pruebas): orden y filtrado de `filterCommands`, búsqueda
  sin mayúsculas/acentos, palabras en varios campos, palabras clave no inglesas y entradas
  nulas/malformadas.
- `tools/verify.mjs` añade `V4-01` (icono SVG/PNG/OG, paleta, boot, manifest, Android y
  copias en `web/`) y `V4-02` (acentos, paleta de comandos, «Inspírame», 9 idiomas, pruebas,
  host de compartir y versión). `BLD-02` espera **92 módulos**; `BRD-01` espera **1** marca
  «Paperwall» (banner) y **2** URL de atribución (banner y pie); `MOD-01` exige las
  evidencias de `review/4/` y las entradas 9–10 del ledger. Total: **18 checks** estáticos
  más la suite unitaria (**257 pruebas: 254 pasan, 3 omitidas, 0 fallan** en 16 archivos).

## 5. Decisiones de comportamiento (heredadas sin cambios)

- Se conserva el comportamiento de Paperwall 0.8.1: editor completo, inicio con tamaños,
  plantillas, búsqueda, diseños guardados, kit de marca, documentos, pizarras, animaciones,
  exportación sin marca de agua (PNG/JPG/WebP/SVG/PDF/PPTX/ZIP/impresión), edición por
  páginas y capas, autoguardado local en IndexedDB con reserva en localStorage, y los extras
  en línea opcionales apagados por defecto con CSP estricta.
- No se cambiaron formatos de archivo ni se retiró ninguna de las 185 funciones de
  `features.json`; las funciones v4 son añadidos.
- `share.js` usa `https://kevsam19.github.io/lienzo/` como host al compartir desde
  `file:` y el origen propio cuando la app se sirve por HTTPS; el formato de enlace sigue
  siendo compatible con el de Paperwall.
- El pie de inicio enlaza al repositorio original como atribución; la marca visible, los
  iconos y la interfaz son de Lienzo.

## 6. Diferencias deliberadas y límites

- **Distribución:** PWA estática en GitHub Pages y APK debug por Actions; sin Play Store,
  iOS ni firma de release (fuera de alcance).
- **No se declara paridad funcional verificada localmente en v4:** las E2E en navegador
  real, la PWA offline y la auditoría de accesibilidad/visual requieren Chromium/escritorio
  y se ejecutan en CI (`SH-01`–`SH-05`); la v3 sí las pasó en CI (run 52266171753). La APK
  con el icono v4 se recompila en CI al publicar.
- **Sin repositorio git en el teléfono:** el «build» es el árbol de `lienzo/` con los
  SHA-256 registrados en `review/4/` y `RUN-LEDGER.md`.
- **Riesgos residuales:** el APK hay que recompilarlo para incrustar `web/` v4; el puente
  `saveBase64` cruza base64 grande por la interfaz JS en exportaciones 3× y puede consumir
  memoria en equipos modestos; el service worker se omite dentro del WebView; los iconos
  PNG se generan con un rasterizador propio (SDF) y conviene revisarlos a ojo en CI tras
  cambios de diseño.
- **Carpeta del proyecto raíz:** los widgets de la raíz no se tocaron; los cambios de Lienzo
  viven en `lienzo/` y en los flujos de `.github/workflows/`.

## 7. Historial

- **Iteración 1 (v1):** recreación a ciegas tipo editor de diseño; 8/20 must-haves,
  evidencia en `review/1/`.
- **Iteración 2 (v2):** rediseño claro de la recreación a ciegas; sin runtime seguía en
  8/20; notas en `review/2/iteration-notes.md` y docs archivados en `review/2/`.
- **Iteración 3 (v3):** cambio de enfoque aprobado por el operador: base MIT de Paperwall
  0.8.1 con paridad total, marca Lienzo y salida `lienzo/web`; checklist v3 con 17
  must-haves, 5 should-haves y 4 out-of-scope; resultado 17/17 en dos revisiones
  consecutivas, 5 should-haves not testables aquí y luego verificados en CI; publicado en
  GitHub Pages.
- **Iteración 4 (v4, 0.9.0):** identidad **Studio indigo**, icono propio «L + chispa»,
  arranque animado, portada nueva, 6 acentos persistentes, paleta de comandos
  `Ctrl/Cmd+K` e «Inspírame»; 92 módulos, 257 pruebas unitarias (254/3/0), 18 checks
  estáticos; evidencia en `review/4/`. E2E/APK v4 pendientes de CI al publicar.

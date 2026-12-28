# Plan de iteración 4 — Lienzo v4 (0.9.0) «Studio indigo»

Origen: encargo del operador en el chat el 2026-12-28, tras publicar v3:
**«mejora la app, tooodoo, que no se note que salio de una pagina copiada, mejora y agrega
funciones, diseño, y todoo y el icono de la app que sea diferente»**.

Checklist vigente: v4 (19 must-haves, 5 should-haves, 4 out-of-scope), extensión de la v3
aprobada (se conservan los 17 must originales, se añaden V4-01, V4-02 y se actualiza
UNIT-01 a 257 pruebas). Se levanta solo para v4 el antiguo X-01 (no añadir funciones).
Presupuesto: una sesión; sin Chromium, JDK/Gradle ni ADB/Termux en el teléfono.

| orden | gaps / ids | severidad | cambio planificado | checks que deben pasar | regresión a re-ejecutar |
|---|---|---|---|---|---|
| 1 | V4-01 | resultado incorrecto (identidad copiada) | Nueva identidad «Studio indigo»: paleta fría índigo/turquesa/coral en `styles.css`, tipografía IBM Plex Sans en la interfaz, icono propio «L + chispa» en SVG/PNG/OG y Android, pantalla de arranque animada, manifest y favicon | V4-01 | BND-01, BLD-01, BLD-02, BRD-01, WEB-01 |
| 2 | V4-02 (1) | faltan funciones | 6 acentos seleccionables y persistentes (localStorage + IndexedDB) con contraste AA, popover en portada y fila en menú del editor; 33 claves nuevas en los 9 idiomas | V4-02, BRD-02 | UNIT-01 i18n, SH-03 por inspección |
| 3 | V4-02 (2) | faltan funciones | Paleta de comandos `Ctrl/Cmd+K` (`commands.js`) en portada y editor, con filtro puro, navegación por teclado y acciones de ambos contextos | V4-02 | access.test por inspección, UNIT-01 |
| 4 | V4-02 (3) | faltan funciones | «Inspírame»: abre plantilla aleatoria de `TEMPLATES` como diseño nuevo; portada rehecha con hero de dos columnas, cabecera fija y arte CSS decorativo | V4-02 | languages/designs/look por inspección |
| 5 | MOD-01, UNIT-01 | cosmético / calidad | Nuevas pruebas unitarias `appearance.test.js` y `commands.test.js`; `tools/verify.mjs` con 18 checks; `README.md`, `DESIGN.md`, `PARITY.md`, ledger y `review/4/` | MOD-01, UNIT-01 | todos los estáticos |

**No entran en este lote:** SH-01 a SH-05 (E2E en Chromium real, PWA offline, auditoría de
accesibilidad/aspecto, compilación/prueba del APK y comparación visual) porque requieren
navegador/escritorio/CI/JDK; quedan pendientes y no bloquean el hecho local. Cambiar la
base MIT, retirar la atribución o tocar los formatos/185 funciones quedan fuera de alcance.

**Paradas a vigilar:** no romper las restricciones E2E conocidas (IBM Plex Sans cargada,
sin mayúsculas forzadas, `.preset-shape` sin `background-image`, contraste AA, nombres
accesibles, IDs únicos, diálogos válidos, foco visible, `.block h2` = `home.create`, 2 URL
de atribución y 1 «Paperwall» en `web/index.html`). No tocar los widgets de la raíz ni la
carpeta de la skill.

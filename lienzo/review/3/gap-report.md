# Gap report: iteración 3 (Lienzo v3)

**Score: 17 / 17 must-haves (100 %)**. Δ vs iteración 2: 8/20 (40 %) en la lista v2 de
recreación a ciegas, sustituida por la v3 aprobada por el operador; no hay comparación 1:1
de ids (17 must nuevos, 15 de ellos estructurales/documentales y UNIT-01). **Should-haves:
0 / 5 verificados aquí; 5 / 5 `not testable`**. Checklist: v3 (17 must, 5 should, 4 out),
aprobada en el chat el 2026-12-28. Build: árbol `lienzo/` sin commit git; hashes en
`review/3/build.txt` y `review/3/static-checks.txt`. Evidencia: `review/3/`.

## Regresiones (arreglar antes de trabajo nuevo)

Ninguna: primera revisión de la checklist v3. La v2 (recreación a ciegas) quedó archivada
en `_archive/web-v2.tar.gz` y `review/2/`.

## Must-haves que fallan, por severidad

Ninguno en la revisión final. **Incidencia corregida durante la pre-revisión de ojos
frescos:** MOD-01 quedó disputado porque `RUN-LEDGER.md` aún terminaba en la Entry 3 (v1,
8/20) y `PARITY.md`/`DESIGN.md` citaban `review/3/review-2.md` antes de existir; se
añadieron las entradas 4-5 del ledger, se endureció `tools/verify.mjs` (MOD-01 exige
evidencias y entradas 4-5, no solo existencia), se corrigieron las cifras de README y se
creó la revisión 2 tras la pasada independiente.

## No testables (must-haves)

Ninguno: los 17 must-haves de la v3 son estructurales/documentales o unitarios y se
verificaron aquí con `tools/verify.mjs` y la suite unitaria.

## Resultados de should-haves

| id | resultado | evidencia |
|---|---|---|
| SH-01 | not testable aquí (0/5 verificados) | 185 funciones/17 archivos E2E requieren Chromium real; este teléfono no tiene Chromium Android. Flujo `ci-lienzo.yml` y suite listos. |
| SH-02 | not testable aquí | PWA offline instalada requiere navegador con service worker real; no disponible. |
| SH-03 | not testable aquí | `access.test.js` y `look.test.js` requieren navegador; no ejecutados. |
| SH-04 | not testable aquí | Compilar y probar el APK requiere JDK/Gradle/Android; no disponible en el teléfono. |
| SH-05 | not testable aquí | Capturas lado a lado Paperwall vs Lienzo requieren navegador/escritorio; no realizadas. |

Los `not testable` no se cuentan como `pass`; el operador debe aceptar este residual antes
de considerar `done` el run (ver `PARITY.md`).

## Revisión de ojos frescos

- **Revisor:** subagente `general` con contexto limpio (`ses_d441db12affehBvvQ0moqkbtg3`),
  primera pasada de pre-revisión; luego una segunda pasada independiente registrada en
  `review/3/review-2.md` (con las correcciones ya aplicadas).
- **Pre-revisión (antes de review-1):** re-ejecutó `tools/verify.mjs` (16/16 PASS) y
  `bun test test/unit` (244 pass, 3 skip, 0 fail); verificó de forma independiente LIC-01,
  LIC-02, BLD-01, BLD-02, BND-01, BND-02, SITE-01, BRD-01, BRD-02, PRT-01, PRT-02, WEB-01,
  WEB-02, CI-01, AND-01, UNIT-01 (reproducidos) y disputó MOD-01 (corregido); detectó
  imprecisiones de README (3 skip por `ffmpeg`, 247 pruebas totales, 19 archivos E2E =
  17 `.test.js` + 2 auxiliares, 92 familias/152 woff2, frase de CSP) y se corrigieron.
- **Passes disputados pendientes:** ninguno tras las correcciones y la revisión 2.

Candidatos (comportamientos/riesgos que la checklist v3 no nombra; decide el operador):

- `deploy-lienzo-pages.yml` construye la URL como `https://<owner>.github.io/<repo>/`; si
  el repositorio se llama `<owner>.github.io`, la URL de proyecto sobra. Ajustar el flujo
  o documentar el nombre de repo esperado.
- `share.js` usa el host original de Paperwall como destino cuando `lienzo.html` se abre
  desde `file:` (residual declarado en `PARITY.md`); revisar si el host original cambia.
- La CSP permite en `connect-src` los hosts de extras opcionales aunque estén apagados por
  defecto; README ya no afirma que «bloquea todo lo demás», valorar una CSP más estricta
  en una próxima versión.
- Colisión de ids de checklist: `features.json` usa `BRD-01/02` para tableros y la lista
  v3 usa `BRD-01/02` para marca; solo afecta a trazabilidad documental, no al código.
- El puente `saveBase64` cruza base64 grande por la interfaz JS en exportaciones 3×; riesgo
  de memoria anotado en `DESIGN.md`.
- `tools/verify.mjs` podría validar también cifras de README y el contenido de la última
  entrada del ledger; se endureció MOD-01 para evidencias y entradas 4-5.

## Atacar primero en la próxima iteración

Subir el repositorio a GitHub y ejecutar `ci-lienzo.yml` y `build-lienzo-apk.yml` para
convertir SH-01–SH-05 en resultados reales de navegador y APK; con eso el operador puede
aceptar o rechazar el residual con evidencia ejecutada y no solo estática.

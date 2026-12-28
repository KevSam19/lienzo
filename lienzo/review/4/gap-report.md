# Gap report: iteración 4 (Lienzo v4, 0.9.0 «Studio indigo»)

**Score: 19 / 19 must-haves (100 %)** en la checklist v4 (18 checks estáticos de
`tools/verify.mjs` + UNIT-01 con 257 pruebas unitarias). Δ vs iteración 3: 17/17 must → 19/19
(se añaden V4-01 identidad y V4-02 funciones; UNIT-01 pasa de 247 a 257 pruebas).
**Should-haves: 3 / 5 pass en CI (SH-01, SH-02, SH-03); SH-04 parcial; SH-05 pendiente**. Checklist: v4
(19 must, 5 should, 4 out), extensión de la v3 aprobada el 2026-12-28. Build: árbol
`lienzo/` sin commit git; hashes en `review/4/build.txt` y `review/4/static-checks.txt`.
Evidencia: `review/4/`.

## Regresiones (arreglar antes de trabajo nuevo)

Ninguna en los checks estáticos ni en la suite unitaria (254 pass / 3 skip / 0 fail).
Las restricciones E2E heredadas (`look`, `access`, `languages`, `designs`) se revisaron por
inspección y no muestran incompatibilidades, pero no se ejecutó Chromium aquí.

## Must-haves que fallan, por severidad

Ninguno en la revisión final. Durante la preparación se actualizaron BLD-02 (90 → 92
módulos), BRD-01 (3 URL de atribución → 2, por el host propio en `share.js`) y MOD-01
(evidencias `review/4/` y entradas 9–10 del ledger) antes de la revisión 1.

## No testables (must-haves)

Ninguno: los 19 must-haves son estructurales/documentales/unitarios y se verificaron aquí
con `tools/verify.mjs` y la suite unitaria.

## Resultados de should-haves

| id | resultado | evidencia |
|---|---|---|
| SH-01 | pass en CI | 222/222 E2E en Chromium real, 0 fallos, 0 omitidas (run 52280624957); unitarias 254/3/0 (257) |
| SH-02 | pass en CI | APP-06 (PWA instalable y offline tras la primera visita) en verde (run 52280624957) |
| SH-03 | pass en CI | access.test.js + look.test.js en verde con la interfaz v4 (run 52280624957) |
| SH-04 | parcial | APK v4 compila en CI (run 52280625009, artifact lienzo-apk 10.794.845 B); falta probar el guardado en Galería/Descargas en teléfono |
| SH-05 | pendiente | comparación visual lado a lado manual/escritorio; no realizada |

Los `parcial`/`pendiente` no se cuentan como `pass`; evidencia en `review/4/github-publish.txt`.
El operador decide si acepta el residual (ver `PARITY.md`).

## Revisión de ojos frescos

- **Revisor:** subagente `general` con contexto limpio (`ses_d43c029afffehpFtB8ga9wNj6E`),
  que ejecutó `tools/verify.mjs` y `bun test test/unit/*.test.js` por su cuenta y escribió
  de forma independiente `review/4/review-2.md` sin tocar otros archivos.
- **Resultado de la pasada independiente:** **18/19 must** (17/18 checks; MOD-01 falló
  porque `README.md` decía «v3» pero no «iteración 3»; la aserción estaba enmascarada
  antes de existir `review-2.md`). Registró además tres disputas documentales: «35 claves
  nuevas» i18n eran **33** (1026 vs 993 claves; 18 textos existentes cambiados), faltaban
  `review/4/static-checks.txt` y `review/4/handover.sha256` citados en docs, y precisión
  menor sobre las 2 URL de atribución (son al repositorio, no al sitio).
- **Correcciones aplicadas tras la revisión 2 (Entry 11):** `README.md` menciona «La v3
  (iteración 3)» y las 33 claves; `DESIGN.md`, plan, notas y review-1 dicen 33 claves y
  precisan «repositorio original»; se generaron `static-checks.txt` (18/18 PASS) y
  `handover.sha256`; este gap-report y `score.txt` se actualizaron. `review-2.md` se
  conserva intacto como registro de la pasada independiente.
- **Passes disputados pendientes:** ninguno tras las correcciones; `tools/verify.mjs`
  final **18/18 PASS** y unitarias 254 pass / 3 skip / 0 fail.

## Candidatos (riesgos que la checklist v4 no nombra; decide el operador)

- El APK v4 compila en CI; falta instalarlo y probar el guardado en un teléfono real.
- El popover de acento y el diálogo de paleta de comandos pasaron `access.test.js` y
  `look.test.js` en CI (run 52280624957); la revisión visual manual (SH-05) sigue pendiente.
- Los iconos PNG se rasterizan con SDF propio; conviene revisarlos a ojo en CI/escritorio.
- El acento y el idioma se aplican con `localStorage` rápido + IndexedDB; un navegador con
  almacenamiento bloqueado cae al valor por defecto sin romper.
- La paleta de comandos usa el mismo patrón de `dialog()` de `ui.js`; si se añadieran
  comandos con confirmación asíncrona, revisar el cierre del diálogo.

## Atacar primero en la próxima iteración

Probar el APK v4 en un teléfono (instalar y guardar en Galería/Descargas) y hacer la
comparación visual manual (SH-05); el resto de should-haves ya pasó en CI.

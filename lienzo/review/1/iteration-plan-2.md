# Iteration plan: 2

From gap report 1. Score now: 8 / 20 must-haves (40 %), 12 not testables. Budget remaining:
sin presupuesto de runtime en este entorno (el operador decide cuándo ejecutar en CI/teléfono).
Recall: `references/parity-checklist.md`, `review.md`, `fix-recipes.md` y `learning-loop.md`
revisados; nada de ejecuciones anteriores (primer run).

| order | gap ids | severity | change planned | checks that should flip | regression set to re-run |
|---|---|---|---|---|---|
| 1 | AND-01, CI-01 | blocks use | Publicar el repo en GitHub, ejecutar `build-lienzo-apk` y descargar `lienzo-apk` (o `gradle -p lienzo assembleDebug`); corregir lo que falle de Gradle/Android | AND-01 | BLD-01, CI-01 |
| 2 | DIA-01, TPL-01, TXT-01, SHP-01, IMG-01, LAY-01, PAGE-01, HIST-01 | blocks use | Abrir la app (APK o `web/index.html`/Pages), ejecutar Diagnóstico (15 checks) y corregir fallos | DIA-01 y los checks de runtime | LIC-01, OFF-01, PRIV-01, SAFE-01, SW-01 |
| 3 | HOME-01, EXP-01, EXP-02 | blocks use | Probar Inicio, exportar PNG/JPG/WebP y JSON, reimportar y comparar | HOME-01, EXP-01, EXP-02 | FREE-01, SAFE-01 |
| 4 | SH-01..SH-04 | should | Probar compartir, PWA offline, pegar/soltar imagen y paleta | SH-01..04 | SH-05 |
| 5 | candidatos (ojos frescos) | scope | Operador decide qué candidatos pasan a must/should/out antes de firmar la v1 | — | — |

Not in this batch, and why: candidatos de ojos frescos (necesitan decisión de alcance del
operador); CSP (puede romper `file://` sin runtime donde probar); rediseño de recursos/historial
(no es fallo demostrado, es mejora).

Stops to watch: si la compilación Android exige dependencias no disponibles, usar CI; si el
operador no puede ejecutar runtime, el run se cierra honestamente con 8/20 y los 12 no testables.

## Nota de proceso

La checklist v1 se redactó al final de la construcción, no antes; el operador debe firmarla o
corregirla. Para la próxima iteración, firmar la checklist (y asignar tiers a los candidatos)
antes de tocar código.

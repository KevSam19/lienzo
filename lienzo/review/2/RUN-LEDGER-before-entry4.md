# Run ledger: Lienzo

Append-only. Each entry starts with `prev:` and the SHA-256 of this file as it stood before the
entry (`prev: genesis` for entry 1). Never edit a past entry; add a correcting one.

## Entry 1
prev: genesis
intake: objetivo = app de diseño gráfico original, gratuita y mejorada (tipo Canva). Sin artefacto original proporcionado: no se examinó ningún binario, paquete, código ni recurso de Canva; referencia = comportamiento público observado de editores de diseño. Autoridad: el operador lo pidió en el chat; sin aprobador independiente (puerta adaptada: clean-room estricto). Fecha: 2026-12-28; caducidad: fin de la sesión. Contacto de seguridad: no aplica. Propósito: PWA offline + envoltorio Android. Límite: puede reutilizarse el comportamiento observado y especificaciones públicas; NO código, plantillas, fuentes, iconos, recursos ni marcas de Canva. Modo: estático (sin objetivo ejecutable). `$W`: no aplica (no hay original). `$B`: `/data/user/0/com.androidcode.app/files/workspace/lienzo` (sin repositorio git). Presupuesto: una sesión, iteración 1 de construcción + revisión; parada: sin runtime/navegador/Java/Gradle/ADB/Termux RUN_COMMAND en el host.
skill: reverse-engineer-anything-self-learning-loop 1.0.1, SKILL.md SHA-256 9a04075a36586e5147f7cb1e43a2e75ab7405a7704f3327a6f7053b1484bb3be
examination: sin preflight de artefacto (no hay original). Inventario de comportamiento de editores de diseño: inicio con tamaños/plantillas/proyectos, edición de texto/formas/imágenes, capas, páginas, historial, exportación PNG/JPG/WebP, proyecto JSON, autoguardado local. Analista: agente. Host: Samsung SM-A566E, Android 17 (SDK 37), shell toybox; sin navegador, Node, Python, Java, Gradle ni ADB.
checklist: v1 redactada al cierre de la construcción (desviación de proceso: debió ser antes), **sin firma del operador**, 20 must-haves, 5 should-haves, 5 out-of-scope.

## Entry 2: iteration 1
prev: b1f7a0b911752821a13ba21f2591229a1e17cfe91e2461fffecd4bbc3ec1792b
plan: no hubo plan previo a la construcción (desviación de proceso); siguiente plan en `review/1/iteration-plan-2.md`. changes: build inicial en `lienzo/` sin commits (no hay repo git); digests en `review/1/static-checks.txt`; correcciones de la revisión: `model.js` (colores/fondo con reserva segura, topes 100 páginas / 2000 elementos / letra 4–1200), textos de límites técnicos en README/index.html/DESIGN y conteo 15 checks del Diagnóstico.
score: n/a → 8 / 20 must-haves (40 %); should-haves 1 / 5; regressions: ninguna; moved by: 8 estructurales verificados estáticamente (LIC-01, OFF-01, FREE-01, PRIV-01, SAFE-01, BLD-01, CI-01, SW-01) y SH-05; did not move: 12 must-haves de comportamiento no testables (HOME-01, TPL-01, TXT-01, SHP-01, IMG-01, LAY-01, PAGE-01, HIST-01, EXP-01, EXP-02, AND-01, DIA-01) y 4 should-haves; ojos frescos: subagente `explore` re-ejecutó 7 passes y halló SAFE-01 sobreafirmado (corregido) + 9 candidatos listados en `review/1/gap-report.md`; evidencia en `review/1/`.
lessons: agent staged `references/parity-checklist.md`: "Separate structural from behavioural checklist items; never pass behaviour from source reading" (`475258fb076629722966e71dd760658d77737598ec552485741698ee2d8f4419` → `68fc20917bdf327d88e7185cd6de558a651e5fc4caf70c047ac33e351501e159`, patch `fca158e06adc367d2fc5360fb5114945cdf814023cb6be805694715623d223eb`); agent staged `references/review.md`: "Static pre-review: dead chrome controls, precache list diff, structural passes only" (`41cd6ea8beab67c968029087bdd0fcbf5cdb9197ca9867ee2cb97b70db640f19` → `f324c3cf66baef6604f5198080c9a72d528822b026b20476997f0de059341a9c`, patch `3afb5eeb2d9ec7c9101fdaaba0f8c949e8f8a792c72e1bce41302d870acefd40`); agent staged `references/fix-recipes.md`: "Resolve build-time copy source from rootProject and destination from module layout; hook before preBuild" (`69c7a0f951ed7f67fcd6f8a44e1f8127022c38751942e680df1e9130db55c13d` → `1bc0b0fdb1d60e42d08622c4d7aa44d7e13764c74588d150aa1c7549a4ded93a`, patch `1c5455191e51144264144804147f309a73f7fe1b1e371013a94c16545827370d`); index in `_staging/README.md`; none applied. stops: runtime ausente; hace falta ejecutar CI (`lienzo-apk`) y Diagnóstico en dispositivo.

## Entry 3: close
prev: f541a16888f60761afe59fa630a67f9b0d35af0fd187a734f3f9a2667cc99797
done: no — score honesto 8 / 20 must-haves (40 %), should-haves 1 / 5; 12 must-haves de comportamiento quedan `not testable` y la checklist v1 sigue sin firma del operador. No se declara 100 %. Residual aceptado: pendiente del operador. Lo que falta: ejecutar CI/APK y Diagnóstico en dispositivo/navegador (ver `review/1/iteration-plan-2.md`).
cleanup: ninguna extracción ni archivo con secretos que borrar; sin procesos vivos; no se modificó el proyecto de widgets de la raíz ni la carpeta de la skill; los 3 parches quedan en `_staging/` sin aplicar. data-handling: no se procesaron datos del objetivo (no había original); confirmación del operador pendiente.
hand-over set:
- README.md: b33a95725871d5bce03ca8c9690bdd7a4d0171b529810e26139a1ff13d75874c
- DESIGN.md: ebe2f2b41bc03f07acacaae19bfc745df07ac977c7eaf3bd0efd4e656bcf2c61
- PARITY.md: 4f81603805a1102eec74d22d6136c027355733fb1914995fcbaf84e27ed89f92
- review/1/gap-report.md: e384dab23957a7edfbef34f9f4396503cb421f849e9b5b1fc8087c411477cd5f
- review/1/iteration-plan-2.md: 26d1c5c927678a218336a5e3905336b45ee32cdceed64ba1c66cc12d40d37bac
- review/1/score.txt: c16d0bae6295aa92b4cc7d9a4d0a694dde388b1c87d0e7d306b45a0d8b2717db
- review/1/static-checks.txt: ca779dbb5ed1720c9b6687fe108befd6a1141fba77d9856981d335554aa84af2
- review/1/static-review.md: c3934f54f7d730b3134ddca8b8babe62d613a448a76a920823e3094f825d3dab
- _staging/README.md: 5223af9438a6afa874e51c0ed597b1e4c7657aa70bbf993eb208bef2e6eb238d
- _staging/01-parity-checklist-static-vs-runtime.patch: fca158e06adc367d2fc5360fb5114945cdf814023cb6be805694715623d223eb
- _staging/02-review-static-pre-review.patch: 3afb5eeb2d9ec7c9101fdaaba0f8c949e8f8a792c72e1bce41302d870acefd40
- _staging/03-fix-recipes-build-asset-copy-paths.patch: 1c5455191e51144264144804147f309a73f7fe1b1e371013a94c16545827370d
- web/ (árbol, 12 archivos): 32c21bffa830e9d7dedb4ac748f457d1f42611e72ab7dba83ec41161faf6f9a7

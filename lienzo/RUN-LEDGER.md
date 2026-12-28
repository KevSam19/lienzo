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

## Entry 4: intake y checklist v3 (iteración 3)
prev: 214d3d9b2019ef4fd9cfdd1644f6e0eaadcd3281294c66fa79ad1add32b59cb2
intake: objetivo = Paperwall 0.8.1 (rama main), archivo `paperwall-main.tar.gz`, SHA-256 `3d094911afdcaac9bab695012339d3dcf827ad5831af19ae9f0a5019498f083c`, copiado a `$W/original/paperwall-main` (fuera del workspace). Autoridad: licencia MIT de Paperwall (© 2026 Manohar); plantillas/iconos propios/pegatinas CC0 1.0; fuentes OFL 1.1/Apache 2.0; Lucide ISC/MIT; el operador aprobó en el chat el 2026-12-28 «Base MIT + paridad total» y «En lienzo/web, marca Lienzo». Aprobador: el operador (no independiente; puerta adaptada registrada). Referencia: conversación del 2026-12-28; caducidad: fin de sesión; contacto de seguridad: no aplica. Propósito: PWA offline + envoltorio Android `lienzo/web` con marca Lienzo. Límite: se puede reutilizar el código, plantillas, iconos, fuentes y pruebas de Paperwall bajo sus licencias conservando aviso MIT, CC0 y atribución; NO se reutiliza la marca Paperwall/Canva como identidad propia ni se accede a backends del vendedor. Modo: estático (sin ejecutar el original). `$W` = `/data/user/0/com.androidcode.app/cache/tmp/pw-work`; `$B` = `/data/data/com.androidcode.app/files/workspace/lienzo` (sin repositorio git). Presupuesto: una sesión; parada: runtime de navegador/Android ausente en el teléfono, autorización retirada o residual no aceptado.
skill: reverse-engineer-anything-self-learning-loop 1.0.1, SKILL.md SHA-256 9a04075a36586e5147f7cb1e43a2e75ab7405a7704f3327a6f7053b1484bb3be
examination: examen estático de Paperwall 0.8.1 en `$W/original/paperwall-main`: 90 módulos, 185 funciones en 17 áreas (`features.json`), 17 archivos E2E `.test.js` con 222 `test()`, 92 familias/152 `woff2` con 92 `.LICENSE.txt`, 9 idiomas, 397 plantillas, 1956 iconos, 198 pegatinas. Suite unitaria original 244 pass + 3 skip. Analista: agente. Host: Samsung SM-A566E, Android 17 (SDK 37), shell toybox; motor Bun 1.4.4 embebido en AndroidCode para build/pruebas; sin Chromium Android, JDK/Gradle ni ADB/Termux.
checklist: v3 **aprobada por el operador en el chat el 2026-12-28**, 17 must-haves (delta de Lienzo y paridad estructural), 5 should-haves (E2E/PWA/a11y/APK/comparación visual, no testables aquí), 4 out-of-scope. Motivo de versión: sustituye la v2 (recreación a ciegas, 20 must, 8/20) tras aprobar la base MIT con paridad total y salida `lienzo/web`.
evidence-status: `review/3/` con 16 comprobaciones estáticas y 244 pruebas unitarias; E2E/APK quedan `not testable` aquí.

## Entry 5: iteración 3
prev: c7e6d650b12d2a6eb40434898d7aa15ca3c581e94d705b4343ba5210820de9d9
plan: `review/3/iteration-plan-3.md` (cambio de enfoque aprobado por el operador: base MIT + paridad total, marca Lienzo, salida `lienzo/web`; 6 bloques de trabajo: licencia/copias, build/seguridad/URL, marca, paridad/pruebas, Android/CI, documentación).
changes: copiados `src/`, `assets/`, `scripts/`, `test/`, `features.json`, `package.json` y `package-lock.json` de Paperwall 0.8.1 a `lienzo/`; `scripts/build.mjs` y `serve.mjs` escriben en `web/`; archivo único `web/lienzo.html`; rebranding `Paperwall→Lienzo`/`paperwall→lienzo`/`PAPERWALL→LIENZO` en código, manifiesto, SW, textos de 9 idiomas y pruebas, protegiendo banner, URL de atribución y fixture QR dorado; `LIENZO_SITE_URL` para `og:url`/`og:image` con default local; banner MIT y copia de `LICENSE`, `CREDITS.md`, licencias de fuentes y Lucide en `web/`; puente `LienzoAndroid.saveBase64` en `src/app/ui.js`; `syncWeb` en `app/build.gradle.kts` desde `web/` a `assets/www`; nuevos `ci-lienzo.yml`, `deploy-lienzo-pages.yml` actualizado y `build-lienzo-apk.yml` con `gradle -p lienzo`; `tools/verify.mjs` (16 comprobaciones, endurecido MOD-01); docs `LICENSE`, `CREDITS.md`, `README.md`, `PARITY.md` v3, `DESIGN.md` iteración 3; archivo v2 archivado en `_archive/web-v2.tar.gz` y `review/2/`.
score: 8/20 (v2, recreación a ciegas, lista distinta) → **17/17 must-haves v3** en `review/3/review-1.md`; `review/3/review-2.md` de ojos frescos pendiente al anotar esta entrada (se registra en Entry 6). Should-haves: 0/5 verificados aquí, 5/5 `not testable` (SH-01..SH-05); no cuentan como pass. Unitarias: 244 pass, 3 skip, 0 fail (247, 14 archivos). Regresiones: ninguna.
moved by: LIC-01/02 (MIT/atribución/licencias), BLD-01/02 (build 90 módulos, 152 woff2), BND-01/02 (CSP con hashes y archivo único), SITE-01 (default y override de `LIENZO_SITE_URL` restaurado), BRD-01/02 (Lienzo en 9 idiomas, Paperwall solo banner + 3 URL), PRT-01/02 (185 funciones/17 áreas, 17 `.test.js`/222 test), WEB-01/02 (SW/servidor), CI-01 (flujos unit+E2E, Pages y APK), AND-01 (puente y `syncWeb`), MOD-01 (docs/evidencias/ledger), UNIT-01 (244/3/0).
did not move: SH-01 (E2E Chromium real), SH-02 (PWA offline instalada), SH-03 (accesibilidad/look), SH-04 (compilación y prueba del APK), SH-05 (comparación visual lado a lado): `not testable` en este teléfono; requieren CI/escritorio/Android.
fresh eyes: subagente `general` con contexto limpio re-ejecutó verify y unit, revisó muestra de áreas y detectó en pre-revisión **MOD-01 disputado** (faltaban entradas 4-5 del ledger y `review-2.md` citado en PARITY/DESIGN) e imprecisiones menores de README; corregidos antes de la revisión 1 (ledger 4-5, `tools/verify.mjs` MOD-01, README con 247/244/3, 92 familias/152 woff2, 17 `.test.js`+2 auxiliares, 3 skip por `ffmpeg`, CSP solo hosts declarados). Candidatos anotados en `review/3/gap-report.md` (sin cambio de alcance).
lessons: agent staged `references/fix-recipes.md`: «Make a rebrand a scoped, tested transformation» (antes `69c7a0f951ed7f67fcd6f8a44e1f8127022c38751942e680df1e9130db55c13d` → solo parche `2af3f8c81c70cd58675a9342f264bf896559afb1444b6b5b9246806780510c5c`, acumulado 03+04 `ad8c9ca2682d575bafc23b0fbca57deec7aebede9389fe9d6be47f470cdd0302`, patch `ebec1033ed1f8af861f06ff28751affaa001b78b39bf3f9065da7fb107fc8ab3`); agent staged `references/review.md`: «Verify a configurable build value by building twice: override, then default» (antes `41cd6ea8beab67c968029087bdd0fcbf5cdb9197ca9867ee2cb97b70db640f19` → solo `437f99904c4713d2f71806e971d54123fb4c2e1956da68dbea8a5351f7d0f0a9`, acumulado 02+05 `06647fa531888573e33a839e8b1a854df2845115e56362c9391cc386ab002f14`, patch `def9d084f68af6a411ff3cca225de0e673596a36a581dc15890f2ded0817df94`); agent staged `references/parity-checklist.md`: «An evidence path is a file that exists, not a promise» (antes `475258fb076629722966e71dd760658d77737598ec552485741698ee2d8f4419` → solo `ab73abbb0802887bf31dfe0bbf40ff2e0e7e4cf4dcc37ef9cb9f55b9a0ba1c8d`, acumulado 01+06 `f91d2777a289fc159af1202fdc7b8fd4229258757b42fe26169dde656913e8ce`, patch `a1931a2d020e2959d7fd4925a009d3cd47ffdfc3c7e83675846ea1efebf0c6ce`); índice en `_staging/README.md`; probados en copia temporal, ninguno aplicado a la skill.
stops: runtime de navegador/Android y JDK/Gradle ausentes en el teléfono → E2E, PWA runtime, accesibilidad, APK y comparación visual quedan `not testable`; aceptación del residual por el operador pendiente.

## Entry 6: close
prev: f285ec61f83c21c77feb345802c93e92fc550d8529727e55ce241b5db7029d58
done: **no en sentido estricto todavía** — los 17 must-haves de la checklist v3 pasan en dos revisiones consecutivas (`review/3/review-1.md` y `review/3/review-2.md`, esta última de ojos frescos independientes; 16/16 checks estáticos + 244/3/0 unitarias), pero la definición de `done` de `PARITY.md` exige además que el operador acepte el residual. Residual: SH-01..SH-05 (E2E Chromium real de 185 funciones, PWA offline instalada, accesibilidad/look, compilación+prueba del APK, comparación visual lado a lado) quedan **not testable aquí** (0/5 verificados, 5/5 not testable); requieren CI/GitHub Actions o escritorio/Android. `review/3/static-checks.txt` se regeneró tras `review-2` con el verificador endurecido (BND-02 «152 fuentes (92 familias)», MOD-01 coherente) y da 16/16 PASS; `review/3/unit-tests.txt` regenerado (244 pass, 3 skip, 0 fail). Observaciones no bloqueantes de `review-2` y candidatos en `review/3/gap-report.md`: URL de Pages si el repo es `<owner>.github.io`, host de compartir de `share.js` desde `file:`, CSP de hosts opcionales, colisión documental de ids `BRD-01/02`, memoria del puente `saveBase64` en 3×. Siguiente paso: subir el repo a GitHub y ejecutar CI/APK para convertir SH-01..SH-05 en resultados reales.
cleanup: eliminados `lienzo/node_modules` (13 MB, instalado solo para intentar Playwright), `test-results`/`playwright-report` (no existían), `_fix.awk` temporal de la raíz del workspace, y los temporales de trabajo `$W/staging-build`, `$W/staging-apply-test`, `cache/tmp/pw-browsers`, `cache/tmp/build-default.txt`, `cache/tmp/site-url-check.txt`; se conservaron `$W/original/paperwall-main` y el tarball original (SHA-256 `3d094911afdcaac9bab695012339d3dcf827ad5831af19ae9f0a5019498f083c`), el ledger, la checklist y el build `lienzo/`. Sin procesos vivos. No se tocaron los widgets de la raíz (`widgets.html`, `app/`, gradle de la raíz) ni la carpeta de la skill; las 6 lecciones quedan solo en `_staging/` sin aplicar. data-handling: el objetivo era código y recursos públicos MIT/CC0/OFL/Apache sin datos personales ni secretos; no se procesaron datos regulados; confirmación del operador pendiente junto con la aceptación del residual.
hand-over set (SHA-256; árbol = sha256 de la salida ordenada de `sha256sum` de todos sus archivos):
- LICENSE: ce29a62030ea871e47835ba5426b25acb1976229fb4ad5d2a5343a9bc3a5f8f2
- CREDITS.md: ab0062e4efacdd2d76dabb07fb68649a8a6f6323545ca5b59c8a3eb168866001
- README.md: 7cb78dbf3ffed7117822480d148ec2315fc4fe1a747471f3696f529e67aca704
- DESIGN.md: 29fcd4d5b95bbbae22a5a92209b7f233cd849e8d14168d77329823f6dce3e64c
- PARITY.md: eaaa2377bf015c4ee789a558a19152657267f032e6bd9333e57ceedad42d2332
- features.json: 56b249649d33775299b2fde5ac103593f27ffd9b3a94bc2552d0e19ba99b8cda
- package.json: d872c49d8bcd0531d9c178f2f5c5c536446d6c1db92173ba0b0e2cb86a38f5a5
- package-lock.json: 22591faf4c8f8bc3bd67b45ded83d393f50042f13e72afc61a681eca0b4a0494
- build.gradle.kts: 48f7c9d13c50fa379dce0a2b7c028bcffe60d428eada35b12cfb8af28b31c962
- settings.gradle.kts: 03d2b5c1816cda0c689e283a22b4eac129302bd795fe473ff60e29faeabbb6be
- gradle.properties: 5ff4359bb22b9436ec644207f9240f4e47b9a733fe03ba402c77944a05283574
- tools/verify.mjs: 64202ed5afb77d422122d5606cb5777d1f1ba4c2622404f06f54a8afc5fdd8f0
- review/3/iteration-plan-3.md: 05f4e2e90a85633bd54b89bf3e5c3068bb3d662b7a2a27e5ff448767a8d385e9
- review/3/iteration-notes.md: b50f9c8b1e9fc0df01aa65f67d560ae32f0c346556cd9c946c673095181604df
- review/3/gap-report.md: 6f15ab7591921333e66c58fae8938f2cc57ba2a0deab3484177e1bf1babe9aa4
- review/3/review-1.md: 6cff78821e293679a810ce34434d6a732838c3700ddf6e46e3b3884b05c7d7dd
- review/3/review-2.md: 1bf272a6b536f2615b4184d4382cb4ef01523558c746084b40604941f3d559dc
- review/3/score.txt: 603bd0dbef107ac8471726f764a650dcf35393889c43d64e426701ead458aacf
- review/3/static-checks.txt: ac4b7be5291caf5340c03874ee0f34f6a8fbbf18d55bc9419fb2a22d0ed65577
- review/3/unit-tests.txt: 13458812dacc4e1e0720b3538eb58b759591764d98c81ccef77b99f20c68a9af
- review/3/build.txt: 0936b36ef47b2cb5268c8522163e0e9272e51fd99f888a39512a07ca208707a0
- review/3/site-url-check.txt: bc169f59d3eb60d3bfb469d1f5020f940b10defdeb6b675d333ab2ebc68e3c31
- _staging/README.md: aeab144a73c4b441d777c946ce76110cd4098b1fd6ff8f7c1cc2972155d190bd
- _staging/01-parity-checklist-static-vs-runtime.patch: fca158e06adc367d2fc5360fb5114945cdf814023cb6be805694715623d223eb
- _staging/02-review-static-pre-review.patch: 3afb5eeb2d9ec7c9101fdaaba0f8c949e8f8a792c72e1bce41302d870acefd40
- _staging/03-fix-recipes-build-asset-copy-paths.patch: 1c5455191e51144264144804147f309a73f7fe1b1e371013a94c16545827370d
- _staging/04-fix-recipes-rebrand-scoped-rename.patch: ebec1033ed1f8af861f06ff28751affaa001b78b39bf3f9065da7fb107fc8ab3
- _staging/05-review-configurable-build-value.patch: def9d084f68af6a411ff3cca225de0e673596a36a581dc15890f2ded0817df94
- _staging/06-parity-checklist-evidence-path-exists.patch: a1931a2d020e2959d7fd4925a009d3cd47ffdfc3c7e83675846ea1efebf0c6ce
- web/ (árbol, 255 archivos): 5d484c10bf4ec803197221ea94e3cad84cee1e78ab235fe385a0a7c93044134f
- src/ (árbol, 93 archivos): dd153b111e3ac68b1a981dbe004174702ca0c99510327abc93bc6fa1c7bf991e
- scripts/ (árbol, 8 archivos): 6e083008d08443146563dad3fd33c5090382651505c70a1ec929f21dca274dc3
- test/ (árbol, 38 archivos): 7b88b3d95585a7f9bdc1c8d59b08cb6721fb678505d374db6550ccd6464b6b51
- assets/ (árbol, 250 archivos): f2fae223f88e803f4c9eff95f329e4c6ee2e1310ca1dd65655631c5f5de0a95c
- app/ (árbol, 9 archivos): 85e91d85f7e16656b05437531db8598191b06bca774f06b81932369738c64ea6
- ../.github/workflows/ (árbol, 4 archivos): 4a8ae80a1a0a47d4af293e4eb8a4bb34fea25c1917b34bffc7439a3f85e1c152

## Entry 7: aceptación del residual y cierre
prev: c45db8ad56f8bc56188df8ddae696dd0c9d7bfdc09887c3bcc181892a29c7304
done: **sí** — el operador respondió «acepto el residual» en el chat el 2026-12-28; aceptados los 5 should-haves `not testable` aquí (SH-01 E2E en Chromium real, SH-02 PWA offline instalada, SH-03 accesibilidad/look, SH-04 compilación+prueba del APK, SH-05 comparación visual lado a lado; 0/5 verificados localmente, 5/5 not testable). Con los 17/17 must-haves en dos revisiones consecutivas (`review/3/review-1.md`, `review/3/review-2.md`) se cumple la definición de `done` de PARITY.md v3. No se declara paridad funcional verificada en navegador real: el residual aceptado queda pendiente de ejecución en CI/escritorio/Android si el operador sube el repo a GitHub.
changes: estado de cierre actualizado en `PARITY.md` (SHA-256 `a1fe583903215c49dae5b9c6981208ed0354a7dad1f704f4c6a12614d3905558`, antes `eaaa2377bf015c4ee789a558a19152657267f032e6bd9333e57ceedad42d2332`) y `review/3/score.txt` (SHA-256 `bee92156cf73efd9f416b764660b8f4d1b120367e0a1bc3ffa191f019c9c4be7`, antes `603bd0dbef107ac8471726f764a650dcf35393889c43d64e426701ead458aacf`); el resto de artefactos de la iteración no cambia. Comprobación final de `tools/verify.mjs`: 16/16 PASS.
cleanup: sin temporales nuevos; se mantiene la limpieza registrada en Entry 6.
hand-over: hashes actualizados en `review/3/handover.sha256` (incluye el hash final de este ledger).

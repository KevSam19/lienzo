# Lecciones en cola (staging) — NO aplicadas

Cambios propuestos para las referencias de la skill
`reverse-engineer-anything-self-learning-loop` (v1.0.1, `SKILL.md` SHA-256
`9a04075a36586e5147f7cb1e43a2e75ab7405a7704f3327a6f7053b1484bb3be`). Ninguno se ha aplicado a
la carpeta de la skill; requieren aprobación del operador. Los parches son `diff -u` puros
aplicables con `patch -p1 -d <carpeta-de-la-skill>` (o `patch -p1 -i archivo.patch` dentro de
la carpeta de la skill) o copiando el texto nuevo a mano.

| # | parche | destino | gist | sha256 del parche |
|---|---|---|---|---|
| 1 | `01-parity-checklist-static-vs-runtime.patch` | `references/parity-checklist.md` | Separar ítems estructurales de comportamiento; nunca dar `pass` a comportamiento leyendo código | `fca158e0…23eb` |
| 2 | `02-review-static-pre-review.patch` | `references/review.md` | Pre-revisión estática: controles de UI muertos, lista de precache, solo `pass` estructurales | `3afb5eeb…fd40` |
| 3 | `03-fix-recipes-build-asset-copy-paths.patch` | `references/fix-recipes.md` | Copia de assets en build: origen desde `rootProject`, destino desde el módulo, dependencia antes de `preBuild` | `1c545519…370d` |
| 4 | `04-fix-recipes-rebrand-scoped-rename.patch` | `references/fix-recipes.md` | Rebranding con licencia: excluir avisos de atribución y fixtures dorados del reemplazo global; contar el nombre original en el artefacto | `ebec1033…8ab3` |
| 5 | `05-review-configurable-build-value.patch` | `references/review.md` | Valor configurable de build: compilar con override y comprobar el artefacto; recompilar por defecto y comparar el hash | `def9d084…f94` |
| 6 | `06-parity-checklist-evidence-path-exists.patch` | `references/parity-checklist.md` | Ruta de evidencia = archivo existente no vacío antes de marcar `pass`; una cita a un informe no escrito es pass disputado | `a1931a2d…c6ce` |

## Hashes completos

Hashes SHA-256 de los archivos de referencia **originales** (antes de cualquier parche):

- `references/parity-checklist.md`: `475258fb076629722966e71dd760658d77737598ec552485741698ee2d8f4419`
- `references/review.md`: `41cd6ea8beab67c968029087bdd0fcbf5cdb9197ca9867ee2cb97b70db640f19`
- `references/fix-recipes.md`: `69c7a0f951ed7f67fcd6f8a44e1f8127022c38751942e680df1e9130db55c13d`

Hash si se aplica **solo ese parche** sobre el archivo original:

- Parche 01 → `68fc20917bdf327d88e7185cd6de558a651e5fc4caf70c047ac33e351501e159`
- Parche 02 → `f324c3cf66baef6604f5198080c9a72d528822b026b20476997f0de059341a9c`
- Parche 03 → `1bc0b0fdb1d60e42d08622c4d7aa44d7e13764c74588d150aa1c7549a4ded93a`
- Parche 04 → `2af3f8c81c70cd58675a9342f264bf896559afb1444b6b5b9246806780510c5c`
- Parche 05 → `437f99904c4713d2f71806e971d54123fb4c2e1956da68dbea8a5351f7d0f0a9`
- Parche 06 → `ab73abbb0802887bf31dfe0bbf40ff2e0e7e4cf4dcc37ef9cb9f55b9a0ba1c8d`

Hashes **acumulados** si se aplican 01→06 en orden (probado en copia temporal con
`patch -p1 -i`; la carpeta de la skill no se tocó):

- `references/parity-checklist.md` (01+06): `f91d2777a289fc159af1202fdc7b8fd4229258757b42fe26169dde656913e8ce`
- `references/review.md` (02+05): `06647fa531888573e33a839e8b1a854df2845115e56362c9391cc386ab002f14`
- `references/fix-recipes.md` (03+04): `ad8c9ca2682d575bafc23b0fbca57deec7aebede9389fe9d6be47f470cdd0302`

Hashes de los parches:

- `01` `fca158e06adc367d2fc5360fb5114945cdf814023cb6be805694715623d223eb`
- `02` `3afb5eeb2d9ec7c9101fdaaba0f8c949e8f8a792c72e1bce41302d870acefd40`
- `03` `1c5455191e51144264144804147f309a73f7fe1b1e371013a94c16545827370d`
- `04` `ebec1033ed1f8af861f06ff28751affaa001b78b39bf3f9065da7fb107fc8ab3`
- `05` `def9d084f68af6a411ff3cca225de0e673596a36a581dc15890f2ded0817df94`
- `06` `a1931a2d020e2959d7fd4925a009d3cd47ffdfc3c7e83675846ea1efebf0c6ce`

## Racional de cada lección

1. **Checklist**: el run marcó 8 ítems estructurales como `pass` con grep/inspección y 12 de
   comportamiento como `not testable`; la regla evita inflar la puntuación leyendo código.
2. **Revisión**: la pasada de ojos frescos encontró un sanitizador de color sobreafirmado y
   controles cuyo contenido dependía de una búsqueda; la pre-revisión estática convierte esas
   comprobaciones baratas en procedimiento antes de buscar un dispositivo.
3. **Fix recipe**: el `build.gradle.kts` copiaba `../web` (relativo al módulo) cuando `web/`
   está en la raíz del wrapper; resolver origen y destino con bases explícitas y enganchar
   `syncWeb` a `preBuild` evita empaquetar assets vacíos.
4. **Fix recipe / licencia**: al adaptar una base MIT con reemplazo global de marca, las URL
   de atribución y los fixtures dorados (entradas de prueba) se contaminan o se borran; el
   procedimiento los excluye y comprueba el conteo esperado del nombre original.
5. **Revisión / build configurable**: un valor que entra por variable de entorno (URL de
   sitio, versión, bandera) puede parecer correcto leyendo el script; compilar con override,
   verificar el artefacto, recompilar por defecto y comparar el hash lo demuestra y deja el
   build por defecto en la entrega.
6. **Checklist / evidencia**: una revisión que cita `review/2.md` o el ledger antes de que
   existan es un pass sobreafirmado; la regla exige abrir el archivo de evidencia antes de
   puntuar.

Ninguna lección contiene texto del objetivo, secretos, datos personales ni nombres de producto;
se pueden revisar y aplicar o descartar de forma independiente.

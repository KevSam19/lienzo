# Lecciones en cola (staging) — NO aplicadas

Cambios propuestos para las referencias de la skill
`reverse-engineer-anything-self-learning-loop` (v1.0.1, `SKILL.md` SHA-256
`9a04075a36586e5147f7cb1e43a2e75ab7405a7704f3327a6f7053b1484bb3be`). Ninguno se ha aplicado a
la carpeta de la skill; requieren aprobación del operador. Los parches son `diff -u` puros
aplicables con `patch -p1 -d <carpeta-de-la-skill>` o copiando el texto nuevo a mano.

| # | parche | destino | gist | sha256 antes | sha256 después | sha256 del parche |
|---|---|---|---|---|---|---|
| 1 | `01-parity-checklist-static-vs-runtime.patch` | `references/parity-checklist.md` | Separar ítems estructurales de comportamiento; nunca dar `pass` a comportamiento leyendo código | `475258fb…f4419` | `68fc2091…e159` | `fca158e0…23eb` |
| 2 | `02-review-static-pre-review.patch` | `references/review.md` | Pre-revisión estática: controles de UI muertos, lista de precache, solo `pass` estructurales | `41cd6ea8…0f19` | `f324c3cf…1a9c` | `3afb5eeb…fd40` |
| 3 | `03-fix-recipes-build-asset-copy-paths.patch` | `references/fix-recipes.md` | Copia de assets en build: origen desde `rootProject`, destino desde el módulo, dependencia antes de `preBuild` | `69c7a0f9…5c13d` | `1bc0b0fd…ed93a` | `1c545519…370d` |

Hashes completos:

- `references/parity-checklist.md` antes `475258fb076629722966e71dd760658d77737598ec552485741698ee2d8f4419`,
  después (si se aplica) `68fc20917bdf327d88e7185cd6de558a651e5fc4caf70c047ac33e351501e159`.
- `references/review.md` antes `41cd6ea8beab67c968029087bdd0fcbf5cdb9197ca9867ee2cb97b70db640f19`,
  después (si se aplica) `f324c3cf66baef6604f5198080c9a72d528822b026b20476997f0de059341a9c`.
- `references/fix-recipes.md` antes `69c7a0f951ed7f67fcd6f8a44e1f8127022c38751942e680df1e9130db55c13d`,
  después (si se aplica) `1bc0b0fdb1d60e42d08622c4d7aa44d7e13764c74588d150aa1c7549a4ded93a`.
- Parches: `01` `fca158e06adc367d2fc5360fb5114945cdf814023cb6be805694715623d223eb`,
  `02` `3afb5eeb2d9ec7c9101fdaaba0f8c949e8f8a792c72e1bce41302d870acefd40`,
  `03` `1c5455191e51144264144804147f309a73f7fe1b1e371013a94c16545827370d`.

Racional de cada lección:

1. **Checklist**: el run marcó 8 ítems estructurales como `pass` con grep/inspección y 12 de
   comportamiento como `not testable`; la regla evita inflar la puntuación leyendo código.
2. **Revisión**: la pasada de ojos frescos encontró un sanitizador de color sobreafirmado y
   controles cuyo contenido dependía de una búsqueda; la pre-revisión estática convierte esas
   comprobaciones baratas en procedimiento antes de buscar un dispositivo.
3. **Fix recipe**: el `build.gradle.kts` copiaba `../web` (relativo al módulo) cuando `web/` está
   en la raíz del wrapper; resolver origen y destino con bases explícitas y enganchar `syncWeb`
   a `preBuild` evita empaquetar assets vacíos.

Ninguna lección contiene texto del objetivo, secretos, datos personales ni nombres de producto;
se pueden revisar y aplicar o descartar de forma independiente.

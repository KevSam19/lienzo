# Design decisions — Lienzo

This file records what was observed about the reference product class (online design editors
such as Canva, as publicly experienced), what was chosen for Lienzo, and why the choices differ.
No Canva code, assets, templates, fonts, icons or trademarks were read, downloaded or reused.

## 1. Boundary (what is in and what is not)

- **In**: observed public behaviour of free design editors — template picker, canvas editor with
  text/shape/image elements, layer list, pages, undo/redo, export to image, autosave, design
  sizes for social/print.
- **Out (not reused)**: Canva's proprietary code, brand name/logo, template artwork, icon set,
  fonts, stock media, cloud services, account system, and any backend API.
- **Added for this product**: offline-first PWA architecture, JSON project format, WebP export,
  Diagnostics panel, original templates and icons.

## 2. Architecture choices

| Decision | Why | Difference from typical reference |
|---|---|---|
| Single-page vanilla JS (no framework, no build step) | Runs from `file://`, GitHub Pages or Android assets with no toolchain; easy to audit | Cloud editors ship large SPA bundles and need a network |
| Canvas 2D rendering (content canvas + overlay canvas) | Exact export parity between screen and file; no DOM reflow surprises | Reference products may use DOM or WebGL |
| Project model as plain JSON (`lienzo-project` v1) | Import/export, offline storage, sanitizer | Typical products sync opaque cloud documents |
| IndexedDB with localStorage fallback for projects | Works offline and in WebView; fallback for restricted contexts | Cloud-first |
| Minimal Kotlin WebView wrapper + `WebViewAssetLoader` | Reuses the same web files in APK; local `https://appassets.androidplatform.net` origin for storage APIs | Reference Android app is native/React Native |
| `LienzoAndroid.saveBase64(filename, mime, base64)` bridge | MediaStore on Android 10+; no storage permission needed; JSON goes to Downloads | Cloud upload/share |
| Service worker cache-first, skipped inside the Android WebView | Offline PWA on the web; avoids stale-asset issues with packaged assets | — |
| System font stack only (8 families) | Free licences, zero downloads, offline | Reference uses licensed web fonts |
| Offline templates generated from code | Original layouts, no protected artwork, editable right after insertion | Reference templates are designed artwork |

## 3. Behaviour decisions

- **Unlimited, unwatermarked export** (no quota, account or watermark; only a technical guard of
  `12000` px per side and `64,000,000` pixels to avoid browser canvas failures) at 1×/2×/3×,
  PNG/JPG/WebP; transparency only for PNG with a white underlay otherwise. Imported images are
  scaled down to at most 2400 px on the long side to keep projects light.
- **Multiple pages** with duplicated backgrounds/elements and per-page thumbnails.
- **Panels**: Editar / Añadir / Diseño / Capas / Páginas; panel scroll position is preserved when
  the active tab does not change.
- **Text**: automatic wrapping, height recomputed from lines, uppercase toggle reflows.
- **Security**: imported JSON is normalized; colors must match hex syntax (invalid values fall
  back to safe defaults), background types are whitelisted, assets must be `data:image/` under
  20 MB, thumbnails under 2 MB, limits of 100 pages and 2000 elements per page, font size
  4–1200; HTML output is escaped. A strict CSP is a pending candidate (not added yet to avoid
  breaking `file://` use without runtime testing).
- **Undo/redo**: snapshot history capped, pushed before mutation; autosave debounced.
- **Accessibility**: `aria-label`/`title` on icon-only buttons, `aria-live` for toasts/modals;
  touch targets sized for phones; dark theme.

## 4. Deliberate differences (improvements or simplifications)

- **Free and offline by construction**: no account, no paywall, no watermark, no export quota.
- **Open project JSON**: users can back up/restore and move projects between devices manually.
- **Diagnostics in-app**: 15 self-tests replace server-side QA.
- **Simplifications vs full Canva**: no real-time collaboration, no stock photo library, no
  background remover, no freeform crop, no brand kits, no web fonts, no animation/video.
- **Distribution**: no Play Store listing; GitHub Actions builds the debug APK, Pages hosts the
  PWA.

## 5. Known gaps / risks

- Runtime could not be executed in the authoring environment (no JS engine, browser, Python,
  Node, Java or Android SDK; Termux bridge unavailable). All behaviour claims still need
  on-device verification with Diagnóstico and manual testing.
- Android build not compiled locally; CI (Gradle 8.7, JDK 17) is the first build.
- No git repository in the workspace, so "build at commit" is uncommitted files with digests in
  `review/1/static-checks.txt`.

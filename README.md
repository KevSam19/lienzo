# Lienzo

Editor de diseño gráfico **gratuito, sin cuentas, sin marcas de agua y sin conexión**:
pósteres, redes, invitaciones, presentaciones, documentos y pizarras. PWA offline en
HTML/CSS/JS sin dependencias, con envoltorio Android (WebView) y publicación por GitHub Pages.

- **App publicada:** https://kevsam19.github.io/lienzo/
- **Un solo archivo:** https://kevsam19.github.io/lienzo/lienzo.html
- **Código, documentación y evidencias:** [`lienzo/`](lienzo/README.md)

Lienzo es un derivado autorizado de **Paperwall 0.8.1** (MIT, © 2026 Manohar,
https://github.com/manoharys/paperwall), con marca, empaquetado y puente Android propios.
Funciones, formato y aspecto visual se conservan para paridad total.

## Flujos de trabajo

- **Lienzo tests**: pruebas unitarias y E2E con Playwright/Chromium.
- **Publicar Lienzo (PWA)**: compila `src/` y publica `lienzo/web` en GitHub Pages.
- **Build Lienzo APK**: compila `app-debug.apk` con JDK 17 + Gradle 8.7.

## Licencia

MIT (ver [`LICENSE`](LICENSE) y [`lienzo/CREDITS.md`](lienzo/CREDITS.md)).

# Créditos y atribución — Lienzo

Lienzo es un **derivado autorizado de Paperwall**, publicado bajo licencia MIT.
La base del editor, el modelo, las plantillas, los iconos y las traducciones
provienen de Paperwall; el nombre visible, el empaquetado y el puente de
guardado Android son modificaciones de Lienzo.

## Obra original

- **Paperwall** — «Design without the paywall»
- Repositorio: https://github.com/manoharys/paperwall
- Aplicación publicada: https://manoharys.github.io/paperwall/
- Copyright © 2026 Manohar
- Licencia: MIT (texto completo en `LICENSE`)
- Versión examinada: `0.8.1`, rama `main`
- Archivo de referencia: `paperwall-main.tar.gz`, SHA-256
  `3d094911afdcaac9bab695012339d3dcf827ad5831af19ae9f0a5019498f083c`

## Qué cambió Lienzo respecto a Paperwall

- Nombre visible, título, textos de interfaz y manifiesto: «Paperwall» → «Lienzo»
  (en los 9 idiomas), conservando el enlace de atribución en el pie de inicio.
- Salida de compilación: `web/` (antes `dist/`), con `web/index.html` para
  publicar y `web/lienzo.html` como aplicación de un solo archivo.
- Aviso de copyright y atribución dentro del HTML compilado, y copia de
  `LICENSE` y `CREDITS.md` junto al sitio.
- `LIENZO_SITE_URL` para las URL absolutas de vista previa (Open Graph).
- Puente opcional `LienzoAndroid.saveBase64` para guardar descargas desde el
  APK Android (Galería y Descargas); en el navegador no se activa.
- Metadatos propios del proyecto (`package.json`, README, flujos de trabajo).
- Las funciones, el formato de archivo y el aspecto visual no se alteraron.

## Licencias de recursos incluidos

- **Plantillas, iconos propios y pegatinas**: CC0 1.0 (creados para Paperwall y
  dedicados al dominio público).
- **Fuentes**: 92 familias con licencias abiertas (SIL OFL 1.1 / Apache 2.0);
  textos en `assets/fonts/*.LICENSE.txt` y resumen en
  `assets/fonts/LICENSES.md`.
- **Iconos Lucide** (y los derivados de Feather): ISC / MIT; texto en
  `assets/licenses/`.
- **Código**: MIT (ver `LICENSE`).

## Marcas

«Paperwall» es el nombre del proyecto original; «Lienzo» es el nombre de este
derivado. Lienzo no está afiliado ni respaldado por Paperwall ni por Canva.
Canva es una marca de Canva Pty Ltd. Los demás nombres de productos se usan
solo para describir o comparar.

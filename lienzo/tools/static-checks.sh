#!/system/bin/sh
# Lienzo — comprobaciones estáticas reproducibles (sin runtime).
# Uso: sh tools/static-checks.sh > review/1/static-checks.txt
cd "$(dirname "$0")/.." || exit 1

echo "# Comprobaciones estáticas — Lienzo (generado por tools/static-checks.sh)"
echo "# Host: teléfono Android (shell toybox), sin navegador/Node/Java/Gradle/ADB/Termux"
echo
echo "## Archivos web y Android (SHA-256)"
for f in web/index.html web/manifest.webmanifest web/sw.js web/icon.svg web/css/app.css web/js/core.js web/js/model.js web/js/editor.js web/js/workspace.js web/js/panels.js web/js/actions.js web/js/selftest.js app/src/main/java/com/androidcode/lienzo/MainActivity.kt app/src/main/AndroidManifest.xml app/build.gradle.kts build.gradle.kts settings.gradle.kts gradle.properties; do
  if [ -f "$f" ]; then sha256sum "$f"; else echo "MISSING $f"; fi
done
echo
echo "## Flujos CI"
sha256sum ../.github/workflows/build-lienzo-apk.yml ../.github/workflows/deploy-lienzo-pages.yml
grep -nE "gradle -p lienzo|path: lienzo/app/build|name: lienzo-apk|path: 'lienzo/web'" ../.github/workflows/build-lienzo-apk.yml ../.github/workflows/deploy-lienzo-pages.yml
echo
echo "## Sin referencias a Canva (token completo)"
grep -rniE "(^|[^a-z])canva([^a-z]|$)" web app || echo "none"
echo
echo "## Sin URLs externas en runtime web"
grep -rnE "https?://" web --include="*.html" --include="*.js" --include="*.css" || echo "none"
echo
echo "## Sin fetch/XHR/WebSocket en web/js"
grep -rnE "fetch\(|XMLHttpRequest|WebSocket|sendBeacon" web/js || echo "none"
echo
echo "## Caché del service worker: rutas presentes"
for f in index.html css/app.css manifest.webmanifest icon.svg js/core.js js/model.js js/editor.js js/workspace.js js/panels.js js/actions.js js/selftest.js; do
  [ -f "web/$f" ] && echo "OK web/$f" || echo "MISSING web/$f"
done
echo
echo "## Equilibrio de delimitadores JS (tools/bcheck.awk)"
for f in web/js/*.js; do
  awk -f tools/bcheck.awk "$f" 2>&1
done
echo "actions.js: la regex /^image\\// tras return es un falso positivo del comprobador;"
echo "con new RegExp(\"^image/\") en copia temporal:"
TMP="${TMPDIR:-/data/data/com.androidcode.app/cache/tmp/opencode}/lienzo_actions_check.js"
sed 's@return /\^image\\//@return new RegExp("^image/")@' web/js/actions.js > "$TMP"
awk -f tools/bcheck.awk "$TMP" 2>&1
rm -f "$TMP"
echo
echo "## Llaves CSS"
awk '{o+=gsub(/{/,"{"); c+=gsub(/}/,"}")} END{print "open="o" close="c" diff="o-c}' web/css/app.css
echo
echo "## Líneas de código"
wc -l web/index.html web/css/app.css web/js/*.js app/src/main/java/com/androidcode/lienzo/MainActivity.kt

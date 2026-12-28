/* Lienzo — autodiagnóstico (se ejecuta desde Inicio > Diagnóstico). */
(function () {
  'use strict';
  var LZ = window.LZ, app = LZ.app;

  function approx(a, b, eps) { return Math.abs(a - b) <= (eps == null ? 0.01 : eps); }

  function mkPage(w, h, bg) {
    var p = LZ.newPage(w || 400, h || 300, bg || { type: 'solid', color: '#ffffff' });
    return p;
  }

  LZ.selftest = {
    run: function () {
      var results = [];
      function add(name, ok, detail) { results.push({ name: name, ok: !!ok, detail: detail || '' }); }
      var chain = Promise.resolve();

      /* 1. ids únicos */
      try {
        var seen = {}, dup = 0;
        for (var i = 0; i < 500; i++) { var id = LZ.uid('x'); if (seen[id]) dup++; seen[id] = 1; }
        add('Identificadores únicos', dup === 0, '500 generados');
      } catch (e) { add('Identificadores únicos', false, String(e.message || e)); }

      /* 2. normalización JSON ida y vuelta */
      try {
        var rec = LZ.buildTemplate('oferta');
        var rec2 = LZ.normalizeProject(JSON.parse(JSON.stringify(rec)));
        add('Proyecto: JSON ida y vuelta', rec2.pages.length === rec.pages.length && rec2.pages[0].elements.length === rec.pages[0].elements.length,
          rec2.pages.length + ' página(s), ' + rec2.pages[0].elements.length + ' elementos');
      } catch (e) { add('Proyecto: JSON ida y vuelta', false, String(e.message || e)); }

      /* 3. texto: ajuste y reflujo */
      try {
        var t = LZ.newText({ text: 'Una frase bastante larga para comprobar que el texto se parte en varias líneas dentro de una caja estrecha.', x: 0, y: 0, w: 220, fontSize: 24 });
        var lay = LZ.layoutText(t);
        var t2 = LZ.newText({ text: 'Corto', x: 0, y: 0, w: 220, fontSize: 24 });
        add('Texto: ajuste de líneas y altura', lay.lines.length > 1 && t.h > t2.h * 1.8 && t.h > 0,
          lay.lines.length + ' líneas, alto ' + Math.round(t.h) + ' px');
      } catch (e) { add('Texto: ajuste de líneas y altura', false, String(e.message || e)); }

      /* 4. hit test de formas */
      try {
        var circ = LZ.newShape({ shape: 'ellipse', x: 100, y: 100, w: 100, h: 100 });
        var inC = LZ.hitTest(circ, 150, 150);
        var outC = LZ.hitTest(circ, 103, 103);
        var rect = LZ.newShape({ shape: 'rect', x: 100, y: 100, w: 100, h: 100 });
        var inR = LZ.hitTest(rect, 103, 103);
        add('Selección: geometría de formas', inC && !outC && inR, 'círculo centro=' + inC + ', esquina=' + outC);
      } catch (e) { add('Selección: geometría de formas', false, String(e.message || e)); }

      /* 5. rotación mundo ↔ local */
      try {
        var e5 = LZ.newShape({ shape: 'rect', x: 20, y: 30, w: 100, h: 50, rotation: 37 });
        var w5 = LZ.toWorld(e5, 25, -10);
        var l5 = LZ.toLocal(e5, w5.x, w5.y);
        add('Rotación: mundo ↔ local', approx(l5.x, 25) && approx(l5.y, -10), 'error ' + (Math.abs(l5.x - 25) + Math.abs(l5.y + 10)).toFixed(4));
      } catch (e) { add('Rotación: mundo ↔ local', false, String(e.message || e)); }

      /* 6. límites de elemento rotado 90° */
      try {
        var e6 = LZ.newShape({ shape: 'rect', x: 0, y: 0, w: 100, h: 50, rotation: 90 });
        var b6 = LZ.worldBounds(e6);
        add('Límites de elemento rotado', approx(b6.w, 50) && approx(b6.h, 100), Math.round(b6.w) + '×' + Math.round(b6.h));
      } catch (e) { add('Límites de elemento rotado', false, String(e.message || e)); }

      /* 7. manijas de selección */
      try {
        var e7 = LZ.newShape({ shape: 'rect', x: 50, y: 50, w: 100, h: 80, rotation: 0 });
        var hp = LZ.handlePositions(e7, 1);
        var ok7 = hp.nw && hp.se && hp.e && hp.rotate && hp.rotate.y < hp.n.y && approx(hp.nw.x, 50) && approx(hp.se.x, 150) && approx(hp.se.y, 130);
        var txt = LZ.newText({ text: 'Hola', x: 0, y: 0, w: 200, fontSize: 30 });
        var hp2 = LZ.handlePositions(txt, 1);
        add('Manijas de selección', !!ok7 && !hp2.n && !!hp2.w && !!hp2.rotate, '8 manijas + rotación');
      } catch (e) { add('Manijas de selección', false, String(e.message || e)); }

      /* 8. filtros de imagen */
      try {
        var f0 = LZ.filterString({}, 1);
        var f1 = LZ.filterString({ brightness: 20, blur: 4, grayscale: 50 }, 2);
        var ok8 = f0 === 'none' && f1.indexOf('brightness(120%)') >= 0 && f1.indexOf('blur(8.00px)') >= 0 && f1.indexOf('grayscale(50%)') >= 0;
        add('Filtros de imagen', ok8, f1);
      } catch (e) { add('Filtros de imagen', false, String(e.message || e)); }

      /* 9. plantillas: construyen y dibujan */
      try {
        var okT = true, detailBad = '';
        LZ.TEMPLATES.forEach(function (tpl) {
          var r = LZ.buildTemplate(tpl.id);
          if (!r || !r.pages.length || !r.pages[0].elements.length) { okT = false; detailBad = tpl.id; return; }
          var c = document.createElement('canvas');
          c.width = 64; c.height = Math.max(1, Math.round(64 * tpl.h / tpl.w));
          var ctx = c.getContext('2d');
          ctx.setTransform(c.width / tpl.w, 0, 0, c.height / tpl.h, 0, 0);
          LZ.renderPage(ctx, r.pages[0], { k: c.width / tpl.w });
          var data = ctx.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data;
          if (data[3] === 0 && tpl.id !== 'none') { /* el centro podría quedar fuera de formas, pero el fondo pinta todo */ }
          var corner = ctx.getImageData(1, 1, 1, 1).data;
          if (r.pages[0].background.type !== 'none' && corner[3] === 0) { okT = false; detailBad = tpl.id; }
        });
        add('Plantillas: construcción y dibujo', okT, LZ.TEMPLATES.length + ' plantillas' + (detailBad ? ' (falla ' + detailBad + ')' : ''));
      } catch (e) { add('Plantillas: construcción y dibujo', false, String(e.message || e)); }

      /* 10. guardado de páginas y textos especiales */
      try {
        var p10 = mkPage(300, 200);
        var tx = LZ.newText({ text: 'Hola\nMundo', x: 10, y: 10, w: 200, fontSize: 30, uppercase: true, letterSpacing: 2 });
        p10.elements.push(tx);
        var lay10 = LZ.layoutText(tx);
        var ok10 = lay10.lines.length === 2 && lay10.display === 'HOLA\nMUNDO' && tx.h > 60;
        add('Texto: saltos de línea y mayúsculas', ok10, lay10.lines.length + ' líneas');
      } catch (e) { add('Texto: saltos de línea y mayúsculas', false, String(e.message || e)); }

      /* 11. exportación y transparencia (asíncrono) */
      chain = chain.then(function () {
        return new Promise(function (resolve) {
          try {
            var p = mkPage(200, 100, { type: 'none' });
            p.elements.push(LZ.newShape({ shape: 'rect', x: 50, y: 25, w: 100, h: 50, fill: '#ff0000' }));
            Promise.all([
              LZ.renderToCanvas(p, 1, { transparent: true }),
              LZ.renderToCanvas(p, 2, { transparent: true, whiteUnderlay: true })
            ]).then(function (cs) {
              var c1 = cs[0], c2 = cs[1];
              var px = c1.getContext('2d').getImageData(5, 5, 1, 1).data;
              var pxIn = c1.getContext('2d').getImageData(100, 50, 1, 1).data;
              var dims = c1.width === 200 && c1.height === 100 && c2.width === 400 && c2.height === 200;
              add('Exportación: tamaño y transparencia', dims && px[3] === 0 && pxIn[3] === 255 && pxIn[0] === 255,
                c1.width + '×' + c1.height + ' y ' + c2.width + '×' + c2.height + ' · alfa exterior ' + px[3]);
              resolve();
            }).catch(function (e) { add('Exportación: tamaño y transparencia', false, String(e.message || e)); resolve(); });
          } catch (e) { add('Exportación: tamaño y transparencia', false, String(e.message || e)); resolve(); }
        });
      });

      /* 12. conversión blob ↔ base64 */
      chain = chain.then(function () {
        try {
          var blob = app.dataUrlToBlob('data:text/plain;base64,SG9sYSBMaWVuem8=');
          var okSize = blob.size === 11 && blob.type === 'text/plain';
          return app.blobToBase64(blob).then(function (b64) {
            add('Blob ↔ base64', okSize && b64 === 'SG9sYSBMaWVuem8=', b64);
          }).catch(function (e) { add('Blob ↔ base64', false, String(e.message || e)); });
        } catch (e) { add('Blob ↔ base64', false, String(e.message || e)); return Promise.resolve(); }
      });

      /* 13. almacenamiento local */
      chain = chain.then(function () {
        var testId = 'lienzo_selftest_tmp';
        var rec = LZ.newProject({ width: 120, height: 80, name: 'Prueba' });
        rec.id = testId;
        return LZ.storage.put(rec).then(function () { return LZ.storage.get(testId); }).then(function (got) {
          return LZ.storage.list().then(function (list) {
            var found = got && got.name === 'Prueba' && list.some(function (r) { return r.id === testId; });
            add('Almacenamiento local (guardar/leer/listar)', !!found, got ? 'lectura correcta' : 'no se pudo leer');
          });
        }).catch(function (e) {
          add('Almacenamiento local (guardar/leer/listar)', false, String(e.message || e));
        }).then(function () {
          return LZ.storage.remove(testId).then(function () { return LZ.storage.get(testId); }).then(function (gone) {
            add('Almacenamiento: eliminar', !gone, gone ? 'sigue existiendo' : 'eliminado');
          }).catch(function (e) { add('Almacenamiento: eliminar', false, String(e.message || e)); });
        });
      });

      /* 14. paleta y color */
      chain = chain.then(function () {
        var rgba = LZ.hexToRgba('#ff8000', 0.5);
        var ok14 = rgba === 'rgba(255,128,0,0.5)' && LZ.rgbToHex(255, 128, 0) === '#ff8000' &&
          LZ.normalizeHex('#abc') === '#aabbcc' && LZ.normalizeHex('#AABBCCDD') === '#aabbcc' && LZ.normalizeHex('nope') === null;
        add('Utilidades de color', ok14, rgba);
      });

      /* 15. gráficas SVG incrustadas y panel de pestañas */
      try {
        var ws = LZ.workspace || {};
        var svg = ws.buildChartSvg ? ws.buildChartSvg('bars', { title: 'Prueba', data: '20,50,80' }) : '';
        var okSvg = /^data:image\/svg\+xml/.test(svg) && svg.indexOf('%3Csvg') >= 0;
        var pie = ws.buildChartSvg ? ws.buildChartSvg('pie', { data: '10,20' }) : '';
        var recSvg = LZ.newProject({ width: 200, height: 200 });
        recSvg.assets.a1 = svg;
        recSvg.pages[0].elements.push(LZ.newImage({ assetId: 'a1', x: 0, y: 0, w: 100, h: 100 }));
        var norm = LZ.normalizeProject(JSON.parse(JSON.stringify(recSvg)));
        add('Gráficas SVG y assets incrustados', okSvg && /%3Cpath|%3Ccircle/.test(pie) && norm.assets.a1 === svg,
          svg.length + ' caracteres, ' + Object.keys(norm.assets).length + ' asset');
      } catch (e) { add('Gráficas SVG y assets incrustados', false, String(e.message || e)); }

      return chain.then(function () { return results; });
    }
  };
})();

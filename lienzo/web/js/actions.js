/* Lienzo — acciones del editor: añadir, editar, ordenar, páginas, atajos. */
(function () {
  'use strict';
  var LZ = window.LZ, app = LZ.app, st = app.state;
  var ws = LZ.workspace, els = ws.els;
  var getPath = ws.getPath, setPath = ws.setPath;
  var bound = false;

  function $(id) { return document.getElementById(id); }
  function commit() { ws.pushHistory(); ws.scheduleSave(); ws.requestDraw(); }

  /* ============ imágenes ============ */
  function processImageFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) return reject(new Error('El archivo no es una imagen'));
      var fr = new FileReader();
      fr.onerror = function () { reject(new Error('No se pudo leer la imagen')); };
      fr.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error('Formato de imagen no compatible')); };
        img.onload = function () {
          var nw = img.naturalWidth || img.width, nh = img.naturalHeight || img.height;
          var maxSide = 2400;
          var scale = Math.min(1, maxSide / Math.max(nw, nh));
          var dataUrl = String(fr.result);
          if (scale < 1 || dataUrl.length > 1400000) {
            try {
              var c = document.createElement('canvas');
              c.width = Math.max(1, Math.round(nw * scale));
              c.height = Math.max(1, Math.round(nh * scale));
              var ctx = c.getContext('2d');
              ctx.drawImage(img, 0, 0, c.width, c.height);
              var isPng = file.type === 'image/png';
              dataUrl = c.toDataURL(isPng ? 'image/webp' : 'image/jpeg', 0.88);
              if (dataUrl.length > 4500000) dataUrl = c.toDataURL('image/jpeg', 0.78);
            } catch (e) { /* conservar original */ }
          }
          resolve({ dataUrl: dataUrl, w: nw, h: nh });
        };
        img.src = String(fr.result);
      };
      fr.readAsDataURL(file);
    });
  }

  function handleFiles(files, targetId) {
    var page = ws.activePage();
    if (!page) return;
    var chain = Promise.resolve();
    var idx = 0;
    files.forEach(function (file) {
      chain = chain.then(function () {
        return processImageFile(file).then(function (info) {
          var assetId = LZ.uid('a');
          st.project.assets[assetId] = info.dataUrl;
          var target = null;
          var idToFind = idx === 0 ? targetId : null;
          if (idToFind) {
            page.elements.forEach(function (e) { if (e.id === idToFind && e.type === 'image') target = e; });
          }
          if (target) {
            target.assetId = assetId;
            LZ.loadAssetImage(assetId, info.dataUrl).then(function () { ws.requestDraw(); });
            ws.selectElement(target.id);
            commit();
          } else {
            var maxW = page.width * 0.7, maxH = page.height * 0.7;
            var sc = Math.min(maxW / info.w, maxH / info.h, 1);
            var w = Math.max(40, Math.round(info.w * sc)), h = Math.max(40, Math.round(info.h * sc));
            var el = LZ.newImage({
              assetId: assetId, name: 'Imagen',
              x: Math.round((page.width - w) / 2 + idx * 24), y: Math.round((page.height - h) / 2 + idx * 24),
              w: w, h: h
            });
            page.elements.push(el);
            LZ.loadAssetImage(assetId, info.dataUrl).then(function () { ws.requestDraw(); });
            ws.selectElement(el.id);
            commit();
          }
          idx++;
        });
      }).catch(function (e) { app.toast((e && e.message) || 'No se pudo añadir la imagen', 'error'); });
    });
    chain.then(function () {
      ws.requestDraw();
      if (st.tab === 'pages' && ws.paintPageThumbsDebounced) ws.paintPageThumbsDebounced();
    });
  }

  /* ============ añadir elementos ============ */
  function bgIsDark(page) {
    var bg = page.background || {};
    if (bg.type === 'none') return false;
    var c = bg.color || '#ffffff';
    if (!LZ.isHex(c)) return false;
    var h = c.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16) || 0, g = parseInt(h.slice(2, 4), 16) || 0, b = parseInt(h.slice(4, 6), 16) || 0;
    return (0.299 * r + 0.587 * g + 0.114 * b) < 138;
  }

  function addTextEl(kind) {
    var page = ws.activePage();
    var light = bgIsDark(page);
    var cfg = {
      title: { text: 'Título', factor: 0.095, font: 'display', bold: true, align: 'center', wf: 0.82, lh: 1.05, color: light ? '#FFFFFF' : '#111827' },
      subtitle: { text: 'Subtítulo', factor: 0.055, font: 'sans', bold: false, align: 'center', wf: 0.8, lh: 1.2, color: light ? '#F1F5F9' : '#334155' },
      body: { text: 'Escribe aquí tu texto. Haz doble toque para editarlo.', factor: 0.036, font: 'sans', bold: false, align: 'left', wf: 0.78, lh: 1.35, color: light ? '#E2E8F0' : '#1F2937' },
      quote: { text: '«Una cita que inspira»', factor: 0.07, font: 'serif', bold: true, italic: true, align: 'center', wf: 0.76, lh: 1.25, color: light ? '#FFFFFF' : '#111827' }
    }[kind] || { text: 'Texto', factor: 0.04, font: 'sans', align: 'left', wf: 0.78, lh: 1.25, color: light ? '#FFFFFF' : '#111827' };
    var fontSize = Math.max(14, Math.round(page.width * cfg.factor));
    var w = Math.round(page.width * cfg.wf);
    var el = LZ.newText({
      text: cfg.text, x: Math.round((page.width - w) / 2), y: 0, w: w, fontSize: fontSize,
      font: cfg.font, bold: !!cfg.bold, italic: !!cfg.italic, align: cfg.align,
      color: cfg.color, lineHeight: cfg.lh, name: kind === 'title' ? 'Título' : (kind === 'subtitle' ? 'Subtítulo' : (kind === 'quote' ? 'Cita' : 'Texto'))
    });
    LZ.reflowText(el);
    el.y = Math.round((page.height - el.h) / 2);
    page.elements.push(el);
    ws.selectElement(el.id);
    ws.pushHistory(); ws.scheduleSave(); ws.requestDraw();
  }

  function addShapeEl(shape) {
    var page = ws.activePage();
    var minS = Math.min(page.width, page.height);
    var accents = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#8B5CF6', '#06B6D4'];
    var color = accents[(page.elements.length + st.pageIndex) % accents.length];
    var isLine = shape === 'line' || shape === 'arrow';
    var w = isLine ? Math.round(page.width * 0.42) : Math.round(minS * 0.3);
    var h = isLine ? Math.round(minS * 0.16) : (shape === 'bubble' ? Math.round(minS * 0.22) : Math.round(minS * 0.3));
    var el = LZ.newShape({
      shape: shape,
      x: Math.round((page.width - w) / 2), y: Math.round((page.height - h) / 2), w: w, h: h,
      fill: color, stroke: isLine ? color : '#0F172A',
      strokeWidth: isLine ? Math.max(8, Math.round(minS * 0.02)) : 0,
      cornerRadius: shape === 'roundRect' ? Math.round(minS * 0.05) : 0
    });
    page.elements.push(el);
    ws.selectElement(el.id);
    ws.pushHistory(); ws.scheduleSave(); ws.requestDraw();
  }

  function addEmojiEl(emoji) {
    var page = ws.activePage();
    var fontSize = LZ.clamp(Math.round(Math.min(page.width, page.height) * 0.18), 48, 420);
    var w = Math.round(fontSize * 1.6);
    var el = LZ.newText({ text: emoji, x: Math.round((page.width - w) / 2), y: 0, w: w, fontSize: fontSize, align: 'center', lineHeight: 1.1, name: 'Emoji' });
    LZ.reflowText(el);
    el.y = Math.round((page.height - el.h) / 2);
    page.elements.push(el);
    ws.selectElement(el.id);
    ws.pushHistory(); ws.scheduleSave(); ws.requestDraw();
  }

  function addAssetImage(assetId) {
    var page = ws.activePage();
    var src = st.project.assets && st.project.assets[assetId];
    if (!src) { app.toast('Imagen no disponible', 'error'); return; }
    LZ.loadAssetImage(assetId, src).then(function (img) {
      var nw = (img && (img.naturalWidth || img.width)) || 600;
      var nh = (img && (img.naturalHeight || img.height)) || 600;
      var sc = Math.min(page.width * 0.65 / nw, page.height * 0.65 / nh, 1);
      var w = Math.max(40, Math.round(nw * sc)), h = Math.max(40, Math.round(nh * sc));
      var el = LZ.newImage({
        assetId: assetId, name: 'Imagen',
        x: Math.round((page.width - w) / 2), y: Math.round((page.height - h) / 2), w: w, h: h
      });
      page.elements.push(el);
      ws.selectElement(el.id);
      ws.pushHistory(); ws.scheduleSave(); ws.requestDraw();
    });
  }

  function addChartEl() {
    var type = ($('ch-type') && $('ch-type').value) || 'bars';
    var title = ($('ch-title') && $('ch-title').value) || '';
    var data = ($('ch-data') && $('ch-data').value) || '35,60,45,80,55';
    var palette = ($('ch-palette') && $('ch-palette').value) || '0';
    var svg = ws.buildChartSvg(type, { title: title, data: data, palette: palette });
    var page = ws.activePage();
    var assetId = LZ.uid('a');
    st.project.assets[assetId] = svg;
    var w = Math.round(page.width * 0.8), h = Math.round(w * 600 / 900);
    var el = LZ.newImage({
      assetId: assetId, name: 'Gráfica',
      x: Math.round((page.width - w) / 2), y: Math.round((page.height - h) / 2), w: w, h: h
    });
    page.elements.push(el);
    LZ.loadAssetImage(assetId, svg).then(function () { ws.requestDraw(); });
    ws.selectElement(el.id);
    ws.pushHistory(); ws.scheduleSave(); ws.requestDraw();
    app.toast('Gráfica insertada', 'ok');
  }

  function applyTemplate(id) {
    var rec = LZ.buildTemplate(id);
    if (!rec) { app.toast('Plantilla no encontrada', 'error'); return; }
    var p = st.project;
    var pages = LZ.clone(rec.pages);
    pages.forEach(function (pg) {
      pg.id = LZ.uid('pg');
      pg.elements.forEach(function (e) {
        e.id = LZ.uid(e.type === 'text' ? 't' : (e.type === 'shape' ? 's' : 'i'));
      });
    });
    var old = ws.activePage();
    var blank = p.pages.length === 1 && old.elements.length === 0;
    if (blank) { p.pages = pages; st.pageIndex = 0; }
    else {
      var start = p.pages.length;
      p.pages = p.pages.concat(pages);
      st.pageIndex = start;
    }
    st.selectedId = null; st.guides = []; st.manualZoom = false;
    ws.reflowAllPages();
    ws.fitAndDraw(); ws.renderTabs(); ws.renderPanel(); ws.updatePagePill();
    LZ.preloadPageImages(ws.activePage(), p.assets);
    ws.pushHistory(); ws.scheduleSave();
    app.toast('Plantilla aplicada', 'ok');
  }

  /* ============ operaciones con el elemento ============ */
  function duplicateEl(el) {
    var page = ws.activePage();
    var c = LZ.clone(el);
    c.id = LZ.uid(el.type === 'text' ? 't' : (el.type === 'shape' ? 's' : 'i'));
    var off = Math.max(12, Math.round(Math.min(page.width, page.height) * 0.03));
    c.x += off; c.y += off; c.locked = false;
    if (c.type === 'text') LZ.reflowText(c);
    page.elements.push(c);
    ws.selectElement(c.id);
    ws.pushHistory(); ws.scheduleSave(); ws.requestDraw();
  }
  function deleteEl(el) {
    var page = ws.activePage();
    page.elements = page.elements.filter(function (e) { return e.id !== el.id; });
    st.selectedId = null;
    if (st.tab === 'edit') st.tab = 'elements';
    ws.renderTabs(); ws.renderPanel();
    ws.pushHistory(); ws.scheduleSave(); ws.requestDraw();
  }
  function moveLayer(el, dir) {
    var page = ws.activePage();
    var i = page.elements.indexOf(el);
    if (i < 0) return;
    var ni = LZ.clamp(i + dir, 0, page.elements.length - 1);
    if (ni === i) return;
    page.elements.splice(i, 1);
    page.elements.splice(ni, 0, el);
    commit();
    ws.renderPanel();
  }
  function moveLayerEdge(el, front) {
    var page = ws.activePage();
    var i = page.elements.indexOf(el);
    if (i < 0) return;
    page.elements.splice(i, 1);
    if (front) page.elements.push(el); else page.elements.unshift(el);
    commit();
    ws.renderPanel();
  }
  function alignEl(el, mode) {
    var page = ws.activePage();
    var b = LZ.worldBounds(el);
    if (mode === 'left') el.x += 0 - b.x;
    else if (mode === 'centerX') el.x += page.width / 2 - (b.x + b.w / 2);
    else if (mode === 'right') el.x += page.width - (b.x + b.w);
    else if (mode === 'top') el.y += 0 - b.y;
    else if (mode === 'middleY') el.y += page.height / 2 - (b.y + b.h / 2);
    else if (mode === 'bottom') el.y += page.height - (b.y + b.h);
    commit();
    if (ws.refreshControlValues) ws.refreshControlValues();
  }

  /* ============ páginas ============ */
  function addPage() {
    var p = st.project, cur = ws.activePage();
    var pg = LZ.newPage(cur.width, cur.height, LZ.clone(cur.background));
    pg.name = 'Página ' + (p.pages.length + 1);
    p.pages.splice(st.pageIndex + 1, 0, pg);
    st.pageIndex++;
    st.selectedId = null; st.guides = [];
    st.manualZoom = false;
    ws.reflowAllPages();
    ws.fitAndDraw(); ws.renderTabs(); ws.renderPanel();
    ws.pushHistory(); ws.scheduleSave();
  }
  function dupPage() {
    var p = st.project, cur = ws.activePage();
    var copy = LZ.clone(cur);
    copy.id = LZ.uid('pg');
    copy.name = cur.name + ' (copia)';
    copy.elements.forEach(function (e) { e.id = LZ.uid(e.type === 'text' ? 't' : (e.type === 'shape' ? 's' : 'i')); });
    p.pages.splice(st.pageIndex + 1, 0, copy);
    st.pageIndex++;
    st.selectedId = null; st.guides = [];
    st.manualZoom = false;
    ws.reflowAllPages();
    ws.fitAndDraw(); ws.renderTabs(); ws.renderPanel();
    ws.pushHistory(); ws.scheduleSave();
  }
  function delPage() {
    var p = st.project;
    if (p.pages.length <= 1) { app.toast('Debe quedar al menos una página'); return; }
    app.confirmDialog('Eliminar página', 'Se eliminará la página ' + (st.pageIndex + 1) + ' y todo su contenido.', 'Eliminar', true).then(function (ok) {
      if (!ok || !st.project) return;
      var pr = st.project;
      if (pr.pages.length <= 1) return;
      pr.pages.splice(st.pageIndex, 1);
      st.pageIndex = Math.min(st.pageIndex, pr.pages.length - 1);
      st.selectedId = null; st.guides = [];
      st.manualZoom = false;
      ws.reflowAllPages();
      ws.fitAndDraw(); ws.renderTabs(); ws.renderPanel();
      ws.pushHistory(); ws.scheduleSave();
    });
  }
  function pageMove(dir) {
    var p = st.project;
    var i = st.pageIndex, ni = i + dir;
    if (ni < 0 || ni >= p.pages.length) return;
    var tmp = p.pages[i]; p.pages[i] = p.pages[ni]; p.pages[ni] = tmp;
    st.pageIndex = ni;
    st.selectedId = null; st.guides = [];
    ws.fitAndDraw(); ws.renderTabs(); ws.renderPanel();
    ws.pushHistory(); ws.scheduleSave();
  }

  /* ============ controles con data-prop ============ */
  function readValue(inp) {
    if (inp.type === 'checkbox') return inp.checked;
    if (inp.type === 'range' || inp.type === 'number') {
      var raw = Number(inp.value);
      if (!isFinite(raw)) return undefined;
      if (inp.type === 'number') {
        if (inp.min !== '' && raw < Number(inp.min)) raw = Number(inp.min);
        if (inp.max !== '' && raw > Number(inp.max)) raw = Number(inp.max);
      }
      return raw * parseFloat(inp.dataset.scale || '1');
    }
    return inp.value;
  }
  function applyInput(inp, isCommit) {
    if (!inp || !inp.dataset || !inp.dataset.prop) return false;
    var scope = inp.dataset.scope || 'el';
    var obj = scope === 'page' ? ws.activePage() : ws.selectedEl();
    if (!obj) return false;
    var prop = inp.dataset.prop;
    var val = readValue(inp);
    if (val === undefined) return false;
    var isHexField = inp.type === 'text' && prop !== 'text';
    if (isHexField) {
      /* campo hexadecimal: #rgb, #rgba, #rrggbb o #rrggbbaa -> #rrggbb */
      val = LZ.normalizeHex(String(val));
      if (!val) return false;
    }
    if (prop === 'text') obj.text = String(val);
    else setPath(obj, prop, val);
    if (obj.type === 'text') LZ.reflowText(obj);
    ws.updateOutputs();
    ws.requestDraw();
    if (isCommit) {
      ws.pushHistory(); ws.scheduleSave();
      if (inp.dataset.rebuild) ws.renderPanel();
    } else if (inp.type !== 'range' && inp.type !== 'number') {
      ws.scheduleSave();
    }
    if (!isCommit && isHexField) {
      /* reflejar hex válido en el selector de color vecino */
      var row = inp.closest('.row');
      if (row) {
        var picker = row.querySelector('input[type="color"]');
        if (picker) picker.value = val;
      }
    }
    return true;
  }

  function onPanelInput(ev) {
    var inp = ev.target;
    if (!inp || !inp.dataset || !inp.dataset.prop) return;
    if (inp.type === 'checkbox' || inp.tagName === 'SELECT') return;
    applyInput(inp, false);
  }
  function onPanelChange(ev) {
    var inp = ev.target;
    if (!inp) return;
    if (inp.id === 'opt-grid') {
      st.showGrid = !!inp.checked;
      st.prefs.showGrid = st.showGrid;
      app.savePrefs();
      ws.requestDraw();
      return;
    }
    if (!inp.dataset || !inp.dataset.prop) return;
    if (!applyInput(inp, true) && inp.dataset.rebuild) ws.renderPanel();
  }

  /* ============ clics del panel ============ */
  function onPanelClick(ev) {
    var b = ev.target.closest ? ev.target.closest('[data-action]') : null;
    if (!b) return;
    var a = b.dataset.action;
    var el = ws.selectedEl();
    var page = ws.activePage();
    if (!page) return;

    switch (a) {
      case 'setColor': {
        var prop = b.dataset.prop, color = b.dataset.color;
        var scope = b.dataset.scope || 'el';
        var obj = scope === 'page' ? page : el;
        if (!obj) return;
        if (prop === 'background.color' || prop === 'background.color2') setPath(page, prop, color);
        else if (obj.type === 'shape' && (obj.shape === 'line' || obj.shape === 'arrow') && prop === 'stroke') { obj.stroke = color; obj.fill = color; }
        else setPath(obj, prop, color);
        commit();
        ws.renderPanel();
        return;
      }
      case 'addText': addTextEl(b.dataset.kind); return;
      case 'addShape': addShapeEl(b.dataset.shape); return;
      case 'addEmoji': addEmojiEl(b.dataset.emoji); return;
      case 'addImage': st.imageTarget = null; $('file-image').click(); return;
      case 'addAssetImage': addAssetImage(b.dataset.asset); return;
      case 'addChart': addChartEl(); return;
      case 'applyTemplate': applyTemplate(b.dataset.tpl); return;
      case 'replaceImage': if (el && el.type === 'image') { st.imageTarget = el.id; $('file-image').click(); } return;
      case 'saveNow': ws.saveNow().then(function () { app.toast('Diseño guardado', 'ok'); }); return;
      case 'openExport': app.openExportModal(); return;
      case 'centerEl': if (el) { alignEl(el, 'centerX'); alignEl(el, 'middleY'); } return;
      case 'duplicate': if (el) duplicateEl(el); return;
      case 'deleteEl': if (el) deleteEl(el); return;
      case 'toggleLock': if (el) { el.locked = true; ws.pushHistory(); ws.scheduleSave(); ws.selectElement(null); app.toast('Elemento bloqueado. Desbloquéalo desde Capas.'); } return;
      case 'unlockEl': if (el) { el.locked = false; commit(); ws.renderPanel(); } return;
      case 'orderFront': if (el) moveLayerEdge(el, true); return;
      case 'orderBack': if (el) moveLayerEdge(el, false); return;
      case 'align': if (el) alignEl(el, b.dataset.val); return;
      case 'toggleBold': case 'toggleItalic': case 'toggleUnderline': case 'toggleUppercase': {
        if (!el || el.type !== 'text') return;
        var map = { toggleBold: 'bold', toggleItalic: 'italic', toggleUnderline: 'underline', toggleUppercase: 'uppercase' };
        var key = map[a];
        el[key] = !el[key];
        LZ.reflowText(el);
        commit(); ws.renderPanel();
        return;
      }
      case 'setAlign': if (el && el.type === 'text') { el.align = b.dataset.val || 'left'; commit(); ws.renderPanel(); } return;
      case 'setShape': {
        if (!el || el.type !== 'shape') return;
        var sh = b.dataset.shape;
        var wasLine = el.shape === 'line' || el.shape === 'arrow';
        var isLine = sh === 'line' || sh === 'arrow';
        el.shape = sh;
        el.name = LZ.shapeName(sh);
        if (isLine && !wasLine) { if (!(el.strokeWidth > 0)) el.strokeWidth = 8; el.fill = el.stroke || el.fill; }
        if (!isLine && wasLine) { el.strokeWidth = 0; el.fill = el.stroke || el.fill; }
        if (sh === 'roundRect' && !(el.cornerRadius > 0)) el.cornerRadius = Math.round(Math.min(el.w, el.h) * 0.12);
        commit(); ws.renderPanel();
        return;
      }
      case 'flipH': if (el && el.type === 'image') { el.flipH = !el.flipH; commit(); ws.renderPanel(); } return;
      case 'flipV': if (el && el.type === 'image') { el.flipV = !el.flipV; commit(); ws.renderPanel(); } return;
      case 'resetFilters': if (el && el.type === 'image') { el.filters = { brightness: 0, contrast: 0, saturation: 0, blur: 0, grayscale: 0, sepia: 0, hue: 0 }; commit(); ws.renderPanel(); } return;
      case 'layerSelect': if (b.dataset.id) ws.openEditFor(b.dataset.id); return;
      case 'layerVisible': {
        var e1 = findEl(b.dataset.id); if (!e1) return;
        e1.visible = !(e1.visible !== false);
        if (!e1.visible && st.selectedId === e1.id) st.selectedId = null;
        commit(); ws.renderPanel();
        return;
      }
      case 'layerLock': {
        var e2 = findEl(b.dataset.id); if (!e2) return;
        e2.locked = !e2.locked;
        if (e2.locked && st.selectedId === e2.id) st.selectedId = null;
        commit(); ws.renderPanel();
        return;
      }
      case 'layerMove': {
        var e3 = findEl(b.dataset.id); if (!e3) return;
        moveLayer(e3, Number(b.dataset.dir) || 1);
        return;
      }
      case 'bgPreset': {
        var preset = null;
        (ws.BG_PRESETS || []).forEach(function (p) { if (p.id === b.dataset.preset) preset = p; });
        if (!preset) return;
        page.background = LZ.clone(preset.bg);
        commit(); ws.renderPanel();
        return;
      }
      case 'setBgType': {
        if (!page.background) page.background = LZ.presetBackground();
        page.background.type = b.dataset.val;
        if (b.dataset.val !== 'none') {
          if (!LZ.isHex(page.background.color || '')) page.background.color = '#FFFFFF';
          if (!LZ.isHex(page.background.color2 || '')) page.background.color2 = '#6366F1';
          if (page.background.color.length !== 7) page.background.color = '#FFFFFF';
        }
        commit(); ws.renderPanel();
        return;
      }
      case 'applyBgAll': {
        var bg = LZ.clone(page.background);
        st.project.pages.forEach(function (p) { p.background = LZ.clone(bg); });
        commit(); ws.renderPanel();
        app.toast('Fondo aplicado a todas las páginas', 'ok');
        return;
      }
      case 'applyPageSize': {
        var wi = $('pg-w'), hi = $('pg-h');
        var w = LZ.clamp(Math.round(Number(wi && wi.value) || page.width), 16, 8000);
        var h = LZ.clamp(Math.round(Number(hi && hi.value) || page.height), 16, 8000);
        var all = $('pg-all') && $('pg-all').checked;
        if (all) st.project.pages.forEach(function (p) { p.width = w; p.height = h; });
        else { page.width = w; page.height = h; }
        st.manualZoom = false;
        ws.reflowAllPages();
        ws.fitAndDraw(); ws.renderPanel();
        ws.pushHistory(); ws.scheduleSave();
        app.toast('Tamaño: ' + w + ' × ' + h + ' px', 'ok');
        return;
      }
      case 'paletteAdd': {
        var pin = $('pal-new');
        var cnew = pin ? String(pin.value || '').toLowerCase() : '';
        if (!LZ.isHex(cnew) || cnew.length !== 7) { app.toast('Color no válido', 'error'); return; }
        if (st.project.palette.indexOf(cnew) < 0) st.project.palette.push(cnew);
        commit(); ws.renderPanel();
        return;
      }
      case 'paletteRemove': {
        var crm = b.dataset.color;
        st.project.palette = st.project.palette.filter(function (c) { return c !== crm; });
        commit(); ws.renderPanel();
        return;
      }
      case 'selectPage': ws.switchPage(Number(b.dataset.idx)); return;
      case 'addPage': addPage(); return;
      case 'dupPage': dupPage(); return;
      case 'delPage': delPage(); return;
      case 'pageMove': pageMove(Number(b.dataset.dir) || 0); return;
      default: return;
    }
  }
  function findEl(id) {
    var page = ws.activePage();
    if (!page) return null;
    for (var i = 0; i < page.elements.length; i++) if (page.elements[i].id === id) return page.elements[i];
    return null;
  }

  /* ============ atajos de teclado ============ */
  function isTyping(t) {
    if (!t) return false;
    var tag = t.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable;
  }
  function pasteClipboard() {
    if (!st.clipboard) return;
    var page = ws.activePage();
    var src = st.clipboard;
    var c = LZ.clone(src);
    c.id = LZ.uid(src.type === 'text' ? 't' : (src.type === 'shape' ? 's' : 'i'));
    c.x += 24; c.y += 24; c.locked = false;
    if (c.type === 'text') LZ.reflowText(c);
    page.elements.push(c);
    ws.selectElement(c.id);
    ws.pushHistory(); ws.scheduleSave(); ws.requestDraw();
  }
  function onKeyDown(ev) {
    if (st.view !== 'editor' || !st.project || app.state.modalOpen) return;
    if (isTyping(ev.target)) return;
    var mod = ev.ctrlKey || ev.metaKey;
    var k = ev.key;
    if (k === 'Escape') { if (st.selectedId) { ws.selectElement(null); } return; }
    if (k === 'Delete' || k === 'Backspace') {
      /* Retroceso sin selección no debe navegar atrás en el navegador. */
      if (k === 'Backspace') ev.preventDefault();
      var el = ws.selectedEl();
      if (el) { ev.preventDefault(); deleteEl(el); }
      return;
    }
    if (mod && (k === 'z' || k === 'Z')) { ev.preventDefault(); if (ev.shiftKey) ws.redo(); else ws.undo(); return; }
    if (mod && (k === 'y' || k === 'Y')) { ev.preventDefault(); ws.redo(); return; }
    if (mod && (k === 'd' || k === 'D')) { ev.preventDefault(); var e2 = ws.selectedEl(); if (e2) duplicateEl(e2); return; }
    if (mod && (k === 'c' || k === 'C')) { var e3 = ws.selectedEl(); if (e3) { st.clipboard = LZ.clone(e3); app.toast('Elemento copiado'); } return; }
    if (mod && (k === 'v' || k === 'V')) { if (st.clipboard) { ev.preventDefault(); pasteClipboard(); } return; }
    if (mod && (k === 's' || k === 'S')) {
      ev.preventDefault();
      ws.saveNow().then(function () { app.toast('Guardado', 'ok'); });
      return;
    }
    if (k.indexOf('Arrow') === 0) {
      var e4 = ws.selectedEl();
      if (!e4 || e4.locked) return;
      ev.preventDefault();
      var step = ev.shiftKey ? 10 : 1;
      if (k === 'ArrowLeft') e4.x -= step;
      else if (k === 'ArrowRight') e4.x += step;
      else if (k === 'ArrowUp') e4.y -= step;
      else e4.y += step;
      ws.pushHistory(); ws.scheduleSave(); ws.requestDraw();
      if (ws.refreshControlValues) ws.refreshControlValues();
    }
  }

  /* ============ vinculación ============ */
  ws.bindPanel = function () {
    if (bound) return;
    bound = true;
    var tabs = $('tabs'), body = $('panel-body'), fileImg = $('file-image');
    tabs.addEventListener('click', function (ev) {
      var tb = ev.target.closest('[data-tab]');
      if (!tb || tb.disabled) return;
      ws.setTab(tb.dataset.tab);
    });
    body.addEventListener('click', onPanelClick);
    body.addEventListener('input', onPanelInput);
    body.addEventListener('change', onPanelChange);

    fileImg.multiple = true;
    fileImg.addEventListener('change', function (ev) {
      var files = Array.prototype.slice.call(ev.target.files || []);
      ev.target.value = '';
      var target = st.imageTarget || null;
      st.imageTarget = null;
      if (files.length) handleFiles(files, target);
    });

    window.addEventListener('paste', function (ev) {
      if (st.view !== 'editor' || !st.project || app.state.modalOpen) return;
      if (isTyping(ev.target)) return;
      var items = (ev.clipboardData && ev.clipboardData.items) || [];
      var files = [];
      for (var i = 0; i < items.length; i++) {
        if (items[i].kind === 'file' && items[i].type && items[i].type.indexOf('image/') === 0) {
          var f = items[i].getAsFile();
          if (f) files.push(f);
        }
      }
      if (files.length) { ev.preventDefault(); st.clipboard = null; handleFiles(files, null); }
    });

    var view = $('view-editor');
    view.addEventListener('dragover', function (ev) {
      if (st.view !== 'editor' || !ev.dataTransfer) return;
      var types = ev.dataTransfer.types || [];
      if (Array.prototype.indexOf.call(types, 'Files') >= 0) ev.preventDefault();
    });
    view.addEventListener('drop', function (ev) {
      if (st.view !== 'editor' || !ev.dataTransfer || !ev.dataTransfer.files) return;
      var imgs = Array.prototype.filter.call(ev.dataTransfer.files, function (f) { return /^image\//.test(f.type); });
      if (imgs.length) { ev.preventDefault(); handleFiles(imgs, null); }
    });

    document.addEventListener('keydown', onKeyDown);
  };

  LZ.actions = {
    newPage: addPage, dupPage: dupPage, addChart: addChartEl,
    applyTemplate: applyTemplate, addAssetImage: addAssetImage
  };
})();

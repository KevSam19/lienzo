/* Lienzo — inicio, modales, importación/exportación y arranque. */
(function () {
  'use strict';
  var LZ = window.LZ;
  var app = (LZ.app = LZ.app || {});
  var ICONS = {
    back: '<path d="M15 18l-6-6 6-6"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>',
    redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/>',
    download: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 19h16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    text: '<path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>',
    shapes: '<circle cx="8" cy="8" r="4"/><rect x="12" y="12" width="8" height="8" rx="1.5"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
    pages: '<rect x="7" y="3" width="14" height="18" rx="2"/><path d="M3 7v12a2 2 0 002 2h1"/>',
    edit: '<path d="M4 20h4l11-11-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 017.5-2"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.2A9.8 9.8 0 0112 5c6 0 10 7 10 7a17 17 0 01-3.1 3.9M6.3 6.7A17 17 0 002 12s4 7 10 7c1.7 0 3.2-.5 4.6-1.3"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/>',
    up: '<path d="M12 19V5"/><path d="M6 11l6-6 6 6"/>',
    down: '<path d="M12 5v14"/><path d="M6 13l6 6 6-6"/>',
    alignLeft: '<path d="M4 6h16M4 12h10M4 18h13"/>',
    alignCenter: '<path d="M4 6h16M7 12h10M5 18h14"/>',
    alignRight: '<path d="M4 6h16M10 12h10M7 18h13"/>',
    alignTop: '<path d="M6 4v16M12 4v10M18 4v13"/>',
    alignMiddle: '<path d="M6 4v16M12 7v10M18 5v14"/>',
    alignBottom: '<path d="M6 4v16M12 10v10M18 7v13"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    grid: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 4v16M15 4v16"/>',
    sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/>',
    orderFront: '<rect x="8" y="4" width="12" height="12" rx="2"/><path d="M4 8v10a2 2 0 002 2h10"/>',
    orderBack: '<rect x="4" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>',
    flipH: '<path d="M12 3v18"/><path d="M8 7L3 12l5 5V7zM16 7l5 5-5 5V7z"/>',
    flipV: '<path d="M3 12h18"/><path d="M7 8l5-5 5 5H7zM7 16l5 5 5-5H7z"/>',
    reset: '<path d="M4 12a8 8 0 108-8"/><path d="M4 4v5h5"/>',
    star: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.1L12 17l-5.6 3 1.2-6.1L3 9.6l6.3-.8L12 3z"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    chart: '<path d="M4 20h16"/><rect x="6" y="11" width="3" height="9" rx="1"/><rect x="11" y="6" width="3" height="14" rx="1"/><rect x="16" y="9" width="3" height="11" rx="1"/>',
    save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3"/><rect x="8" y="14" width="8" height="7"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
    center: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'
  };
  app.ICONS = ICONS;
  app.icon = function (name, extra) {
    return '<svg class="ico ' + (extra || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.info) + '</svg>';
  };

  app.state = {
    view: 'home', project: null, pageIndex: 0, selectedId: null, tab: 'elements', sheetOpen: false,
    zoom: 1, manualZoom: false, guides: [], clipboard: null,
    history: [], hIndex: -1, saveTimer: null,
    drag: null, pointers: new Map(), pinch: null, suppressPointer: false,
    showGrid: false, lastTap: null, modalHandler: null, confirmResolve: null,
    modalOpen: false, imageTarget: null,
    homeProjects: [], templateCache: {}, exporting: false, prefs: {}
  };

  app.$ = function (id) { return document.getElementById(id); };

  /* ---------- preferencias y avisos ---------- */
  app.loadPrefs = function () {
    try { app.state.prefs = JSON.parse(localStorage.getItem('lienzo:prefs') || '{}') || {}; } catch (e) { app.state.prefs = {}; }
    app.state.showGrid = !!app.state.prefs.showGrid;
  };
  app.savePrefs = function () {
    try { localStorage.setItem('lienzo:prefs', JSON.stringify(app.state.prefs)); } catch (e) {}
  };

  app.toast = function (msg, kind) {
    var root = app.$('toast-root');
    if (!root) return;
    var d = document.createElement('div');
    d.className = 'toast ' + (kind || '');
    d.textContent = msg;
    root.appendChild(d);
    while (root.children.length > 3) root.removeChild(root.firstChild);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2800);
  };

  /* ---------- modales ---------- */
  app.openModal = function (html, handler, opts) {
    opts = opts || {};
    var root = app.$('modal-root');
    root.innerHTML = '<div class="modal-backdrop"' + (opts.static ? ' data-static="1"' : '') + '><div class="modal" role="dialog" aria-modal="true">' + html + '</div></div>';
    root.classList.add('open');
    app.state.modalOpen = true;
    app.state.modalHandler = handler || null;
    var focusEl = root.querySelector('[autofocus]');
    if (focusEl) setTimeout(function () { try { focusEl.focus(); } catch (e) {} }, 60);
  };
  app.closeModal = function () {
    var root = app.$('modal-root');
    root.innerHTML = '';
    root.classList.remove('open');
    app.state.modalOpen = false;
    app.state.modalHandler = null;
    app.state.confirmResolve = null;
  };
  app.confirmDialog = function (title, msg, okLabel, danger) {
    return new Promise(function (resolve) {
      app.state.confirmResolve = resolve;
      app.openModal(
        '<h2>' + LZ.escapeHtml(title) + '</h2><p class="sub">' + LZ.escapeHtml(msg) + '</p>' +
        '<div class="modal-actions"><button class="btn ghost" type="button" data-cf="no">Cancelar</button>' +
        '<button class="btn ' + (danger ? 'danger' : 'primary') + '" type="button" data-cf="yes">' + LZ.escapeHtml(okLabel || 'Aceptar') + '</button></div>',
        null, { static: true }
      );
    });
  };

  /* ---------- inicio ---------- */
  app.formatDate = function (ts) {
    if (!ts) return '';
    var d = new Date(ts), now = new Date();
    var sameDay = d.toDateString() === now.toDateString();
    var y = new Date(now.getTime() - 86400000);
    if (sameDay) return 'Hoy ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    if (d.toDateString() === y.toDateString()) return 'Ayer';
    return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
  };

  app.templateThumb = function (tpl) {
    var cache = app.state.templateCache;
    if (cache[tpl.id]) return cache[tpl.id];
    try {
      var rec = LZ.buildTemplate(tpl.id);
      var page = rec.pages[0];
      var c = document.createElement('canvas');
      c.width = 300; c.height = Math.max(1, Math.round(300 * page.height / page.width));
      var ctx = c.getContext('2d');
      ctx.setTransform(c.width / page.width, 0, 0, c.height / page.height, 0, 0);
      LZ.renderPage(ctx, page, { k: c.width / page.width });
      var url = c.toDataURL('image/jpeg', 0.82);
      cache[tpl.id] = url;
      return url;
    } catch (e) { return ''; }
  };

  app.renderTemplates = function () {
    var grid = app.$('tpl-grid');
    if (!grid) return;
    var html = '';
    LZ.TEMPLATES.forEach(function (tpl) {
      var url = app.templateThumb(tpl);
      html += '<button class="card" type="button" data-tpl="' + tpl.id + '">' +
        '<span class="badge">' + LZ.escapeHtml(tpl.cat) + '</span>' +
        '<span class="thumb">' + (url ? '<img alt="" src="' + url + '">' : '') + '</span>' +
        '<span class="meta"><strong>' + LZ.escapeHtml(tpl.name) + '</strong><small>' + tpl.w + ' × ' + tpl.h + '</small></span></button>';
    });
    grid.innerHTML = html;
  };

  app.renderProjects = function () {
    var grid = app.$('proj-grid');
    var empty = app.$('proj-empty');
    var count = app.$('proj-count');
    if (!grid) return;
    var list = app.state.homeProjects;
    if (count) count.textContent = list.length ? (list.length + (list.length === 1 ? ' diseño' : ' diseños')) : '';
    if (!list.length) {
      grid.innerHTML = '';
      if (empty) empty.classList.remove('hidden');
      return;
    }
    if (empty) empty.classList.add('hidden');
    var html = '';
    list.forEach(function (rec) {
      var pages = (rec.pages || []).length;
      html += '<div class="card" role="button" tabindex="0" data-open="' + LZ.escapeHtml(rec.id) + '">' +
        '<span class="thumb">' + (rec.thumb ? '<img alt="" src="' + LZ.escapeHtml(rec.thumb) + '">' : '') + '</span>' +
        '<button class="del" type="button" data-del="' + LZ.escapeHtml(rec.id) + '" aria-label="Eliminar diseño">' + app.icon('trash') + '</button>' +
        '<span class="meta"><strong>' + LZ.escapeHtml(rec.name || 'Diseño') + '</strong>' +
        '<small>' + pages + (pages === 1 ? ' página' : ' páginas') + ' · ' + app.formatDate(rec.updatedAt) + '</small></span></div>';
    });
    grid.innerHTML = html;
  };

  app.refreshHome = function () {
    return LZ.storage.list().then(function (list) {
      list.sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
      app.state.homeProjects = list;
      app.renderProjects();
    }).catch(function () {
      app.state.homeProjects = [];
      app.renderProjects();
    });
  };

  app.showView = function (name) {
    app.$('view-home').classList.toggle('hidden', name !== 'home');
    app.$('view-editor').classList.toggle('hidden', name !== 'editor');
    app.state.view = name;
    if (name === 'home') { document.body.style.overflow = ''; }
  };

  app.showHome = function () {
    var st = app.state;
    if (st.view === 'editor' && st.project && LZ.workspace) {
      return LZ.workspace.saveNow().then(function () {
        st.project = null; st.selectedId = null; st.drag = null; st.pointers.clear();
        app.showView('home');
        return app.refreshHome();
      });
    }
    st.project = null; st.selectedId = null;
    app.showView('home');
    return app.refreshHome();
  };

  app.enterEditor = function (record) {
    var st = app.state;
    var project = LZ.normalizeProject(record);
    st.project = project;
    st.pageIndex = LZ.clamp(project.activePage || 0, 0, project.pages.length - 1);
    st.selectedId = null; st.tab = 'elements'; st.sheetOpen = false;
    st.history = []; st.hIndex = -1;
    st.guides = []; st.manualZoom = false; st.zoom = 1; st.drag = null; st.pinch = null;
    st.pointers = new Map(); st.suppressPointer = false; st.lastTap = null; st.clipboard = null;
    app.$('proj-name').value = project.name;
    app.showView('editor');
    LZ.workspace.start();
  };

  app.newFromTemplate = function (id) {
    var rec = LZ.buildTemplate(id);
    if (!rec) return;
    LZ.storage.put(rec).catch(function () {}).then(function () { app.enterEditor(rec); });
  };

  app.createBlank = function (w, h, name) {
    var rec = LZ.newProject({ width: w, height: h, name: name || 'Diseño sin título' });
    LZ.storage.put(rec).catch(function () {}).then(function () { app.enterEditor(rec); });
  };

  /* ---------- modal de tamaño ---------- */
  app.openSizeModal = function () {
    var html = '<button class="modal-close" type="button" data-modal-close aria-label="Cerrar">' + app.icon('close') + '</button>' +
      '<h2>Nuevo diseño</h2><p class="sub">Elige un tamaño o escribe medidas personalizadas (px).</p><div class="size-list">';
    LZ.SIZES.forEach(function (g) {
      html += '<div><h4>' + LZ.escapeHtml(g.group) + '</h4>';
      g.items.forEach(function (it) {
        html += '<button class="size-opt" type="button" data-size-w="' + it.w + '" data-size-h="' + it.h + '" data-size-name="' + LZ.escapeHtml(it.name) + '">' +
          '<span>' + LZ.escapeHtml(it.name) + '</span><small>' + it.w + ' × ' + it.h + '</small></button>';
      });
      html += '</div>';
    });
    html += '</div><hr class="divider"><h4 style="margin:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.7px;color:var(--muted)">Personalizado</h4>' +
      '<div class="custom-size"><label class="field"><span>Ancho (px)</span><input class="inp" id="sz-w" type="number" min="16" max="8000" value="1080" inputmode="numeric"></label>' +
      '<label class="field"><span>Alto (px)</span><input class="inp" id="sz-h" type="number" min="16" max="8000" value="1080" inputmode="numeric"></label>' +
      '<button class="btn primary" type="button" id="sz-create">Crear</button></div>';
    app.openModal(html, function (ev, type) {
      var t = ev.target.closest ? ev.target.closest('[data-size-w],#sz-create') : null;
      if (type !== 'click' || !t) return;
      if (t.id === 'sz-create') {
        var w = LZ.clamp(Math.round(Number(app.$('sz-w').value) || 1080), 16, 8000);
        var h = LZ.clamp(Math.round(Number(app.$('sz-h').value) || 1080), 16, 8000);
        app.closeModal();
        app.createBlank(w, h, 'Diseño sin título');
      } else {
        app.closeModal();
        app.createBlank(Number(t.dataset.sizeW), Number(t.dataset.sizeH), t.dataset.sizeName.replace(/ · /g, ' '));
      }
    });
  };

  /* ---------- importar proyecto ---------- */
  app.importProjectText = function (text) {
    var data;
    try { data = JSON.parse(text); } catch (e) { throw new Error('El archivo no es un proyecto JSON válido'); }
    var rec = LZ.normalizeProject(data);
    rec.id = LZ.uid('p');
    rec.createdAt = Date.now(); rec.updatedAt = Date.now();
    if (!rec.name) rec.name = 'Diseño importado';
    return rec;
  };
  app.importProjectFile = function (file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var rec = app.importProjectText(String(reader.result || ''));
        LZ.storage.put(rec).then(function () {
          app.toast('Proyecto importado', 'ok');
        }, function (e) {
          app.toast('Proyecto abierto, pero no se pudo guardar: ' + (e && e.message ? e.message : e), 'error');
        }).then(function () { app.enterEditor(rec); });
      } catch (e) { app.toast(e.message || 'No se pudo importar', 'error'); }
    };
    reader.onerror = function () { app.toast('No se pudo leer el archivo', 'error'); };
    reader.readAsText(file);
  };

  /* ---------- exportación ---------- */
  app.blobToBase64 = function (blob) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { var s = String(fr.result || ''); resolve(s.slice(s.indexOf(',') + 1)); };
      fr.onerror = function () { reject(new Error('No se pudo leer la imagen')); };
      fr.readAsDataURL(blob);
    });
  };
  app.dataUrlToBlob = function (dataUrl) {
    var parts = dataUrl.split(',');
    var mime = (parts[0].match(/:(.*?);/) || [null, 'application/octet-stream'])[1];
    var bin = atob(parts[1] || '');
    var len = bin.length, arr = new Uint8Array(len);
    for (var i = 0; i < len; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  };
  app.canvasToBlob = function (canvas, mime, quality) {
    return new Promise(function (resolve) {
      if (canvas.toBlob) {
        canvas.toBlob(function (b) {
          if (b) return resolve(b);
          try { resolve(app.dataUrlToBlob(canvas.toDataURL(mime, quality))); } catch (e) { resolve(null); }
        }, mime, quality);
      } else {
        try { resolve(app.dataUrlToBlob(canvas.toDataURL(mime, quality))); } catch (e) { resolve(null); }
      }
    });
  };
  app.saveBlob = function (blob, filename) {
    if (window.LienzoAndroid && typeof window.LienzoAndroid.saveBase64 === 'function') {
      return app.blobToBase64(blob).then(function (b64) {
        var res = window.LienzoAndroid.saveBase64(filename, blob.type || 'application/octet-stream', b64);
        if (/^(Error|No se pudo)/.test(String(res || ''))) throw new Error(String(res));
        app.toast(res || ('Guardado: ' + filename), 'ok');
        return true;
      });
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1500);
    app.toast('Descargado: ' + filename, 'ok');
    return Promise.resolve(true);
  };

  app.openExportModal = function () {
    var st = app.state;
    if (st.exporting) return;
    var page = LZ.workspace.activePage();
    if (!page) return;
    var baseName = LZ.slug(st.project.name) || 'diseno';
    var html = '<button class="modal-close" type="button" data-modal-close aria-label="Cerrar">' + app.icon('close') + '</button>' +
      '<h2>Exportar diseño</h2><p class="sub">Sin marcas de agua · resolución completa · gratis.</p>' +
      '<div class="ctl"><div class="ctl-label"><b>Formato</b></div><div class="seg" id="ex-format">' +
      '<button type="button" data-fmt="png" class="on">PNG</button><button type="button" data-fmt="jpg">JPG</button><button type="button" data-fmt="webp">WebP</button></div></div>' +
      '<div class="ctl"><div class="ctl-label"><b>Escala</b><span id="ex-dims"></span></div><div class="seg" id="ex-scale">' +
      '<button type="button" data-scale="0.5">0.5×</button><button type="button" data-scale="1" class="on">1×</button><button type="button" data-scale="2">2×</button><button type="button" data-scale="3">3×</button></div></div>' +
      '<div class="ctl" id="ex-quality-row" style="display:none"><div class="ctl-label"><b>Calidad</b><output id="ex-quality-out">92%</output></div>' +
      '<div class="range-row"><input type="range" id="ex-quality" min="40" max="100" step="1" value="92"></div></div>' +
      '<label class="switch-row" id="ex-transparent-row"><input type="checkbox" id="ex-transparent"> <span>Fondo transparente (solo PNG)</span></label>' +
      '<div class="ctl"><div class="ctl-label"><b>Nombre del archivo</b></div><input class="inp" id="ex-name" type="text" maxlength="80" value="' + LZ.escapeHtml(baseName) + '"></div>' +
      '<p class="hint" id="ex-status"></p>' +
      '<div class="modal-actions"><button class="btn primary block" type="button" data-ex="one">' + app.icon('download') + ' Descargar página actual</button></div>' +
      '<div class="modal-actions"><button class="btn ghost" type="button" data-ex="all">Descargar las ' + st.project.pages.length + ' páginas</button>' +
      '<button class="btn ghost" type="button" data-ex="share" id="ex-share">Compartir</button></div>' +
      '<div class="modal-actions"><button class="btn ghost block" type="button" data-ex="project">' + app.icon('layers') + ' Guardar proyecto (.json)</button></div>' +
      '<p class="hint">El proyecto guarda páginas, capas, textos e imágenes. Puedes volver a abrirlo desde Inicio › Importar proyecto.</p>';
    app.openModal(html, function (ev, type) {
      if (type === 'click') {
        var fmtBtn = ev.target.closest('[data-fmt]');
        var scBtn = ev.target.closest('[data-scale]');
        var exBtn = ev.target.closest('[data-ex]');
        if (fmtBtn) {
          app.$('ex-format').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b === fmtBtn); });
          var isPng = fmtBtn.dataset.fmt === 'png';
          app.$('ex-quality-row').style.display = isPng ? 'none' : '';
          app.$('ex-transparent-row').style.display = isPng ? '' : 'none';
          app.updateExportInfo();
        } else if (scBtn) {
          app.$('ex-scale').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b === scBtn); });
          app.updateExportInfo();
        } else if (exBtn) {
          var mode = exBtn.dataset.ex;
          if (mode === 'share') app.shareCurrent();
          else if (mode === 'project') app.exportProjectJSON();
          else app.runExport(mode === 'all');
        }
      } else if (type === 'input') {
        if (ev.target.id === 'ex-quality') { app.$('ex-quality-out').textContent = ev.target.value + '%'; }
      }
    });
    app.updateExportInfo();
    var shareBtn = app.$('ex-share');
    if (shareBtn) {
      var canShare = !!(navigator.share && window.File && navigator.canShare);
      if (canShare) {
        try { canShare = navigator.canShare({ files: [new File([new Blob(['x'], { type: 'image/png' })], 'a.png', { type: 'image/png' })] }); } catch (e) { canShare = false; }
      }
      if (!canShare) shareBtn.style.display = 'none';
    }
  };

  app.exportOpts = function () {
    var fmt = 'png';
    var onFmt = app.$('ex-format') ? app.$('ex-format').querySelector('button.on') : null;
    if (onFmt) fmt = onFmt.dataset.fmt;
    var scale = 1;
    var onSc = app.$('ex-scale') ? app.$('ex-scale').querySelector('button.on') : null;
    if (onSc) scale = Number(onSc.dataset.scale) || 1;
    var q = app.$('ex-quality') ? Number(app.$('ex-quality').value) / 100 : 0.92;
    var transparent = !!(app.$('ex-transparent') && app.$('ex-transparent').checked) && fmt === 'png';
    var name = app.$('ex-name') ? LZ.slug(app.$('ex-name').value) || 'diseno' : 'diseno';
    var mime = fmt === 'png' ? 'image/png' : (fmt === 'jpg' ? 'image/jpeg' : 'image/webp');
    return { fmt: fmt, scale: scale, quality: q, transparent: transparent, name: name, mime: mime };
  };
  app.EXPORT_MAX_SIDE = 12000;
  app.EXPORT_MAX_PIXELS = 64000000;
  app.exportTooBig = function (page, scale) {
    if (!page) return false;
    var w = Math.max(1, Math.round(page.width * scale));
    var h = Math.max(1, Math.round(page.height * scale));
    return w > app.EXPORT_MAX_SIDE || h > app.EXPORT_MAX_SIDE || w * h > app.EXPORT_MAX_PIXELS;
  };
  app.updateExportInfo = function () {
    var page = LZ.workspace.activePage();
    if (!page || !app.$('ex-dims')) return;
    var o = app.exportOpts();
    var tooBig = app.exportTooBig(page, o.scale);
    app.$('ex-dims').textContent = Math.max(1, Math.round(page.width * o.scale)) + ' × ' + Math.max(1, Math.round(page.height * o.scale)) + ' px' + (tooBig ? ' · demasiado grande' : '');
    var status = app.$('ex-status');
    if (status) {
      if (tooBig) status.textContent = 'Demasiado grande: baja la escala o reduce la página.';
      else if (/^Demasiado grande/.test(status.textContent)) status.textContent = '';
    }
  };

  app.exportPageBlob = function (page, o) {
    /* Solo PNG puede conservar transparencia; el resto lleva fondo blanco. */
    var transparent = o.fmt === 'png' && !!o.transparent;
    return LZ.renderToCanvas(page, o.scale, {
      assets: app.state.project.assets, transparent: transparent, whiteUnderlay: !transparent
    }).then(function (canvas) {
      return app.canvasToBlob(canvas, o.mime, o.quality);
    }).then(function (blob) {
      if (!blob) throw new Error('El navegador no pudo generar la imagen');
      return blob;
    });
  };

  app.exportProjectJSON = function () {
    var st = app.state, p = st.project;
    if (!p || st.exporting) return;
    st.exporting = true;
    var out = {
      format: 'lienzo-project', version: 1,
      name: p.name, palette: p.palette, assets: p.assets, pages: p.pages, activePage: st.pageIndex
    };
    var blob = new Blob([JSON.stringify(out)], { type: 'application/json' });
    var status = app.$('ex-status');
    if (status) status.textContent = 'Generando proyecto…';
    app.saveBlob(blob, (LZ.slug(p.name) || 'diseno') + '.json').then(function () {
      if (status) status.textContent = 'Proyecto exportado.';
    }).catch(function (e) {
      app.toast('No se pudo exportar el proyecto: ' + (e && e.message ? e.message : e), 'error');
      if (status) status.textContent = '';
    }).then(function () { st.exporting = false; });
  };

  app.runExport = function (allPages) {
    var st = app.state;
    if (st.exporting) return;
    var o = app.exportOpts();
    var pages = allPages ? st.project.pages.slice() : [LZ.workspace.activePage()];
    var status = app.$('ex-status');
    var tooBig = pages.some(function (pg) { return app.exportTooBig(pg, o.scale); });
    if (tooBig) {
      app.toast('Exportación demasiado grande: baja la escala o reduce la página', 'error');
      if (status) status.textContent = 'Demasiado grande: baja la escala o reduce la página.';
      return;
    }
    if (status) status.textContent = 'Generando ' + (pages.length > 1 ? pages.length + ' imágenes' : 'imagen') + '…';
    st.exporting = true;
    var chain = Promise.resolve();
    var total = pages.length;
    var failed = false;
    pages.forEach(function (page, i) {
      chain = chain.then(function () {
        return app.exportPageBlob(page, o).then(function (blob) {
          var num = total > 1 ? '-' + (i + 1 < 10 ? '0' : '') + (i + 1) : '';
          var fn = o.name + num + '.' + o.fmt;
          return app.saveBlob(blob, fn);
        });
      });
    });
    chain.catch(function (e) {
      failed = true;
      app.toast('Error al exportar: ' + (e && e.message ? e.message : e), 'error');
    }).then(function () {
      st.exporting = false;
      if (st.modalOpen && app.$('ex-status')) {
        var btn = app.$('modal-root').querySelector('[data-ex="one"]');
        if (btn) btn.disabled = false;
        if (status) status.textContent = failed
          ? 'No se pudo exportar. Revisa el espacio disponible e inténtalo de nuevo.'
          : 'Listo. Si no ves el archivo, revisa tu carpeta de descargas.';
      }
    });
  };

  app.shareCurrent = function () {
    var st = app.state;
    if (st.exporting) return;
    var o = app.exportOpts();
    var page = LZ.workspace.activePage();
    if (app.exportTooBig(page, o.scale)) {
      app.toast('Exportación demasiado grande: baja la escala o reduce la página', 'error');
      return;
    }
    st.exporting = true;
    app.exportPageBlob(page, o).then(function (blob) {
      var file = new File([blob], o.name + '.' + o.fmt, { type: o.mime });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        return navigator.share({ files: [file], title: st.project.name });
      }
      throw new Error('Compartir no está disponible aquí; usa Descargar');
    }).catch(function (e) {
      if (e && e.name === 'AbortError') return;
      app.toast((e && e.message) || 'No se pudo compartir', 'error');
    }).then(function () {
      st.exporting = false;
      if (st.modalOpen && app.$('ex-status')) app.$('ex-status').textContent = '';
    });
  };

  /* ---------- menú "Más" ---------- */
  app.openMoreMenu = function () {
    function opt(action, iconName, label) {
      return '<button class="tile wide" type="button" data-more="' + action + '">' + app.icon(iconName) + '<span>' + label + '</span></button>';
    }
    var html = '<button class="modal-close" type="button" data-modal-close aria-label="Cerrar">' + app.icon('close') + '</button>' +
      '<h2>Más opciones</h2><p class="sub">Guarda, exporta y gestiona tu diseño.</p>' +
      '<div class="grid-btns" style="grid-template-columns:repeat(2,minmax(0,1fr))">' +
      opt('save', 'save', 'Guardar ahora') +
      opt('export', 'download', 'Exportar imagen') +
      opt('json', 'pages', 'Exportar proyecto') +
      opt('newPage', 'plus', 'Nueva página') +
      opt('diag', 'info', 'Diagnóstico') +
      opt('about', 'sparkles', 'Acerca de') +
      '</div>';
    app.openModal(html, function (ev, type) {
      if (type !== 'click') return;
      var b = ev.target.closest ? ev.target.closest('[data-more]') : null;
      if (!b) return;
      var a = b.dataset.more;
      app.closeModal();
      if (a === 'save') {
        LZ.workspace.saveNow().then(function () { app.toast('Diseño guardado', 'ok'); });
      } else if (a === 'export' || a === 'json') {
        app.openExportModal();
      } else if (a === 'newPage' && LZ.actions && LZ.actions.newPage) {
        LZ.actions.newPage();
      } else if (a === 'diag') {
        app.openDiagnostics();
      } else if (a === 'about') {
        app.openModal('<button class="modal-close" type="button" data-modal-close aria-label="Cerrar">' + app.icon('close') + '</button>' +
          '<h2>Lienzo</h2><p class="sub">Editor de diseño gráfico gratuito, sin cuentas, sin marcas de agua y 100 % sin conexión.</p>' +
          '<p class="hint">Todo se guarda en este dispositivo. Puedes exportar tantas imágenes como quieras en PNG, JPG o WebP.</p>' +
          '<div class="modal-actions"><button class="btn primary block" type="button" data-modal-close>Entendido</button></div>');
      }
    });
  };

  /* ---------- diagnóstico ---------- */
  app.openDiagnostics = function () {
    app.openModal('<button class="modal-close" type="button" data-modal-close aria-label="Cerrar">' + app.icon('close') + '</button>' +
      '<h2>Diagnóstico</h2><p class="sub">Comprobación interna de Lienzo en este dispositivo.</p><div id="diag-body">Ejecutando…</div>' +
      '<div class="modal-actions"><button class="btn ghost block" type="button" data-modal-close>Cerrar</button></div>');
    var run;
    try { run = LZ.selftest && LZ.selftest.run ? LZ.selftest.run() : Promise.resolve([]); }
    catch (e) { run = Promise.reject(e); }
    Promise.resolve(run).then(function (results) {
      var body = app.$('diag-body');
      if (!body) return;
      var pass = 0;
      var html = '<div class="layer-list">';
      results.forEach(function (r) {
        if (r.ok) pass++;
        html += '<div class="layer"><span class="lname" style="white-space:normal">' +
          '<span style="color:' + (r.ok ? 'var(--ok)' : 'var(--danger)') + ';font-weight:700">' + (r.ok ? '✓' : '✗') + '</span> ' +
          LZ.escapeHtml(r.name) + (r.detail ? ' <small style="color:var(--muted)">— ' + LZ.escapeHtml(r.detail) + '</small>' : '') + '</span></div>';
      });
      html += '</div><p class="hint">' + pass + ' de ' + results.length + ' comprobaciones correctas.</p>';
      body.innerHTML = html;
    }).catch(function (e) {
      var body = app.$('diag-body');
      if (body) body.textContent = 'No se pudo completar el diagnóstico: ' + (e && e.message ? e.message : e);
    });
  };

  /* ---------- delegación global de modales ---------- */
  function bindModalRoot() {
    var root = app.$('modal-root');
    root.addEventListener('click', function (ev) {
      var cf = ev.target.closest ? ev.target.closest('[data-cf]') : null;
      if (cf) {
        var val = cf.dataset.cf === 'yes';
        var resolve = app.state.confirmResolve;
        app.state.confirmResolve = null;
        app.closeModal();
        if (resolve) resolve(val);
        return;
      }
      if (ev.target.closest && ev.target.closest('[data-modal-close]')) { app.closeModal(); return; }
      if (ev.target.classList && ev.target.classList.contains('modal-backdrop')) {
        if (!ev.target.dataset.static) app.closeModal();
        return;
      }
      if (app.state.modalHandler) app.state.modalHandler(ev, 'click');
    });
    root.addEventListener('input', function (ev) { if (app.state.modalHandler) app.state.modalHandler(ev, 'input'); });
    root.addEventListener('change', function (ev) { if (app.state.modalHandler) app.state.modalHandler(ev, 'change'); });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && app.state.modalOpen && !app.state.confirmResolve) app.closeModal();
    });
  }

  /* ---------- inicio ---------- */
  app.init = function () {
    app.loadPrefs();
    bindModalRoot();
    app.$('btn-new').addEventListener('click', app.openSizeModal);
    app.$('btn-import').addEventListener('click', function () { app.$('file-project').click(); });
    app.$('file-project').addEventListener('change', function (ev) {
      var f = ev.target.files && ev.target.files[0];
      ev.target.value = '';
      if (f) app.importProjectFile(f);
    });
    app.$('btn-diag').addEventListener('click', app.openDiagnostics);
    app.$('tpl-grid').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-tpl]');
      if (btn) app.newFromTemplate(btn.dataset.tpl);
    });
    app.$('proj-grid').addEventListener('click', function (ev) {
      var del = ev.target.closest('[data-del]');
      if (del) {
        ev.stopPropagation();
        var id = del.dataset.del;
        app.confirmDialog('Eliminar diseño', 'Se borrará este diseño del dispositivo. No se puede deshacer.', 'Eliminar', true).then(function (ok) {
          if (!ok) return;
          LZ.storage.remove(id).then(function () { app.toast('Diseño eliminado'); app.refreshHome(); });
        });
        return;
      }
      var card = ev.target.closest('[data-open]');
      if (card) app.openProject(card.dataset.open);
    });
    app.$('proj-grid').addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      if (ev.target.closest && ev.target.closest('[data-del]')) return;
      var card = ev.target.closest('[data-open]');
      if (card) { ev.preventDefault(); app.openProject(card.dataset.open); }
    });
    app.renderTemplates();
    app.showView('home');
    app.refreshHome();
    /* La PWA en navegador usa service worker; dentro del APK los archivos ya son locales. */
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:') &&
        location.hostname !== 'appassets.androidplatform.net') {
      var registerSW = function () { navigator.serviceWorker.register('sw.js').catch(function () {}); };
      if (document.readyState === 'complete') registerSW();
      else window.addEventListener('load', registerSW);
    }
    window.addEventListener('resize', function () {
      if (app.state.view === 'editor' && LZ.workspace) LZ.workspace.onResize();
    });
  };

  app.openProject = function (id) {
    LZ.storage.get(id).then(function (rec) {
      if (!rec) { app.toast('No se encontró el diseño', 'error'); return; }
      try { app.enterEditor(rec); } catch (e) { app.toast('Proyecto dañado: ' + e.message, 'error'); }
    });
  };

  window.addEventListener('error', function (ev) {
    if (ev && ev.message && app.toast) console.error('[Lienzo]', ev.message);
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', app.init);
  else app.init();
})();

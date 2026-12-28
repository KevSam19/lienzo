/* Lienzo — taller de edición: lienzo, gestos, zoom, historial y guardado. */
(function () {
  'use strict';
  var LZ = window.LZ, app = LZ.app, st = app.state;
  var ws = (LZ.workspace = LZ.workspace || {});
  var els = (ws.els = {});
  var bound = false;

  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { return LZ.clamp(v, a, b); }

  ws.activePage = function () { return st.project ? st.project.pages[st.pageIndex] : null; };
  ws.selectedEl = function () {
    var page = ws.activePage();
    if (!page || !st.selectedId) return null;
    for (var i = 0; i < page.elements.length; i++) if (page.elements[i].id === st.selectedId) return page.elements[i];
    return null;
  };
  ws.cacheEls = function () {
    els.scroll = $('stage-scroll'); els.holder = $('canvas-holder');
    els.content = $('content-canvas'); els.overlay = $('overlay-canvas');
    els.panelBody = $('panel-body'); els.tabs = $('tabs'); els.projName = $('proj-name'); els.panel = $('panel'); els.sheet = $('sheet'); els.sheetTitle = $('sheet-title');
    els.holder.style.transform = '';
  };

  /* ---------- inicio del editor ---------- */
  ws.start = function () {
    ws.cacheEls();
    ws.bind();
    if (ws.bindPanel) ws.bindPanel();
    if (!st.tab) st.tab = 'elements';
    if (st.sheetOpen === undefined) st.sheetOpen = false;
    var page = ws.activePage();
    LZ.preloadPageImages(page, st.project.assets).then(function () { ws.requestDraw(); });
    ws.reflowAllPages();
    ws.pushHistory(true);
    if (ws.renderTabs) ws.renderTabs();
    if (ws.renderPanel) ws.renderPanel();
    ws.setSheetOpen(!!st.sheetOpen);
    st.manualZoom = false;
    ws.fitAndDraw();
    ws.updatePagePill();
  };

  /* ---------- zoom ---------- */
  ws.computeFit = function () {
    var page = ws.activePage(); if (!page) return 1;
    var r = els.scroll.getBoundingClientRect();
    var pad = window.innerWidth >= 900 ? 56 : 34;
    var aw = Math.max(40, r.width - pad), ah = Math.max(40, r.height - pad);
    return clamp(Math.min(aw / page.width, ah / page.height), 0.02, 8);
  };
  ws.applyZoomLayout = function () {
    var page = ws.activePage(); if (!page) return;
    var w = Math.max(1, page.width * st.zoom), h = Math.max(1, page.height * st.zoom);
    els.holder.style.width = w + 'px'; els.holder.style.height = h + 'px';
    els.content.style.width = w + 'px'; els.content.style.height = h + 'px';
    els.overlay.style.width = w + 'px'; els.overlay.style.height = h + 'px';
  };
  ws.fitAndDraw = function () {
    st.zoom = ws.computeFit();
    ws.applyZoomLayout();
    ws.requestDraw();
  };
  ws.setZoom = function (z, manual) {
    st.zoom = clamp(z, 0.02, 8);
    if (manual) st.manualZoom = true;
    ws.applyZoomLayout();
    ws.requestDraw();
  };
  ws.setZoomAnchored = function (z, ax, ay) {
    var page = ws.activePage(), sc = els.scroll;
    z = clamp(z, 0.02, 8);
    var hr = els.holder.getBoundingClientRect();
    var dx = (ax - hr.left) / (hr.width || 1) * page.width;
    var dy = (ay - hr.top) / (hr.height || 1) * page.height;
    st.zoom = z; st.manualZoom = true;
    ws.applyZoomLayout();
    var nr = els.holder.getBoundingClientRect();
    sc.scrollLeft += (nr.left + dx / page.width * nr.width) - ax;
    sc.scrollTop += (nr.top + dy / page.height * nr.height) - ay;
    ws.requestDraw();
  };
  ws.updatePagePill = function () {
    var label = document.getElementById('page-pill-label');
    if (!label || !st.project) return;
    label.textContent = (st.pageIndex + 1) + ' / ' + st.project.pages.length;
    var dots = document.getElementById('page-dots');
    if (dots) {
      var n = st.project.pages.length;
      var html = '';
      for (var i = 0; i < n; i++) html += '<i' + (i === st.pageIndex ? ' class="on"' : '') + '></i>';
      dots.innerHTML = html;
    }
  };

  ws.relayoutStage = function () {
    if (st.view !== 'editor' || !st.project) return;
    if (!st.manualZoom) ws.fitAndDraw();
    else { ws.applyZoomLayout(); ws.requestDraw(); }
    ws.updatePagePill();
  };

  ws.setTab = function (tab, open) {
    if (tab === 'edit' && !ws.selectedEl()) tab = 'elements';
    if (open === undefined) open = !(st.tab === tab && st.sheetOpen);
    st.tab = tab;
    st.sheetOpen = !!open;
    if (ws.setSheetOpen) ws.setSheetOpen(st.sheetOpen);
    if (ws.renderTabs) ws.renderTabs();
    if (ws.renderPanel) ws.renderPanel();
    ws.relayoutStage();
    var active = els.tabs && els.tabs.querySelector('.tab.on');
    if (active && active.scrollIntoView) {
      try { active.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } catch (e) {}
    }
  };

  ws.closePanel = function () {
    if (!st.sheetOpen) return;
    st.sheetOpen = false;
    if (ws.setSheetOpen) ws.setSheetOpen(false);
    ws.relayoutStage();
  };

  ws.onResize = function () {
    if (st.view !== 'editor' || !st.project) return;
    if (st.resizeT) clearTimeout(st.resizeT);
    st.resizeT = setTimeout(function () {
      if (!st.manualZoom) ws.fitAndDraw(); else ws.requestDraw();
    }, 90);
  };

  /* ---------- dibujo ---------- */
  ws.requestDraw = function () {
    if (ws._raf) return;
    ws._raf = requestAnimationFrame(function () { ws._raf = null; ws.draw(); });
  };
  function gridStep(page) {
    var steps = [10, 20, 50, 100, 200, 500, 1000];
    for (var i = 0; i < steps.length; i++) if (steps[i] * st.zoom >= 28) return steps[i];
    return 1000;
  }
  function paintContent(page) {
    var cv = els.content, ctx = cv.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    var cw = Math.max(1, Math.round(page.width * st.zoom * dpr));
    var ch = Math.max(1, Math.round(page.height * st.zoom * dpr));
    var maxPix = 14000000;
    if (cw * ch > maxPix) {
      var f = Math.sqrt(maxPix / (cw * ch));
      cw = Math.max(1, Math.round(cw * f)); ch = Math.max(1, Math.round(ch * f));
    }
    if (cv.width !== cw) cv.width = cw;
    if (cv.height !== ch) cv.height = ch;
    var kx = cw / page.width, ky = ch / page.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ctx.setTransform(kx, 0, 0, ky, 0, 0);
    LZ.renderPage(ctx, page, { k: kx, images: LZ.images });
  }
  function paintOverlay(page) {
    var cv = els.overlay, ctx = cv.getContext('2d');
    if (cv.width !== els.content.width) cv.width = els.content.width;
    if (cv.height !== els.content.height) cv.height = els.content.height;
    var kx = cv.width / page.width, ky = cv.height / page.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(kx, 0, 0, ky, 0, 0);
    var u = st.zoom;
    if (st.showGrid) {
      var step = gridStep(page);
      ctx.save();
      ctx.strokeStyle = 'rgba(124,92,255,0.32)';
      ctx.lineWidth = 1 / Math.max(kx, 0.001);
      ctx.beginPath();
      for (var x = step; x < page.width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, page.height); }
      for (var y = step; y < page.height; y += step) { ctx.moveTo(0, y); ctx.lineTo(page.width, y); }
      ctx.stroke();
      ctx.restore();
    }
    if (st.guides && st.guides.length) {
      ctx.save();
      ctx.strokeStyle = '#ff3d8b';
      ctx.lineWidth = Math.max(1.4 / u, 1 / kx);
      ctx.beginPath();
      st.guides.forEach(function (g) {
        if (g.axis === 'x') { ctx.moveTo(g.pos, 0); ctx.lineTo(g.pos, page.height); }
        else { ctx.moveTo(0, g.pos); ctx.lineTo(page.width, g.pos); }
      });
      ctx.stroke();
      ctx.restore();
    }
    var el = ws.selectedEl();
    if (!el || el.visible === false) return;
    var pts = LZ.cornerPoints(el);
    var lineW = Math.max(1.6 / u, 1.2 / kx);
    ctx.save();
    ctx.strokeStyle = '#7c5cff';
    ctx.lineWidth = lineW;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
    ctx.closePath();
    ctx.stroke();
    var hp = LZ.handlePositions(el, u);
    if (hp.rotate) {
      var topMid = LZ.toWorld(el, 0, -el.h / 2);
      ctx.beginPath(); ctx.moveTo(topMid.x, topMid.y); ctx.lineTo(hp.rotate.x, hp.rotate.y); ctx.stroke();
    }
    var r = 8 / u;
    Object.keys(hp).forEach(function (name) {
      var p = hp[name];
      ctx.beginPath();
      if (name === 'rotate') ctx.arc(p.x, p.y, r * 1.05, 0, Math.PI * 2);
      else ctx.rect(p.x - r, p.y - r, r * 2, r * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#7c5cff';
      ctx.lineWidth = Math.max(2 / u, 1.2 / kx);
      ctx.stroke();
    });
    ctx.restore();
  }
  ws.draw = function () {
    if (st.view !== 'editor' || !st.project) return;
    var page = ws.activePage();
    if (!page) return;
    LZ.reflowAll(page);
    paintContent(page);
    paintOverlay(page);
    if ($('zoom-label')) $('zoom-label').textContent = Math.round(st.zoom * 100) + '%';
    ws.updatePagePill();
    ws.updateUndoButtons();
    if (ws.refreshControlValues) ws.refreshControlValues();
    if (st.tab === 'pages' && ws.paintPageThumbsDebounced) ws.paintPageThumbsDebounced();
  };

  /* ---------- historial ---------- */
  ws.snapshot = function () {
    var p = st.project;
    return JSON.stringify({ name: p.name, palette: p.palette, pages: p.pages });
  };
  ws.pushHistory = function (force) {
    if (!st.project) return;
    var s = ws.snapshot();
    if (!force && st.history[st.hIndex] === s) return;
    st.history = st.history.slice(0, st.hIndex + 1);
    st.history.push(s);
    if (st.history.length > 50) st.history.shift();
    st.hIndex = st.history.length - 1;
    ws.updateUndoButtons();
  };
  ws.updateUndoButtons = function () {
    var u = $('btn-undo'), r = $('btn-redo');
    if (u) u.disabled = st.hIndex <= 0;
    if (r) r.disabled = st.hIndex >= st.history.length - 1;
  };
  ws.undo = function () { if (st.hIndex > 0) { st.hIndex--; ws.applyHistory(); } };
  ws.redo = function () { if (st.hIndex < st.history.length - 1) { st.hIndex++; ws.applyHistory(); } };
  ws.reflowAllPages = function () {
    if (!st.project) return;
    st.project.pages.forEach(function (pg) { LZ.reflowAll(pg); });
  };
  ws.applyHistory = function () {
    var s = st.history[st.hIndex]; if (!s) return;
    var data = JSON.parse(s), p = st.project;
    p.name = data.name; p.palette = data.palette; p.pages = data.pages;
    if (st.pageIndex >= p.pages.length) st.pageIndex = p.pages.length - 1;
    var page = ws.activePage();
    var sel = null;
    if (st.selectedId) {
      for (var i = 0; i < page.elements.length; i++) if (page.elements[i].id === st.selectedId) sel = page.elements[i];
      if (!sel || sel.locked) st.selectedId = null;
    }
    if (!st.selectedId && st.tab === 'edit') st.tab = 'elements';
    els.projName.value = p.name;
    LZ.preloadPageImages(page, p.assets).then(function () { ws.requestDraw(); });
    ws.reflowAllPages();
    if (ws.renderTabs) ws.renderTabs();
    if (ws.renderPanel) ws.renderPanel();
    ws.applyZoomLayout();
    ws.draw();
    ws.scheduleSave();
  };

  /* ---------- guardado ---------- */
  ws.scheduleSave = function () {
    clearTimeout(st.saveTimer);
    st.saveTimer = setTimeout(function () { ws.saveNow(); }, 700);
  };
  ws.makeThumb = function (rec) {
    try {
      var page = rec.pages[0];
      var c = document.createElement('canvas');
      var w = 360, h = Math.max(1, Math.round(w * page.height / page.width));
      if (h > 480) { h = 480; w = Math.max(1, Math.round(h * page.width / page.height)); }
      c.width = w; c.height = h;
      var ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
      ctx.setTransform(w / page.width, 0, 0, h / page.height, 0, 0);
      LZ.renderPage(ctx, page, { k: w / page.width });
      return c.toDataURL('image/jpeg', 0.78);
    } catch (e) { return rec.thumb || ''; }
  };
  ws.saveNow = function () {
    var p = st.project;
    if (!p) return Promise.resolve();
    clearTimeout(st.saveTimer); st.saveTimer = null;
    p.activePage = st.pageIndex; p.updatedAt = Date.now();
    return LZ.preloadPageImages(p.pages[0], p.assets).then(function () {
      var t = ws.makeThumb(p);
      if (t) p.thumb = t;
      return LZ.storage.put(p);
    }).catch(function (e) {
      app.toast('No se pudo guardar: ' + (e && e.message ? e.message : e), 'error');
    });
  };

  /* ---------- selección y páginas ---------- */
  ws.selectElement = function (id) {
    st.selectedId = id || null;
    if (id) { st.tab = 'edit'; st.sheetOpen = true; if (ws.setSheetOpen) ws.setSheetOpen(true); }
    else if (st.tab === 'edit') st.tab = 'elements';
    if (ws.renderTabs) ws.renderTabs();
    if (ws.renderPanel) ws.renderPanel();
    if (id && ws.relayoutStage) ws.relayoutStage();
    ws.requestDraw();
  };
  ws.switchPage = function (idx) {
    var p = st.project;
    idx = clamp(idx, 0, p.pages.length - 1);
    if (idx === st.pageIndex) return;
    st.pageIndex = idx;
    st.selectedId = null; st.guides = [];
    if (st.tab === 'edit') st.tab = 'elements';
    var page = ws.activePage();
    LZ.preloadPageImages(page, p.assets).then(function () { ws.requestDraw(); });
    st.manualZoom = false;
    ws.fitAndDraw();
    if (ws.renderTabs) ws.renderTabs();
    if (ws.renderPanel) ws.renderPanel();
    ws.updatePagePill();
    ws.scheduleSave();
  };
  ws.openEditFor = function (id) {
    st.selectedId = id;
    st.tab = 'edit'; st.sheetOpen = true; if (ws.setSheetOpen) ws.setSheetOpen(true);
    if (ws.renderTabs) ws.renderTabs();
    if (ws.renderPanel) ws.renderPanel();
    if (ws.relayoutStage) ws.relayoutStage();
    ws.requestDraw();
  };

  /* ---------- punteros ---------- */
  function toDesign(ev) {
    var page = ws.activePage();
    var r = els.content.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) / (r.width || 1) * page.width,
      y: (ev.clientY - r.top) / (r.height || 1) * page.height
    };
  }
  function cssUnit() {
    var page = ws.activePage();
    var r = els.content.getBoundingClientRect();
    return (r.width || 1) / page.width;
  }
  function hitHandle(pos) {
    var el = ws.selectedEl();
    if (!el || el.locked) return null;
    var u = cssUnit();
    var hp = LZ.handlePositions(el, u);
    var tol = 26 / u;
    if (hp.rotate && Math.hypot(hp.rotate.x - pos.x, hp.rotate.y - pos.y) <= tol) return 'rotate';
    var best = null, bestD = tol;
    Object.keys(hp).forEach(function (n) {
      if (n === 'rotate') return;
      var d = Math.hypot(hp[n].x - pos.x, hp[n].y - pos.y);
      if (d <= bestD) { bestD = d; best = n; }
    });
    return best;
  }
  function hitElement(pos) {
    var page = ws.activePage();
    for (var i = page.elements.length - 1; i >= 0; i--) {
      var el = page.elements[i];
      if (!el.visible || el.locked) continue;
      if (LZ.hitTest(el, pos.x, pos.y)) return el;
    }
    return null;
  }

  function prepareResize(g) {
    var s = g.start, handle = g.handle;
    g.sx = handle.indexOf('e') >= 0 ? 1 : (handle.indexOf('w') >= 0 ? -1 : 0);
    g.sy = handle.indexOf('s') >= 0 ? 1 : (handle.indexOf('n') >= 0 ? -1 : 0);
    g.rot = (Number(s.rotation) || 0) * Math.PI / 180;
    var c = LZ.centerOf(s);
    var av = LZ.rotateVec(-g.sx * s.w / 2, -g.sy * s.h / 2, g.rot);
    g.anchor = { x: c.x + av.x, y: c.y + av.y };
    g.moved = false;
  }
  function applyResize(g, pos, ev) {
    var el = g.el, s = g.start;
    var dx = pos.x - g.anchor.x, dy = pos.y - g.anchor.y;
    var cos = Math.cos(g.rot), sin = Math.sin(g.rot);
    var lx = dx * cos + dy * sin;
    var ly = -dx * sin + dy * cos;
    var newW = s.w, newH = s.h;
    if (g.sx !== 0) newW = Math.max(10, g.sx * lx);
    if (g.sy !== 0) newH = Math.max(10, g.sy * ly);
    if (g.sx !== 0 && g.sy !== 0 && ev.shiftKey && s.type !== 'text') {
      var ratio = s.w / s.h;
      if (newW / newH > ratio) newH = newW / ratio; else newW = newH * ratio;
    }
    if (s.type === 'text') {
      el.w = Math.max(24, newW);
      if (g.sx !== 0 && g.sy !== 0) {
        var factor = el.w / s.w;
        el.fontSize = clamp(s.fontSize * factor, 4, 1200);
      }
      LZ.reflowText(el);
      newH = el.h;
    } else {
      el.w = Math.max(4, newW);
      el.h = Math.max(4, newH);
    }
    var offX = g.sx !== 0 ? g.sx * el.w / 2 : 0;
    var offY = g.sy !== 0 ? g.sy * el.h / 2 : 0;
    var ov = LZ.rotateVec(offX, offY, g.rot);
    el.x = g.anchor.x + ov.x - el.w / 2;
    el.y = g.anchor.y + ov.y - el.h / 2;
    g.moved = true;
  }
  function computeSnapMove(start, dx, dy, movingId) {
    var page = ws.activePage();
    var thr = 8 / Math.max(0.01, st.zoom);
    var cand = { x: start.x + dx, y: start.y + dy, w: start.w, h: start.h, rotation: start.rotation };
    var bb = LZ.worldBounds(cand);
    var v = [0, page.width / 2, page.width], h = [0, page.height / 2, page.height];
    page.elements.forEach(function (o) {
      if (o.id === movingId || o.visible === false) return;
      var b = LZ.worldBounds(o);
      v.push(b.x, b.x + b.w / 2, b.x + b.w);
      h.push(b.y, b.y + b.h / 2, b.y + b.h);
    });
    var ex = [bb.x, bb.x + bb.w / 2, bb.x + bb.w];
    var ey = [bb.y, bb.y + bb.h / 2, bb.y + bb.h];
    var bx = null, by = null;
    ex.forEach(function (e) {
      v.forEach(function (line) {
        var d = line - e;
        if (Math.abs(d) <= thr && (!bx || Math.abs(d) < Math.abs(bx.d))) bx = { d: d, line: line };
      });
    });
    ey.forEach(function (e) {
      h.forEach(function (line) {
        var d = line - e;
        if (Math.abs(d) <= thr && (!by || Math.abs(d) < Math.abs(by.d))) by = { d: d, line: line };
      });
    });
    var guides = [];
    if (bx) guides.push({ axis: 'x', pos: bx.line });
    if (by) guides.push({ axis: 'y', pos: by.line });
    return { x: cand.x + (bx ? bx.d : 0), y: cand.y + (by ? by.d : 0), guides: guides };
  }

  function handleTap(el, ev) {
    var now = Date.now(), lt = st.lastTap;
    if (lt && lt.id === el.id && now - lt.t < 420 && Math.hypot(ev.clientX - lt.x, ev.clientY - lt.y) < 32) {
      st.lastTap = null;
      if (el.type === 'text') {
        ws.openEditFor(el.id);
        setTimeout(function () {
          var ta = $('el-text');
          if (ta) { try { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {} }
        }, 40);
      }
    } else {
      st.lastTap = { id: el.id, t: now, x: ev.clientX, y: ev.clientY };
    }
  }

  function onPointerDown(ev) {
    if (app.state.modalOpen) return;
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    ev.preventDefault();
    try { els.content.setPointerCapture(ev.pointerId); } catch (e) {}
    st.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (st.pointers.size === 2) {
      if (st.drag) {
        if (st.drag.kind !== 'pan' && st.drag.start) {
          var g = st.drag;
          g.el.x = g.start.x; g.el.y = g.start.y; g.el.w = g.start.w; g.el.h = g.start.h;
          g.el.fontSize = g.start.fontSize; g.el.rotation = g.start.rotation;
          LZ.reflowText(g.el);
        }
        st.drag = null; st.guides = [];
        ws.draw();
      }
      startPinch();
      return;
    }
    if (st.pointers.size > 2) return;
    if (st.suppressPointer) return;
    var pos = toDesign(ev);
    var sel = ws.selectedEl();
    if (sel && !sel.locked) {
      var h = hitHandle(pos);
      if (h) {
        var g2 = { kind: h === 'rotate' ? 'rotate' : 'resize', pointerId: ev.pointerId, el: sel, start: LZ.clone(sel), startPos: pos, handle: h, moved: false };
        if (g2.kind === 'resize') prepareResize(g2);
        else g2.center = LZ.centerOf(sel);
        st.drag = g2;
        return;
      }
    }
    var el = hitElement(pos);
    if (el) {
      if (st.selectedId !== el.id) ws.selectElement(el.id);
      st.drag = { kind: 'move', pointerId: ev.pointerId, el: el, start: LZ.clone(el), startPos: pos, moved: false };
      return;
    }
    if (st.selectedId) ws.selectElement(null);
    st.drag = { kind: 'pan', pointerId: ev.pointerId, startX: ev.clientX, startY: ev.clientY, scrollL: els.scroll.scrollLeft, scrollT: els.scroll.scrollTop };
  }

  function pinchPoints() {
    var pts = [];
    st.pointers.forEach(function (v) { pts.push(v); });
    if (pts.length < 2) return null;
    var a = pts[0], b = pts[1];
    return {
      dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
    };
  }
  function startPinch() {
    var ps = pinchPoints(); if (!ps) return;
    var page = ws.activePage();
    var hr = els.holder.getBoundingClientRect();
    st.pinch = {
      startDist: ps.dist, startZoom: st.zoom,
      designX: (ps.mid.x - hr.left) / (hr.width || 1) * page.width,
      designY: (ps.mid.y - hr.top) / (hr.height || 1) * page.height
    };
  }
  function updatePinch() {
    if (!st.pinch) return;
    var ps = pinchPoints(); if (!ps) return;
    var page = ws.activePage();
    var z = clamp(st.pinch.startZoom * ps.dist / st.pinch.startDist, 0.02, 8);
    st.zoom = z; st.manualZoom = true;
    ws.applyZoomLayout();
    var nr = els.holder.getBoundingClientRect();
    els.scroll.scrollLeft += (nr.left + st.pinch.designX / page.width * nr.width) - ps.mid.x;
    els.scroll.scrollTop += (nr.top + st.pinch.designY / page.height * nr.height) - ps.mid.y;
    ws.requestDraw();
  }

  function onPointerMove(ev) {
    if (st.pointers.has(ev.pointerId)) st.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (st.pinch) { updatePinch(); return; }
    var g = st.drag;
    if (!g || g.pointerId !== ev.pointerId) return;
    if (g.kind === 'pan') {
      els.scroll.scrollLeft = g.scrollL - (ev.clientX - g.startX);
      els.scroll.scrollTop = g.scrollT - (ev.clientY - g.startY);
      return;
    }
    var pos = toDesign(ev);
    if (g.kind === 'move') {
      var dx = pos.x - g.startPos.x, dy = pos.y - g.startPos.y;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) g.moved = true;
      if (ev.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      var snap = computeSnapMove(g.start, dx, dy, g.el.id);
      g.el.x = snap.x; g.el.y = snap.y;
      st.guides = snap.guides;
      ws.requestDraw();
    } else if (g.kind === 'resize') {
      applyResize(g, pos, ev);
      ws.requestDraw();
    } else if (g.kind === 'rotate') {
      var c = LZ.centerOf(g.el);
      var ang = Math.atan2(pos.y - c.y, pos.x - c.x) * 180 / Math.PI + 90;
      ang = ((ang + 180) % 360 + 360) % 360 - 180;
      var near = Math.round(ang / 15) * 15;
      if (!ev.shiftKey && Math.abs(near - ang) <= 3.5) ang = near;
      if (ev.shiftKey) ang = Math.round(ang);
      if (ang === 180) ang = -180;
      g.el.rotation = Math.round(ang * 10) / 10;
      g.moved = true;
      ws.requestDraw();
    }
  }

  function onPointerUp(ev) {
    st.pointers.delete(ev.pointerId);
    if (st.pinch) {
      if (st.pointers.size < 2) { st.pinch = null; st.suppressPointer = true; }
      if (st.pointers.size === 0) st.suppressPointer = false;
      return;
    }
    if (st.pointers.size === 0) st.suppressPointer = false;
    var g = st.drag;
    if (!g || g.pointerId !== ev.pointerId) return;
    st.drag = null;
    if (g.kind === 'pan') return;
    st.guides = [];
    var el = g.el;
    if (g.kind === 'move') {
      if (g.moved) {
        if (ev.shiftKey && g.startPos) { /* ya restringido durante el movimiento */ }
        ws.pushHistory(); ws.scheduleSave();
        ws.draw();
        if (st.tab === 'edit' && ws.refreshControlValues) ws.refreshControlValues();
      } else {
        el.x = g.start.x; el.y = g.start.y;
        ws.requestDraw();
        handleTap(el, ev);
      }
    } else {
      if (el.type === 'text') LZ.reflowText(el);
      if (g.moved) ws.pushHistory();
      ws.scheduleSave();
      ws.draw();
      if (st.tab === 'edit' && ws.refreshControlValues) ws.refreshControlValues();
    }
  }

  /* ---------- vinculación de eventos ---------- */
  ws.bind = function () {
    if (bound) return;
    bound = true;
    /* La barra superior usa botones vacíos en el HTML para no duplicar SVG. */
    $('btn-back').innerHTML = app.icon('back');
    $('btn-undo').innerHTML = app.icon('undo');
    $('btn-redo').innerHTML = app.icon('redo');
    $('btn-more').innerHTML = app.icon('more');
    $('btn-sheet-close').innerHTML = app.icon('close');
    var c = els.content;
    c.addEventListener('pointerdown', onPointerDown);
    c.addEventListener('pointermove', onPointerMove);
    c.addEventListener('pointerup', onPointerUp);
    c.addEventListener('pointercancel', onPointerUp);
    c.addEventListener('lostpointercapture', function (ev) { if (st.drag && st.drag.pointerId === ev.pointerId) onPointerUp(ev); });
    c.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    els.scroll.addEventListener('wheel', function (ev) {
      if (!ev.ctrlKey) return;
      ev.preventDefault();
      var f = Math.exp(-ev.deltaY * 0.0025);
      ws.setZoomAnchored(st.zoom * f, ev.clientX, ev.clientY);
    }, { passive: false });

    $('btn-undo').addEventListener('click', ws.undo);
    $('btn-redo').addEventListener('click', ws.redo);
    $('btn-back').addEventListener('click', function () { app.showHome(); });
    $('btn-more').addEventListener('click', function () { app.openMoreMenu(); });
    $('btn-export').addEventListener('click', function () { app.openExportModal(); });
    $('btn-sheet-close').addEventListener('click', ws.closePanel);
    $('sheet-handle').addEventListener('click', ws.closePanel);
    $('btn-page-pill').addEventListener('click', function () { ws.setTab('pages', true); });
    $('btn-zoom-in').addEventListener('click', function () {
      var r = els.scroll.getBoundingClientRect();
      ws.setZoomAnchored(st.zoom * 1.25, r.left + r.width / 2, r.top + r.height / 2);
    });
    $('btn-zoom-out').addEventListener('click', function () {
      var r = els.scroll.getBoundingClientRect();
      ws.setZoomAnchored(st.zoom / 1.25, r.left + r.width / 2, r.top + r.height / 2);
    });
    $('btn-zoom-fit').addEventListener('click', function () { st.manualZoom = false; st.zoom = ws.computeFit(); ws.applyZoomLayout(); ws.requestDraw(); });
    $('zoom-label').addEventListener('click', function () { st.manualZoom = false; ws.fitAndDraw(); });

    els.projName.addEventListener('change', function () {
      var v = String(els.projName.value || '').trim() || 'Diseño sin título';
      els.projName.value = v;
      if (st.project.name !== v) { st.project.name = v; ws.pushHistory(); ws.scheduleSave(); }
    });
    els.projName.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); els.projName.blur(); } });

    LZ.onImageReady = function () {
      if (st.view === 'editor') {
        ws.requestDraw();
        if (st.tab === 'pages' && ws.paintPageThumbsDebounced) ws.paintPageThumbsDebounced();
      }
    };
  };

  /* ---------- botón atrás de Android / Escape ---------- */
  window.__handleBack = function () {
    if (app.state.modalOpen) {
      if (app.state.confirmResolve) {
        var r = app.state.confirmResolve; app.state.confirmResolve = null;
        app.closeModal(); r(false);
      } else app.closeModal();
      return true;
    }
    if (app.state.view === 'editor') {
      if (st.sheetOpen) { ws.closePanel(); return true; }
      if (st.selectedId) { ws.selectElement(null); return true; }
      app.showHome();
      return true;
    }
    return false;
  };

  window.addEventListener('pagehide', function () { if (st.project && st.view === 'editor') ws.saveNow(); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && st.project && st.view === 'editor') ws.saveNow();
  });
})();

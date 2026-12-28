/* Lienzo — interfaz del panel: pestañas y controles de edición. */
(function () {
  'use strict';
  var LZ = window.LZ, app = LZ.app, st = app.state;
  var ws = (LZ.workspace = LZ.workspace || {});
  var els = ws.els || (ws.els = {});

  var TABS = [
    { id: 'edit', label: 'Editar', icon: 'edit', needsSel: true },
    { id: 'add', label: 'Añadir', icon: 'plus' },
    { id: 'design', label: 'Diseño', icon: 'grid' },
    { id: 'layers', label: 'Capas', icon: 'layers' },
    { id: 'pages', label: 'Páginas', icon: 'pages' }
  ];
  var EMOJIS = ['😀', '😂', '🥰', '😎', '🤩', '🥳', '😍', '🤔', '😢', '😡', '👍', '👏', '🙌', '🙏', '💪', '👀', '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🔥', '✨', '⭐', '🌟', '✅', '❌', '⚡', '🌈', '☀️', '🌙', '🌸', '🌺', '🌻', '🍀', '🍕', '🍔', '🍟', '🍰', '☕', '🍎', '🎵', '🎶', '🎨', '📸', '🎧', '🎮', '🏆', '⚽', '🚀', '✈️', '🏖️', '🏠', '🎁', '🛍️', '💎', '💰', '📱', '💻', '📌', '📣', '💬'];
  ws.EMOJIS = EMOJIS;

  /* ---------- utilidades de datos ---------- */
  function getPath(obj, path) {
    var ks = String(path).split('.'), o = obj;
    for (var i = 0; i < ks.length; i++) { if (o == null) return undefined; o = o[ks[i]]; }
    return o;
  }
  function setPath(obj, path, val) {
    var ks = String(path).split('.'), o = obj;
    for (var i = 0; i < ks.length - 1; i++) {
      if (o[ks[i]] == null || typeof o[ks[i]] !== 'object') o[ks[i]] = {};
      o = o[ks[i]];
    }
    o[ks[ks.length - 1]] = val;
  }
  ws.getPath = getPath;
  ws.setPath = setPath;

  /* ---------- constructores de controles ---------- */
  function rangeCtl(label, prop, min, max, step, value, opts) {
    opts = opts || {};
    var scale = opts.scale || 1;
    var factor = 1 / scale;
    var suffix = opts.suffix || '';
    var dec = opts.dec || 0;
    var scope = opts.scope ? ' data-scope="' + opts.scope + '"' : '';
    var shown = Math.round(Number(value || 0) / scale * 100) / 100;
    var outVal = Number(value || 0) * factor;
    var outText = (dec ? outVal.toFixed(dec) : Math.round(outVal)) + suffix;
    return '<div class="ctl"><div class="ctl-label"><b>' + LZ.escapeHtml(label) + '</b>' +
      '<output data-out="' + prop + '" data-factor="' + factor + '" data-dec="' + dec + '" data-suffix="' + suffix + '"' + scope + '>' + outText + '</output></div>' +
      '<div class="range-row"><input type="range" data-prop="' + prop + '"' + scope + ' data-scale="' + scale + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + shown + '"></div></div>';
  }
  function numField(label, prop, value, attrs) {
    return '<label class="field"><span>' + LZ.escapeHtml(label) + '</span><input class="inp" type="number" data-prop="' + prop + '" value="' + (Math.round(Number(value) * 100) / 100) + '" ' + (attrs || '') + '></label>';
  }
  function swatchGrid(prop, current, scope) {
    var cols = LZ.QUICK_COLORS.slice();
    (st.project.palette || []).forEach(function (c) { if (LZ.isHex(c) && cols.indexOf(c) < 0) cols.push(c); });
    var cur = String(current == null ? '' : current).toLowerCase();
    return '<div class="swatches">' + cols.map(function (c) {
      return '<button class="swatch' + (cur === c.toLowerCase() ? ' on' : '') + '" type="button" data-action="setColor" data-prop="' + prop + '" data-color="' + c + '"' + (scope || '') + ' style="background:' + c + '" aria-label="Color ' + c + '"></button>';
    }).join('') + '</div>';
  }
  function colorCtl(label, prop, value, opts) {
    opts = opts || {};
    var scope = opts.scope ? ' data-scope="' + opts.scope + '"' : '';
    var hex = (LZ.isHex(value) && value.length === 7) ? value.toLowerCase() : '#000000';
    return '<div class="ctl"><div class="ctl-label"><b>' + LZ.escapeHtml(label) + '</b><span data-show="' + prop + '"' + (opts.scope ? ' data-show-scope="' + opts.scope + '"' : '') + '>' + LZ.escapeHtml(String(value == null ? '' : value)) + '</span></div>' +
      '<div class="row nowrap"><input type="color" data-prop="' + prop + '"' + scope + ' value="' + hex + '" aria-label="' + LZ.escapeHtml(label) + '">' +
      '<input class="inp grow" type="text" data-prop="' + prop + '"' + scope + ' data-rebuild="1" value="' + LZ.escapeHtml(String(value == null ? '' : value)) + '" maxlength="9" aria-label="' + LZ.escapeHtml(label) + ' en hexadecimal" style="min-width:0;flex:1"></div>' +
      swatchGrid(prop, value, scope) + '</div>';
  }
  function toolBtn(action, iconName, label, extra) {
    return '<button class="tool-btn" type="button" data-action="' + action + '" ' + (extra || '') + '>' + app.icon(iconName) + '<span>' + LZ.escapeHtml(label) + '</span></button>';
  }
  function chipBtn(action, label, on, extra) {
    return '<button class="chip' + (on ? ' on' : '') + '" type="button" data-action="' + action + '" ' + (extra || '') + '>' + (label.indexOf('ico:') === 0 ? app.icon(label.slice(4)) : LZ.escapeHtml(label)) + '</button>';
  }
  function shapePreview(shape) {
    var p = '';
    switch (shape) {
      case 'rect': p = '<rect x="4" y="8" width="24" height="16" rx="1"/>'; break;
      case 'roundRect': p = '<rect x="4" y="8" width="24" height="16" rx="5"/>'; break;
      case 'ellipse': p = '<circle cx="16" cy="16" r="11"/>'; break;
      case 'triangle': p = '<path d="M16 5l12 21H4z"/>'; break;
      case 'diamond': p = '<path d="M16 4l12 12-12 12L4 16z"/>'; break;
      case 'star': p = '<path d="M16 3l3.8 8.2 9 .9-6.8 6 2 8.8L16 22.5 8 26.9l2-8.8-6.8-6 9-.9z"/>'; break;
      case 'pentagon': p = '<path d="M16 4l11.4 8.3-4.4 13.4H9L4.6 12.3z"/>'; break;
      case 'hexagon': p = '<path d="M16 3l11 6.5v13L16 29 5 22.5v-13z"/>'; break;
      case 'heart': p = '<path d="M16 28S4 20.5 4 11.8C4 7.5 7.4 5 10.8 5c2.2 0 4.1 1.1 5.2 2.9C17.1 6.1 19 5 21.2 5 24.6 5 28 7.5 28 11.8 28 20.5 16 28 16 28z"/>'; break;
      case 'bubble': p = '<path d="M4 6h24v16H15l-6 5v-5H4z"/>'; break;
      case 'arrow': p = '<path d="M4 13h14V8l10 8-10 8v-5H4z"/>'; break;
      case 'line': p = '<rect x="4" y="14.5" width="24" height="3" rx="1.5"/>'; break;
      default: p = '<rect x="4" y="8" width="24" height="16" rx="2"/>';
    }
    return '<svg viewBox="0 0 32 32" width="26" height="26" fill="currentColor" aria-hidden="true">' + p + '</svg>';
  }
  function shapeTile(shape, name, on, action, extra, wide) {
    return '<button class="tile' + (on ? ' on' : '') + (wide ? ' wide' : '') + '" type="button" data-action="' + action + '" ' + (extra || '') + ' title="' + LZ.escapeHtml(name) + '">' + shapePreview(shape) + (wide ? '<span>' + LZ.escapeHtml(name) + '</span>' : '') + '</button>';
  }
  function typeIcon(el) { return el.type === 'text' ? 'text' : (el.type === 'shape' ? 'shapes' : 'image'); }
  function typeLabel(el) { return el.type === 'text' ? 'Texto' : (el.type === 'shape' ? 'Forma' : 'Imagen'); }

  /* ---------- pestañas ---------- */
  ws.renderTabs = function () {
    if (!els.tabs) return;
    var hasSel = !!ws.selectedEl();
    var html = '';
    TABS.forEach(function (t) {
      if (t.needsSel && !hasSel) return;
      html += '<button class="tab' + (st.tab === t.id ? ' on' : '') + '" type="button" data-tab="' + t.id + '"' + (t.needsSel && !hasSel ? ' disabled' : '') + '>' + app.icon(t.icon) + '<span>' + t.label + '</span></button>';
    });
    els.tabs.innerHTML = html;
  };

  ws.renderPanel = function () {
    if (!els.panelBody) return;
    if (st.tab === 'edit' && !ws.selectedEl()) st.tab = 'add';
    ws.renderTabs();
    var html = '';
    if (st.tab === 'edit') html = panelEdit(ws.selectedEl());
    else if (st.tab === 'add') html = panelAdd();
    else if (st.tab === 'design') html = panelDesign();
    else if (st.tab === 'layers') html = panelLayers();
    else if (st.tab === 'pages') html = panelPages();
    /* Al aplicar un cambio en la misma pestaña no saltamos al principio del panel. */
    var sameTab = els.panelBody.dataset.tab === st.tab;
    var prevScroll = els.panelBody.scrollTop;
    els.panelBody.innerHTML = html;
    els.panelBody.dataset.tab = st.tab;
    els.panelBody.scrollTop = sameTab ? prevScroll : 0;
    updateOutputs();
    if (st.tab === 'pages' && ws.paintPageThumbsDebounced) ws.paintPageThumbsDebounced();
  };

  function updateOutputs() {
    if (!els.panelBody) return;
    var outs = els.panelBody.querySelectorAll('output[data-out]');
    Array.prototype.forEach.call(outs, function (out) {
      var scope = out.dataset.scope || 'el';
      var obj = scope === 'page' ? ws.activePage() : ws.selectedEl();
      if (!obj) return;
      var v = getPath(obj, out.dataset.out);
      if (typeof v !== 'number' || !isFinite(v)) return;
      var factor = parseFloat(out.dataset.factor || '1');
      var dec = Number(out.dataset.dec || 0);
      var num = v * factor;
      out.textContent = (dec ? num.toFixed(dec) : Math.round(num)) + (out.dataset.suffix || '');
    });
    var labels = els.panelBody.querySelectorAll('[data-show]');
    Array.prototype.forEach.call(labels, function (span) {
      var scope = span.dataset.showScope || 'el';
      var obj = scope === 'page' ? ws.activePage() : ws.selectedEl();
      if (!obj) return;
      var v = getPath(obj, span.dataset.show);
      if (v !== undefined && v !== null) span.textContent = String(v);
    });
  }
  ws.updateOutputs = updateOutputs;

  ws.refreshControlValues = function () {
    if (!els.panelBody || st.tab !== 'edit') return;
    var obj = ws.selectedEl();
    if (!obj) return;
    var list = els.panelBody.querySelectorAll('[data-prop]');
    Array.prototype.forEach.call(list, function (inp) {
      if (document.activeElement === inp) return;
      var scope = inp.dataset.scope || 'el';
      var target = scope === 'page' ? ws.activePage() : obj;
      var v = getPath(target, inp.dataset.prop);
      if (v === undefined || v === null) return;
      if (inp.type === 'checkbox') inp.checked = !!v;
      else if (inp.type === 'range' || inp.type === 'number') {
        var scale = parseFloat(inp.dataset.scale || '1');
        inp.value = Math.round(v / scale * 100) / 100;
      } else if (inp.tagName === 'SELECT') inp.value = String(v);
      else if (inp.type === 'color') { if (LZ.isHex(v) && v.length === 7) inp.value = v.toLowerCase(); }
      else if (inp.tagName === 'TEXTAREA' || inp.type === 'text') inp.value = v;
    });
    updateOutputs();
  };

  /* ---------- panel: EDITAR ---------- */
  function panelEdit(el) {
    if (!el) return '';
    var isText = el.type === 'text', isShape = el.type === 'shape', isImg = el.type === 'image';
    var html = '<div class="panel-head"><span class="type-ico">' + app.icon(typeIcon(el)) + '</span><strong>' + LZ.escapeHtml(el.name || typeLabel(el)) + '</strong>' +
      (el.locked ? '<span class="chip">Bloqueado</span>' : '') +
      '<button class="icon-btn" type="button" data-action="duplicate" title="Duplicar" aria-label="Duplicar">' + app.icon('copy') + '</button>' +
      '<button class="icon-btn" type="button" data-action="deleteEl" title="Eliminar" aria-label="Eliminar">' + app.icon('trash') + '</button></div>';

    html += '<div class="sec"><div class="actions-row">' +
      toolBtn('duplicate', 'copy', 'Duplicar') +
      toolBtn('orderFront', 'orderFront', 'Al frente') +
      toolBtn('orderBack', 'orderBack', 'Al fondo') +
      toolBtn(el.locked ? 'unlockEl' : 'toggleLock', el.locked ? 'unlock' : 'lock', el.locked ? 'Desbloquear' : 'Bloquear') +
      '</div></div>';

    html += '<div class="sec"><h3>Posición y tamaño</h3><div class="row">' +
      numField('X', 'x', el.x) + numField('Y', 'y', el.y) + numField('Ancho', 'w', el.w, 'min="4"') +
      (isText ? '' : numField('Alto', 'h', el.h, 'min="4"')) + '</div>' +
      '<div style="height:8px"></div>' +
      numField('Rotación (°)', 'rotation', el.rotation || 0, 'min="-180" max="180" step="1"') +
      '<div style="height:8px"></div>' +
      rangeCtl('Opacidad', 'opacity', 0, 100, 1, el.opacity == null ? 1 : el.opacity, { scale: 0.01, suffix: '%' }) +
      '<div class="row nowrap" style="justify-content:space-between;background:var(--panel-2);border:1px solid var(--line);border-radius:10px;padding:2px;margin-top:4px">' +
      '<button class="icon-btn" type="button" data-action="align" data-val="left" title="Alinear a la izquierda">' + app.icon('alignLeft') + '</button>' +
      '<button class="icon-btn" type="button" data-action="align" data-val="centerX" title="Centrar horizontalmente">' + app.icon('alignCenter') + '</button>' +
      '<button class="icon-btn" type="button" data-action="align" data-val="right" title="Alinear a la derecha">' + app.icon('alignRight') + '</button>' +
      '<button class="icon-btn" type="button" data-action="align" data-val="top" title="Alinear arriba">' + app.icon('alignTop') + '</button>' +
      '<button class="icon-btn" type="button" data-action="align" data-val="middleY" title="Centrar verticalmente">' + app.icon('alignMiddle') + '</button>' +
      '<button class="icon-btn" type="button" data-action="align" data-val="bottom" title="Alinear abajo">' + app.icon('alignBottom') + '</button>' +
      '</div></div>';

    if (isText) {
      html += '<div class="sec"><h3>Texto</h3>' +
        '<textarea class="inp" id="el-text" data-prop="text" rows="3" placeholder="Escribe tu texto" aria-label="Contenido del texto">' + LZ.escapeHtml(el.text) + '</textarea>' +
        '<div class="row" style="margin-top:8px;align-items:flex-end">' +
        '<label class="field" style="flex:1.5"><span>Fuente</span><select class="inp" data-prop="font" data-rebuild="1">' +
        LZ.FONTS.map(function (f) { return '<option value="' + f.id + '"' + (f.id === el.font ? ' selected' : '') + '>' + f.name + '</option>'; }).join('') +
        '</select></label>' + numField('Tamaño', 'fontSize', el.fontSize, 'min="4" max="1200" style="min-width:78px"') + '</div>' +
        '<div class="chip-row" style="margin-top:10px;flex-wrap:wrap">' +
        chipBtn('toggleBold', 'Negrita', el.bold) + chipBtn('toggleItalic', 'Cursiva', el.italic) + chipBtn('toggleUnderline', 'Subrayado', el.underline) +
        chipBtn('toggleUppercase', 'MAYÚSCULAS', el.uppercase) + '</div>' +
        '<div class="chip-row" style="margin-top:8px">' +
        chipBtn('setAlign', 'ico:alignLeft', el.align === 'left', 'data-val="left" title="Alinear a la izquierda"') +
        chipBtn('setAlign', 'ico:alignCenter', el.align === 'center', 'data-val="center" title="Centrar"') +
        chipBtn('setAlign', 'ico:alignRight', el.align === 'right', 'data-val="right" title="Alinear a la derecha"') +
        '</div>' + colorCtl('Color del texto', 'color', el.color) +
        rangeCtl('Altura de línea', 'lineHeight', 0.7, 2.5, 0.05, el.lineHeight || 1.2, { dec: 2 }) +
        rangeCtl('Espaciado entre letras', 'letterSpacing', -5, 40, 0.5, el.letterSpacing || 0, { suffix: ' px' }) +
        '</div>' +
        '<div class="sec"><h3>Contorno</h3>' +
        '<label class="switch-row"><input type="checkbox" data-prop="outline.enabled"' + (el.outline && el.outline.enabled ? ' checked' : '') + '><span>Activar contorno</span></label>' +
        colorCtl('Color del contorno', 'outline.color', (el.outline && el.outline.color) || '#000000') +
        rangeCtl('Grosor del contorno', 'outline.width', 0, 20, 0.5, (el.outline && el.outline.width) || 2, { suffix: ' px', dec: 1 }) +
        '</div>';
    }

    if (isShape) {
      html += '<div class="sec"><h3>Forma</h3><div class="grid-btns">' +
        LZ.SHAPES.map(function (s) { return shapeTile(s.id, s.name, el.shape === s.id, 'setShape', 'data-shape="' + s.id + '"'); }).join('') +
        '</div></div>';
      var isLine = el.shape === 'line' || el.shape === 'arrow';
      if (isLine) {
        html += '<div class="sec"><h3>Color y grosor</h3>' + colorCtl('Color', 'stroke', el.stroke || el.fill) +
          rangeCtl('Grosor', 'strokeWidth', 1, 80, 1, el.strokeWidth || 8, { suffix: ' px' }) + '</div>';
      } else {
        html += '<div class="sec"><h3>Color</h3>' + colorCtl('Relleno', 'fill', el.fill) +
          colorCtl('Borde', 'stroke', el.stroke || '#000000') +
          rangeCtl('Grosor del borde', 'strokeWidth', 0, 40, 1, el.strokeWidth || 0, { suffix: ' px' });
        if (el.shape === 'roundRect') html += rangeCtl('Esquinas redondeadas', 'cornerRadius', 0, 300, 1, el.cornerRadius || 0, { suffix: ' px' });
        html += '</div>';
      }
    }

    if (isImg) {
      var f = el.filters || {};
      html += '<div class="sec"><h3>Imagen</h3>' +
        '<button class="btn small block" type="button" data-action="replaceImage">' + app.icon('image') + ' Cambiar imagen</button>' +
        '<div class="row" style="margin-top:10px;align-items:flex-end"><label class="field"><span>Ajuste</span><select class="inp" data-prop="fit">' +
        '<option value="cover"' + (el.fit === 'cover' ? ' selected' : '') + '>Rellenar (recorta)</option>' +
        '<option value="contain"' + (el.fit === 'contain' ? ' selected' : '') + '>Ajustar (imagen entera)</option>' +
        '<option value="stretch"' + (el.fit === 'stretch' ? ' selected' : '') + '>Estirar</option></select></label></div>' +
        rangeCtl('Esquinas redondeadas', 'cornerRadius', 0, 300, 1, el.cornerRadius || 0, { suffix: ' px' }) +
        '<div class="chip-row">' + chipBtn('flipH', 'ico:flipH', el.flipH, 'title="Voltear horizontal"') + chipBtn('flipV', 'ico:flipV', el.flipV, 'title="Voltear vertical"') + '</div>' +
        '</div>' +
        '<div class="sec"><h3>Filtros</h3>' +
        rangeCtl('Brillo', 'filters.brightness', -100, 100, 1, f.brightness || 0, { suffix: '%' }) +
        rangeCtl('Contraste', 'filters.contrast', -100, 100, 1, f.contrast || 0, { suffix: '%' }) +
        rangeCtl('Saturación', 'filters.saturation', -100, 100, 1, f.saturation || 0, { suffix: '%' }) +
        rangeCtl('Desenfoque', 'filters.blur', 0, 30, 0.5, f.blur || 0, { suffix: ' px', dec: 1 }) +
        rangeCtl('Escala de grises', 'filters.grayscale', 0, 100, 1, f.grayscale || 0, { suffix: '%' }) +
        rangeCtl('Sepia', 'filters.sepia', 0, 100, 1, f.sepia || 0, { suffix: '%' }) +
        rangeCtl('Tono (hue)', 'filters.hue', -180, 180, 1, f.hue || 0, { suffix: '°' }) +
        '<button class="btn small ghost" type="button" data-action="resetFilters">' + app.icon('reset') + ' Restablecer filtros</button>' +
        '</div>';
    }

    /* sombra común */
    var sh = el.shadow || {};
    html += '<div class="sec"><h3>Sombra</h3>' +
      '<label class="switch-row"><input type="checkbox" data-prop="shadow.enabled"' + (sh.enabled ? ' checked' : '') + '><span>Activar sombra</span></label>' +
      colorCtl('Color de sombra', 'shadow.color', sh.color || '#000000') +
      rangeCtl('Desenfoque', 'shadow.blur', 0, 80, 1, sh.blur || 0, { suffix: ' px' }) +
      '</div>';

    if (el.locked) {
      html += '<p class="hint">Este elemento está bloqueado: desbloquéalo para moverlo en el lienzo.</p>';
    }
    return html;
  }

  /* ---------- panel: AÑADIR ---------- */
  function panelAdd() {
    var html = '<div class="sec"><h3>Texto</h3><div class="grid-btns" style="grid-template-columns:repeat(3,1fr)">' +
      '<button class="tile wide" type="button" data-action="addText" data-kind="title"><b style="font-size:16px">Aa</b><span>Título</span></button>' +
      '<button class="tile wide" type="button" data-action="addText" data-kind="subtitle"><b style="font-size:14px">Aa</b><span>Subtítulo</span></button>' +
      '<button class="tile wide" type="button" data-action="addText" data-kind="body"><span style="font-size:13px">≡</span><span>Cuerpo</span></button>' +
      '</div></div>';
    html += '<div class="sec"><h3>Formas</h3><div class="grid-btns">' +
      LZ.SHAPES.map(function (s) { return shapeTile(s.id, s.name, false, 'addShape', 'data-shape="' + s.id + '"'); }).join('') +
      '</div></div>';
    html += '<div class="sec"><h3>Imagen</h3>' +
      '<button class="btn block" type="button" data-action="addImage">' + app.icon('image') + ' Subir imagen</button>' +
      '<p class="hint">También puedes arrastrar una imagen al lienzo o pegarla con Ctrl+V.</p></div>';
    html += '<div class="sec"><h3>Emoji y stickers</h3><div class="grid-btns" style="grid-template-columns:repeat(auto-fill,minmax(46px,1fr))">' +
      EMOJIS.map(function (e) { return '<button class="tile" type="button" data-action="addEmoji" data-emoji="' + e + '" title="' + e + '"><span class="emoji">' + e + '</span></button>'; }).join('') +
      '</div></div>';
    return html;
  }

  /* ---------- panel: DISEÑO ---------- */
  function panelDesign() {
    var page = ws.activePage();
    var bg = page.background || { type: 'solid', color: '#FFFFFF', color2: '#6366F1', angle: 135 };
    var html = '<div class="sec"><h3>Tamaño de página</h3><div class="row" style="align-items:flex-end">' +
      '<label class="field"><span>Ancho (px)</span><input class="inp" id="pg-w" type="number" min="16" max="8000" value="' + page.width + '" inputmode="numeric"></label>' +
      '<label class="field"><span>Alto (px)</span><input class="inp" id="pg-h" type="number" min="16" max="8000" value="' + page.height + '" inputmode="numeric"></label>' +
      '</div><label class="switch-row"><input type="checkbox" id="pg-all"><span>Aplicar a todas las páginas</span></label>' +
      '<button class="btn small block" type="button" data-action="applyPageSize">Aplicar tamaño</button>' +
      '<p class="hint">Los elementos conservan su tamaño y posición al cambiar la página.</p></div>';

    html += '<div class="sec"><h3>Fondo</h3>' +
      '<div class="seg" style="margin-bottom:10px">' +
      '<button type="button" data-action="setBgType" data-val="solid" class="' + (bg.type === 'solid' ? 'on' : '') + '">Color</button>' +
      '<button type="button" data-action="setBgType" data-val="linear" class="' + (bg.type === 'linear' ? 'on' : '') + '">Degradado</button>' +
      '<button type="button" data-action="setBgType" data-val="radial" class="' + (bg.type === 'radial' ? 'on' : '') + '">Radial</button>' +
      '<button type="button" data-action="setBgType" data-val="none" class="' + (bg.type === 'none' ? 'on' : '') + '">Ninguno</button>' +
      '</div>';
    if (bg.type === 'none') {
      html += '<p class="hint">Fondo transparente: se verá la cuadrícula de transparencia. Perfecto para logos y PNG.</p>';
    } else {
      html += colorCtl('Color de fondo', 'background.color', bg.color || '#FFFFFF', { scope: 'page' });
      if (bg.type === 'linear' || bg.type === 'radial') {
        html += colorCtl('Segundo color', 'background.color2', bg.color2 || '#6366F1', { scope: 'page' }) +
          rangeCtl('Ángulo del degradado', 'background.angle', 0, 360, 1, bg.angle || 0, { scope: 'page', suffix: '°' });
      }
      html += '<button class="btn small ghost" type="button" data-action="applyBgAll">Aplicar fondo a todas las páginas</button>';
    }
    html += '</div>';

    html += '<div class="sec"><h3>Mi paleta</h3><div class="swatches">' +
      (st.project.palette || []).map(function (c) {
        return '<button class="swatch" type="button" data-action="paletteRemove" data-color="' + c + '" style="background:' + c + '" title="Tocar para quitar ' + c + '" aria-label="Quitar color ' + c + '"></button>';
      }).join('') + '</div>' +
      '<div class="row nowrap" style="margin-top:10px"><input type="color" id="pal-new" value="#7c5cff" aria-label="Nuevo color de paleta">' +
      '<button class="btn small grow" type="button" data-action="paletteAdd">Añadir a mi paleta</button></div>' +
      '<p class="hint">Toca un color para quitarlo. Los colores guardados aparecen en todos los selectores de color.</p></div>';

    html += '<div class="sec"><h3>Vista</h3>' +
      '<label class="switch-row"><input type="checkbox" id="opt-grid" data-role="toggleGrid"' + (st.showGrid ? ' checked' : '') + '><span>Mostrar cuadrícula</span></label>' +
      '<p class="hint">' + st.project.pages.length + (st.project.pages.length === 1 ? ' página' : ' páginas') + ' · Página ' + (st.pageIndex + 1) + ' de ' + st.project.pages.length + '</p></div>';
    return html;
  }

  /* ---------- panel: CAPAS ---------- */
  function panelLayers() {
    var page = ws.activePage();
    var list = page.elements.slice().reverse();
    var html = '<p class="hint" style="margin:0 0 8px">Arriba = más al frente. Toca un nombre para editarlo.</p><div class="layer-list">';
    if (!list.length) html += '<div class="empty">Esta página aún no tiene elementos.</div>';
    list.forEach(function (el) {
      var id = LZ.escapeHtml(el.id);
      html += '<div class="layer' + (el.id === st.selectedId ? ' on' : '') + (el.visible === false ? ' off' : '') + '">' +
        '<button class="lname" type="button" data-action="layerSelect" data-id="' + id + '">' + app.icon(typeIcon(el)) + '<span style="overflow:hidden;text-overflow:ellipsis">' + LZ.escapeHtml(el.name || typeLabel(el)) + (el.locked ? ' 🔒' : '') + '</span></button>' +
        '<button class="lbtn" type="button" data-action="layerVisible" data-id="' + id + '" title="' + (el.visible === false ? 'Mostrar' : 'Ocultar') + '" aria-label="' + (el.visible === false ? 'Mostrar' : 'Ocultar') + '">' + app.icon(el.visible === false ? 'eyeOff' : 'eye') + '</button>' +
        '<button class="lbtn" type="button" data-action="layerLock" data-id="' + id + '" title="' + (el.locked ? 'Desbloquear' : 'Bloquear') + '" aria-label="' + (el.locked ? 'Desbloquear' : 'Bloquear') + '">' + app.icon(el.locked ? 'lock' : 'unlock') + '</button>' +
        '<button class="lbtn" type="button" data-action="layerMove" data-dir="1" data-id="' + id + '" title="Subir capa" aria-label="Subir capa">' + app.icon('up') + '</button>' +
        '<button class="lbtn" type="button" data-action="layerMove" data-dir="-1" data-id="' + id + '" title="Bajar capa" aria-label="Bajar capa">' + app.icon('down') + '</button>' +
        '</div>';
    });
    html += '</div>';
    return html;
  }

  /* ---------- panel: PÁGINAS ---------- */
  function panelPages() {
    var pages = st.project.pages;
    var html = '<div class="page-grid">';
    pages.forEach(function (p, i) {
      html += '<button class="page-card' + (i === st.pageIndex ? ' on' : '') + '" type="button" data-action="selectPage" data-idx="' + i + '" title="' + LZ.escapeHtml(p.name) + '">' +
        '<canvas data-thumb="' + i + '"></canvas><span>' + (i + 1) + ' · ' + LZ.escapeHtml(p.name || 'Página') + '</span></button>';
    });
    html += '</div>';
    html += '<div class="actions-row" style="margin-top:12px">' +
      toolBtn('addPage', 'plus', 'Añadir') + toolBtn('dupPage', 'copy', 'Duplicar') +
      (pages.length > 1 ? toolBtn('delPage', 'trash', 'Eliminar') : '') +
      '<button class="tool-btn" type="button" data-action="pageMove" data-dir="-1"' + (st.pageIndex <= 0 ? ' disabled' : '') + '>' + app.icon('up') + '<span>Subir</span></button>' +
      '<button class="tool-btn" type="button" data-action="pageMove" data-dir="1"' + (st.pageIndex >= pages.length - 1 ? ' disabled' : '') + '>' + app.icon('down') + '<span>Bajar</span></button>' +
      '</div>';
    html += '<p class="hint">Cada página se exporta como una imagen independiente.</p>';
    return html;
  }

  /* ---------- miniaturas de páginas ---------- */
  var thumbTimer = null;
  ws.paintPageThumbs = function () {
    if (st.tab !== 'pages' || !els.panelBody || !st.project) return;
    var canvases = els.panelBody.querySelectorAll('canvas[data-thumb]');
    Array.prototype.forEach.call(canvases, function (cv) {
      var idx = Number(cv.dataset.thumb);
      var page = st.project.pages[idx];
      if (!page) return;
      var sc = Math.min(260 / page.width, 260 / page.height);
      LZ.renderToCanvas(page, sc, { assets: st.project.assets, whiteUnderlay: true }).then(function (tmp) {
        if (!cv.parentNode) return;
        cv.width = tmp.width; cv.height = tmp.height;
        cv.getContext('2d').drawImage(tmp, 0, 0);
      }).catch(function () {});
    });
  };
  ws.paintPageThumbsDebounced = function () {
    clearTimeout(thumbTimer);
    thumbTimer = setTimeout(function () { ws.paintPageThumbs(); }, 110);
  };
})();

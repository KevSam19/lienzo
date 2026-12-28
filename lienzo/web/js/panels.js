/* Lienzo — paneles del editor (rail inferior + hoja). */
(function () {
  'use strict';
  var LZ = window.LZ, app = LZ.app, st = app.state;
  var ws = (LZ.workspace = LZ.workspace || {});
  var els = ws.els || (ws.els = {});

  var TABS = [
    { id: 'templates', label: 'Plantillas', icon: 'grid' },
    { id: 'elements',  label: 'Elementos',  icon: 'shapes' },
    { id: 'text',      label: 'Texto',      icon: 'text' },
    { id: 'uploads',   label: 'Subidos',    icon: 'image' },
    { id: 'background',label: 'Fondo',      icon: 'sparkles' },
    { id: 'tools',     label: 'Herramientas',icon: 'edit' },
    { id: 'charts',    label: 'Gráficas',   icon: 'chart' },
    { id: 'layers',    label: 'Capas',      icon: 'layers' },
    { id: 'pages',     label: 'Páginas',    icon: 'pages' }
  ];
  var TAB_LABELS = { edit: 'Editar', templates: 'Plantillas', elements: 'Elementos', text: 'Texto', uploads: 'Subidos', background: 'Fondo', tools: 'Herramientas', charts: 'Gráficas', layers: 'Capas', pages: 'Páginas' };
  var EMOJIS = ['😀','😂','🥰','😎','🤩','🥳','😍','🤔','😢','😡','👍','👏','🙌','🙏','💪','👀','❤️','🧡','💛','💚','💙','💜','🖤','🔥','✨','⭐','🌟','✅','❌','⚡','🌈','☀️','🌙','🌸','🌺','🌻','🍀','🍕','🍔','🍟','🍰','☕','🍎','🎵','🎶','🎨','📸','🎧','🎮','🏆','⚽','🚀','✈️','🏖️','🏠','🎁','🛍️','💎','💰','📱','💻','📌','📣','💬'];
  ws.EMOJIS = EMOJIS;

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

  ws.setSheetOpen = function (open) {
    st.sheetOpen = !!open;
    var panel = document.getElementById('panel');
    if (panel) panel.classList.toggle('sheet-closed', !st.sheetOpen);
  };
  ws.syncSheetTitle = function () {
    var t = document.getElementById('sheet-title');
    if (t) t.textContent = TAB_LABELS[st.tab] || 'Herramientas';
  };

  ws.renderTabs = function () {
    if (!els.tabs) return;
    var hasSel = !!ws.selectedEl();
    var html = '';
    if (hasSel) {
      html += '<button class="tab' + (st.tab === 'edit' ? ' on' : '') + '" type="button" data-tab="edit">' + app.icon('edit') + '<span>Editar</span></button>';
    }
    TABS.forEach(function (t) {
      html += '<button class="tab' + (st.tab === t.id ? ' on' : '') + '" type="button" data-tab="' + t.id + '">' + app.icon(t.icon) + '<span>' + t.label + '</span></button>';
    });
    els.tabs.innerHTML = html;
    ws.syncSheetTitle();
  };

  ws.renderPanel = function () {
    if (!els.panelBody) return;
    if (st.tab === 'edit' && !ws.selectedEl()) st.tab = 'elements';
    if (!TAB_LABELS[st.tab]) st.tab = 'elements';
    ws.renderTabs();
    var html = '';
    if (st.tab === 'edit') html = panelEdit(ws.selectedEl());
    else if (st.tab === 'templates') html = panelTemplates();
    else if (st.tab === 'elements') html = panelElements();
    else if (st.tab === 'text') html = panelText();
    else if (st.tab === 'uploads') html = panelUploads();
    else if (st.tab === 'background') html = panelBackground();
    else if (st.tab === 'tools') html = panelTools();
    else if (st.tab === 'charts') html = panelCharts();
    else if (st.tab === 'layers') html = panelLayers();
    else if (st.tab === 'pages') html = panelPages();
    else html = panelElements();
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

  function panelEdit(el) {
    if (!el) return '<div class="empty" style="margin:8px 0"><div class="empty-icon">✦</div><strong>Nada seleccionado</strong><span>Toca un elemento del lienzo para editarlo.</span></div>';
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
      '<div class="row nowrap" style="justify-content:space-between;background:#f7f8fb;border:1px solid var(--line);border-radius:12px;padding:2px;margin-top:6px">' +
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
    var shd = el.shadow || {};
    html += '<div class="sec"><h3>Sombra</h3>' +
      '<label class="switch-row"><input type="checkbox" data-prop="shadow.enabled"' + (shd.enabled ? ' checked' : '') + '><span>Activar sombra</span></label>' +
      colorCtl('Color de sombra', 'shadow.color', shd.color || '#000000') +
      rangeCtl('Desenfoque', 'shadow.blur', 0, 80, 1, shd.blur || 0, { suffix: ' px' }) +
      '</div>';
    if (el.locked) html += '<p class="hint">Este elemento está bloqueado: desbloquéalo para moverlo.</p>';
    return html;
  }

  function panelTemplates() {
    var html = '<div class="sec"><h3>Plantillas</h3><p class="hint" style="margin:0 0 10px">Toca una plantilla para abrirla como un diseño nuevo.</p><div class="grid-btns" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">';
    LZ.TEMPLATES.forEach(function (tpl) {
      var thumb = app.templateThumb ? app.templateThumb(tpl) : '';
      html += '<button class="tile wide" type="button" data-action="applyTemplate" data-tpl="' + LZ.escapeHtml(tpl.id) + '" style="min-height:72px;flex-direction:column;align-items:stretch;padding:8px;gap:8px">' +
        (thumb ? '<span style="display:block;aspect-ratio:4/5;background:#f1f3f8;border-radius:8px;overflow:hidden;padding:6px"><img src="' + thumb + '" alt="" style="width:100%;height:100%;object-fit:contain;display:block"></span>' : '') +
        '<span style="display:block;font-size:12px;font-weight:700;color:#394152;text-align:left">' + LZ.escapeHtml(tpl.name) + '</span>' +
        '<span style="display:block;font-size:10px;color:#7b8393;text-align:left;margin-top:-4px">' + LZ.escapeHtml(tpl.cat) + '</span></button>';
    });
    html += '</div></div>';
    return html;
  }

  function panelElements() {
    var html = '<div class="sec"><h3>Formas</h3><div class="grid-btns">' +
      LZ.SHAPES.map(function (s) { return shapeTile(s.id, s.name, false, 'addShape', 'data-shape="' + s.id + '"'); }).join('') +
      '</div></div>';
    html += '<div class="sec"><h3>Líneas y acentos</h3><div class="actions-row">' +
      toolBtn('addShape', 'plus', 'Línea', 'data-shape="line"') +
      toolBtn('addShape', 'plus', 'Flecha', 'data-shape="arrow"') +
      toolBtn('addShape', 'plus', 'Estrella', 'data-shape="star"') +
      '</div></div>';
    html += '<div class="sec"><h3>Emojis</h3><div class="grid-btns" style="grid-template-columns:repeat(auto-fill,minmax(46px,1fr))">' +
      EMOJIS.map(function (e) { return '<button class="tile" type="button" data-action="addEmoji" data-emoji="' + e + '" title="' + e + '"><span class="emoji">' + e + '</span></button>'; }).join('') +
      '</div></div>';
    return html;
  }

  function panelText() {
    return '<div class="sec"><h3>Añadir texto</h3>' +
      '<div style="display:flex;flex-direction:column;gap:10px">' +
      '<button class="btn ghost block" type="button" data-action="addText" data-kind="title" style="justify-content:flex-start;min-height:58px;font-size:28px;font-weight:800">Añadir un título</button>' +
      '<button class="btn ghost block" type="button" data-action="addText" data-kind="subtitle" style="justify-content:flex-start;min-height:50px;font-size:20px;font-weight:700">Añadir un subtítulo</button>' +
      '<button class="btn ghost block" type="button" data-action="addText" data-kind="body" style="justify-content:flex-start;min-height:46px;font-size:15px;font-weight:500">Añadir texto de cuerpo</button>' +
      '</div>' +
      '<p class="hint">Toca un texto del lienzo para cambiar fuente, color y estilo.</p></div>' +
      '<div class="sec"><h3>Combinaciones rápidas</h3><div class="actions-row">' +
      toolBtn('addText', 'text', 'Título', 'data-kind="title"') +
      toolBtn('addText', 'text', 'Subtítulo', 'data-kind="subtitle"') +
      toolBtn('addText', 'text', 'Cuerpo', 'data-kind="body"') +
      '</div></div>';
  }

  function panelUploads() {
    var html = '<div class="sec"><h3>Subir imagen</h3>' +
      '<button class="btn primary block" type="button" data-action="addImage">' + app.icon('image') + ' Elegir imagen</button>' +
      '<p class="hint">La imagen se guarda dentro de tu diseño en este dispositivo.</p></div>';
    var assets = (st.project && st.project.assets) || {};
    var keys = Object.keys(assets);
    html += '<div class="sec"><h3>Imágenes de este diseño</h3>';
    if (!keys.length) {
      html += '<div class="empty" style="padding:18px"><span>No has subido imágenes todavía.</span></div>';
    } else {
      html += '<div class="grid-btns" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">';
      keys.slice(-30).reverse().forEach(function (id) {
        var src = assets[id];
        html += '<button class="tile" type="button" data-action="addAssetImage" data-asset="' + LZ.escapeHtml(id) + '" style="padding:4px;min-height:72px;overflow:hidden">' +
          '<img src="' + src + '" alt="" style="width:100%;height:64px;object-fit:cover;border-radius:8px;display:block"></button>';
      });
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  function panelBackground() {
    var page = ws.activePage();
    var bg = page.background || { type: 'solid', color: '#FFFFFF', color2: '#6366F1', angle: 135 };
    var PRESETS = [
      { id: 'white', label: 'Blanco', css: '#ffffff', bg: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0 } },
      { id: 'cream', label: 'Crema', css: '#fff7ea', bg: { type: 'solid', color: '#FFF7EA', color2: '#FFF7EA', angle: 0 } },
      { id: 'ink', label: 'Noche', css: '#151a2e', bg: { type: 'solid', color: '#151A2E', color2: '#151A2E', angle: 0 } },
      { id: 'blue', label: 'Azul', css: 'linear-gradient(135deg,#5b7cff,#7c5cff)', bg: { type: 'linear', color: '#5B7CFF', color2: '#7C5CFF', angle: 135 } },
      { id: 'sunset', label: 'Atardecer', css: 'linear-gradient(135deg,#ff9966,#ff5e8a)', bg: { type: 'linear', color: '#FF9966', color2: '#FF5E8A', angle: 135 } },
      { id: 'mint', label: 'Menta', css: 'linear-gradient(135deg,#43e97b,#38f9d7)', bg: { type: 'linear', color: '#43E97B', color2: '#38F9D7', angle: 135 } },
      { id: 'rose', label: 'Rosa', css: 'linear-gradient(135deg,#fbc2eb,#a6c1ee)', bg: { type: 'linear', color: '#FBC2EB', color2: '#A6C1EE', angle: 135 } },
      { id: 'aurora', label: 'Aurora', css: 'radial-gradient(circle,#a18cd1,#fbc2eb)', bg: { type: 'radial', color: '#A18CD1', color2: '#FBC2EB', angle: 0 } }
    ];
    ws.BG_PRESETS = PRESETS;
    var html = '<div class="sec"><h3>Fondos listos</h3><div class="swatches">' +
      PRESETS.map(function (p) {
        return '<button class="swatch" type="button" data-action="bgPreset" data-preset="' + p.id + '" style="width:38px;height:38px;background:' + p.css + '" title="' + p.label + '" aria-label="Fondo ' + p.label + '"></button>';
      }).join('') + '</div></div>';
    html += '<div class="sec"><h3>Color de fondo</h3>' +
      '<div class="seg" style="margin-bottom:10px">' +
      '<button type="button" data-action="setBgType" data-val="solid" class="' + (bg.type === 'solid' ? 'on' : '') + '">Color</button>' +
      '<button type="button" data-action="setBgType" data-val="linear" class="' + (bg.type === 'linear' ? 'on' : '') + '">Degradado</button>' +
      '<button type="button" data-action="setBgType" data-val="radial" class="' + (bg.type === 'radial' ? 'on' : '') + '">Radial</button>' +
      '<button type="button" data-action="setBgType" data-val="none" class="' + (bg.type === 'none' ? 'on' : '') + '">Ninguno</button>' +
      '</div>';
    if (bg.type === 'none') {
      html += '<p class="hint">Fondo transparente. Útil para logos o PNG.</p>';
    } else {
      html += colorCtl('Color', 'background.color', bg.color || '#FFFFFF', { scope: 'page' });
      if (bg.type === 'linear' || bg.type === 'radial') {
        html += colorCtl('Color 2', 'background.color2', bg.color2 || '#6366F1', { scope: 'page' }) +
          rangeCtl('Ángulo', 'background.angle', 0, 360, 1, bg.angle || 0, { scope: 'page', suffix: '°' });
      }
      html += '<button class="btn small ghost" type="button" data-action="applyBgAll">Aplicar a todas las páginas</button>';
    }
    html += '</div>';

    html += '<div class="sec"><h3>Tamaño de página</h3><div class="row" style="align-items:flex-end">' +
      '<label class="field"><span>Ancho (px)</span><input class="inp" id="pg-w" type="number" min="16" max="8000" value="' + page.width + '" inputmode="numeric"></label>' +
      '<label class="field"><span>Alto (px)</span><input class="inp" id="pg-h" type="number" min="16" max="8000" value="' + page.height + '" inputmode="numeric"></label>' +
      '</div><label class="switch-row"><input type="checkbox" id="pg-all"><span>Aplicar a todas las páginas</span></label>' +
      '<button class="btn small block" type="button" data-action="applyPageSize">Aplicar tamaño</button></div>';

    html += '<div class="sec"><h3>Mi paleta</h3><div class="swatches">' +
      (st.project.palette || []).map(function (c) {
        return '<button class="swatch" type="button" data-action="paletteRemove" data-color="' + c + '" style="background:' + c + '" title="Quitar ' + c + '" aria-label="Quitar color ' + c + '"></button>';
      }).join('') + '</div>' +
      '<div class="row nowrap" style="margin-top:10px"><input type="color" id="pal-new" value="#5b7cff" aria-label="Nuevo color">' +
      '<button class="btn small grow" type="button" data-action="paletteAdd">Añadir color</button></div></div>';

    html += '<div class="sec"><h3>Vista</h3>' +
      '<label class="switch-row"><input type="checkbox" id="opt-grid" data-role="toggleGrid"' + (st.showGrid ? ' checked' : '') + '><span>Mostrar cuadrícula</span></label></div>';
    return html;
  }

  function panelTools() {
    var el = ws.selectedEl();
    var html = '<div class="sec"><h3>Acciones rápidas</h3><div class="actions-row">' +
      toolBtn('duplicate', 'copy', 'Duplicar', el ? '' : 'disabled') +
      toolBtn('deleteEl', 'trash', 'Eliminar', el ? '' : 'disabled') +
      toolBtn(el && el.locked ? 'unlockEl' : 'toggleLock', el && el.locked ? 'unlock' : 'lock', el && el.locked ? 'Desbloquear' : 'Bloquear', el ? '' : 'disabled') +
      '</div></div>';
    html += '<div class="sec"><h3>Orden</h3><div class="actions-row">' +
      toolBtn('orderFront', 'orderFront', 'Al frente', el ? '' : 'disabled') +
      toolBtn('orderBack', 'orderBack', 'Al fondo', el ? '' : 'disabled') +
      '</div></div>';
    html += '<div class="sec"><h3>Alinear en página</h3><div class="actions-row">' +
      toolBtn('align', 'alignLeft', 'Izquierda', (el ? '' : 'disabled') + ' data-val="left"') +
      toolBtn('align', 'alignCenter', 'Centro', (el ? '' : 'disabled') + ' data-val="centerX"') +
      toolBtn('align', 'alignRight', 'Derecha', (el ? '' : 'disabled') + ' data-val="right"') +
      toolBtn('align', 'alignTop', 'Arriba', (el ? '' : 'disabled') + ' data-val="top"') +
      toolBtn('align', 'alignMiddle', 'Medio', (el ? '' : 'disabled') + ' data-val="middleY"') +
      toolBtn('align', 'alignBottom', 'Abajo', (el ? '' : 'disabled') + ' data-val="bottom"') +
      '</div></div>';
    html += '<div class="sec"><h3>Ajustes</h3>';
    if (el) {
      html += rangeCtl('Opacidad', 'opacity', 0, 100, 1, el.opacity == null ? 1 : el.opacity, { scale: 0.01, suffix: '%' });
      html += numField('Rotación (°)', 'rotation', el.rotation || 0, 'min="-180" max="180" step="1"');
      if (el.type === 'image') {
        html += '<div class="chip-row" style="margin-top:8px">' + chipBtn('flipH', 'ico:flipH', el.flipH, 'title="Voltear horizontal"') + chipBtn('flipV', 'ico:flipV', el.flipV, 'title="Voltear vertical"') + '</div>';
      }
    } else {
      html += '<p class="hint">Selecciona un elemento para ajustar opacidad, rotación y más.</p>';
    }
    html += '</div>';
    return html;
  }

  /* ---------- gráficas vectoriales (SVG incrustado, sin red) ---------- */
  var CHART_PALETTES = [
    ['#5B7CFF', '#7C5CFF', '#38BDF8', '#F59E0B', '#10B981', '#EC4899'],
    ['#FF7E5F', '#FEB47B', '#F472B6', '#C084FC', '#60A5FA', '#34D399'],
    ['#1E3A8A', '#3B82F6', '#06B6D4', '#14B8A6', '#84CC16', '#F59E0B']
  ];
  function chartValues(data) {
    var vals = String(data == null ? '35,60,45,80,55' : data).split(/[,;\s]+/);
    var out = [];
    for (var i = 0; i < vals.length && out.length < 12; i++) {
      var n = Number(String(vals[i]).replace(',', '.'));
      if (isFinite(n)) out.push(Math.max(0, Math.min(100, n)));
    }
    return out.length ? out : [35, 60, 45, 80, 55];
  }
  ws.buildChartSvg = function (type, opts) {
    opts = opts || {};
    var W = 900, H = 600;
    var title = String(opts.title || '').slice(0, 64);
    var vals = chartValues(opts.data);
    var pal = CHART_PALETTES[Math.max(0, Math.min(2, Number(opts.palette) || 0))];
    var bg = LZ.isHex(opts.bg) ? opts.bg : '#FFFFFF';
    var ink = '#1F2430', muted = '#8891A3', grid = '#E8ECF4';
    var NS = 'http' + '://www.w3.org/2000/svg';
    var parts = ['<svg xmlns="' + NS + '" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">'];
    parts.push('<rect width="' + W + '" height="' + H + '" rx="24" fill="' + bg + '"/>');
    if (title) parts.push('<text x="60" y="76" font-family="Inter,Arial,sans-serif" font-size="38" font-weight="700" fill="' + ink + '">' + LZ.escapeHtml(title) + '</text>');
    var top = title ? 130 : 84, base = 500, left = 70, right = W - 70, plotH = base - top;

    if (type === 'pie') {
      var cx = 320, cy = 340, r = 175, total = 0;
      vals.forEach(function (v) { total += v; });
      if (total <= 0) total = 1;
      var a0 = -Math.PI / 2;
      vals.forEach(function (v, i) {
        var a1 = a0 + (v / total) * Math.PI * 2;
        var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
        var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
        var large = (a1 - a0) > Math.PI ? 1 : 0;
        if (vals.length === 1) parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + pal[i % pal.length] + '"/>');
        else parts.push('<path d="M' + cx + ' ' + cy + ' L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z" fill="' + pal[i % pal.length] + '" stroke="' + bg + '" stroke-width="4"/>');
        a0 = a1;
      });
      parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="68" fill="' + bg + '"/>');
      parts.push('<text x="' + cx + '" y="' + (cy + 10) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="26" font-weight="700" fill="' + ink + '">' + Math.round(total) + '</text>');
      vals.forEach(function (v, i) {
        var y = 220 + i * 56;
        parts.push('<rect x="590" y="' + (y - 18) + '" width="24" height="24" rx="6" fill="' + pal[i % pal.length] + '"/>');
        parts.push('<text x="630" y="' + y + '" font-family="Inter,Arial,sans-serif" font-size="24" fill="' + ink + '">Dato ' + (i + 1) + ': ' + Math.round(v) + '</text>');
      });
    } else if (type === 'lines') {
      for (var g = 0; g <= 4; g++) {
        var gy = base - plotH * (g / 4);
        parts.push('<line x1="' + left + '" y1="' + gy.toFixed(1) + '" x2="' + right + '" y2="' + gy.toFixed(1) + '" stroke="' + grid + '" stroke-width="2"/>');
        parts.push('<text x="' + (left - 12) + '" y="' + (gy + 7).toFixed(1) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="18" fill="' + muted + '">' + (g * 25) + '</text>');
      }
      var step = (right - left) / Math.max(1, vals.length - 1);
      var coords = vals.map(function (v, i) { return [left + i * step, base - plotH * (v / 100)]; });
      var area = 'M' + left + ' ' + base + ' ' + coords.map(function (p) { return 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ') + ' L' + right + ' ' + base + ' Z';
      parts.push('<path d="' + area + '" fill="' + pal[0] + '" opacity=".12"/>');
      parts.push('<polyline points="' + coords.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="none" stroke="' + pal[0] + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>');
      coords.forEach(function (p, i) {
        parts.push('<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="10" fill="' + bg + '" stroke="' + pal[i % pal.length] + '" stroke-width="6"/>');
        parts.push('<text x="' + p[0].toFixed(1) + '" y="' + (p[1] - 22).toFixed(1) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="20" font-weight="700" fill="' + ink + '">' + Math.round(vals[i]) + '</text>');
      });
    } else if (type === 'progress') {
      var rowH = Math.min(92, (base - top) / Math.max(1, vals.length));
      vals.slice(0, 5).forEach(function (v, i) {
        var y = top + i * rowH;
        parts.push('<text x="' + left + '" y="' + (y + 30) + '" font-family="Inter,Arial,sans-serif" font-size="24" font-weight="700" fill="' + ink + '">Dato ' + (i + 1) + '</text>');
        parts.push('<text x="' + right + '" y="' + (y + 30) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="24" font-weight="700" fill="' + pal[i % pal.length] + '">' + Math.round(v) + '%</text>');
        parts.push('<rect x="' + left + '" y="' + (y + 44) + '" width="' + (right - left) + '" height="22" rx="11" fill="' + grid + '"/>');
        parts.push('<rect x="' + left + '" y="' + (y + 44) + '" width="' + Math.max(22, (right - left) * (v / 100)).toFixed(1) + '" height="22" rx="11" fill="' + pal[i % pal.length] + '"/>');
      });
    } else {
      for (var g2 = 0; g2 <= 4; g2++) {
        var gy2 = base - plotH * (g2 / 4);
        parts.push('<line x1="' + left + '" y1="' + gy2.toFixed(1) + '" x2="' + right + '" y2="' + gy2.toFixed(1) + '" stroke="' + grid + '" stroke-width="2"/>');
        parts.push('<text x="' + (left - 12) + '" y="' + (gy2 + 7).toFixed(1) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="18" fill="' + muted + '">' + (g2 * 25) + '</text>');
      }
      var bw = Math.min(110, (right - left) / vals.length * 0.62);
      var gap = (right - left) / vals.length;
      vals.forEach(function (v, i) {
        var bh = Math.max(6, plotH * (v / 100));
        var x = left + gap * i + (gap - bw) / 2;
        var y = base - bh;
        parts.push('<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="12" fill="' + pal[i % pal.length] + '"/>');
        parts.push('<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 12).toFixed(1) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="20" font-weight="700" fill="' + ink + '">' + Math.round(v) + '</text>');
        parts.push('<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (base + 34) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="20" fill="' + muted + '">' + (i + 1) + '</text>');
      });
      parts.push('<line x1="' + left + '" y1="' + base + '" x2="' + right + '" y2="' + base + '" stroke="' + grid + '" stroke-width="3"/>');
    }
    parts.push('</svg>');
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(parts.join(''));
  };

  function panelCharts() {
    var html = '<div class="sec"><h3>Crear gráfica</h3>' +
      '<label class="field"><span>Tipo</span><select class="inp" id="ch-type">' +
      '<option value="bars">Barras</option><option value="lines">Líneas</option><option value="pie">Circular</option><option value="progress">Progreso</option></select></label>' +
      '<div style="height:10px"></div>' +
      '<label class="field"><span>Título (opcional)</span><input class="inp" id="ch-title" type="text" maxlength="64" placeholder="Mis resultados"></label>' +
      '<div style="height:10px"></div>' +
      '<label class="field"><span>Valores (separados por coma, 0–100)</span><input class="inp" id="ch-data" type="text" value="35,60,45,80,55" placeholder="35,60,45,80"></label>' +
      '<div style="height:10px"></div>' +
      '<label class="field"><span>Paleta</span><select class="inp" id="ch-palette">' +
      '<option value="0">Azul y violeta</option><option value="1">Cálido</option><option value="2">Océano</option></select></label>' +
      '<div style="height:12px"></div>' +
      '<button class="btn primary block" type="button" data-action="addChart">' + app.icon('chart') + ' Insertar gráfica</button>' +
      '<p class="hint">Se inserta como imagen vectorial editable en posición, tamaño y rotación.</p></div>';
    return html;
  }

  function panelLayers() {
    var page = ws.activePage();
    var list = page.elements.slice().reverse();
    var html = '<p class="hint" style="margin:0 0 10px">Arriba = más al frente. Toca un elemento para editarlo.</p><div class="layer-list">';
    if (!list.length) html += '<div class="empty" style="padding:18px"><span>Esta página no tiene elementos.</span></div>';
    list.forEach(function (el) {
      var id = LZ.escapeHtml(el.id);
      html += '<div class="layer' + (el.id === st.selectedId ? ' on' : '') + (el.visible === false ? ' off' : '') + '">' +
        '<button class="lname" type="button" data-action="layerSelect" data-id="' + id + '">' + app.icon(typeIcon(el)) + '<span style="overflow:hidden;text-overflow:ellipsis">' + LZ.escapeHtml(el.name || typeLabel(el)) + (el.locked ? ' 🔒' : '') + '</span></button>' +
        '<button class="lbtn" type="button" data-action="layerVisible" data-id="' + id + '" title="' + (el.visible === false ? 'Mostrar' : 'Ocultar') + '">' + app.icon(el.visible === false ? 'eyeOff' : 'eye') + '</button>' +
        '<button class="lbtn" type="button" data-action="layerLock" data-id="' + id + '" title="' + (el.locked ? 'Desbloquear' : 'Bloquear') + '">' + app.icon(el.locked ? 'lock' : 'unlock') + '</button>' +
        '<button class="lbtn" type="button" data-action="layerMove" data-dir="1" data-id="' + id + '" title="Subir">' + app.icon('up') + '</button>' +
        '<button class="lbtn" type="button" data-action="layerMove" data-dir="-1" data-id="' + id + '" title="Bajar">' + app.icon('down') + '</button>' +
        '</div>';
    });
    html += '</div>';
    return html;
  }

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

/* Lienzo — núcleo de geometría, texto, formas y renderizado.
 * Código original (MIT). Sin dependencias externas. */
(function () {
  'use strict';
  var LZ = (window.LZ = window.LZ || {});

  /* ---------- utilidades ---------- */
  LZ.uid = function (prefix) {
    var s = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    return (prefix || 'id') + '_' + s;
  };
  LZ.clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
  LZ.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  LZ.escapeHtml = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };
  LZ.slug = function (s) {
    return String(s || 'diseno').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'diseno';
  };
  LZ.isHex = function (c) { return typeof c === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c); };
  /* Acepta #rgb, #rgba, #rrggbb y #rrggbbaa y devuelve siempre #rrggbb. */
  LZ.normalizeHex = function (c) {
    if (typeof c !== 'string') return null;
    var v = c.trim().toLowerCase();
    if (!/^#[0-9a-f]{3,8}$/.test(v)) return null;
    var h = v.slice(1);
    if (h.length === 3 || h.length === 4) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length === 6 || h.length === 8) return '#' + h.slice(0, 6);
    return null;
  };
  LZ.hexToRgba = function (hex, alpha) {
    if (typeof hex !== 'string') return 'rgba(0,0,0,' + alpha + ')';
    if (hex.charAt(0) !== '#') return hex;
    var h = hex.slice(1);
    if (h.length === 3 || h.length === 4) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16) || 0;
    var g = parseInt(h.slice(2, 4), 16) || 0;
    var b = parseInt(h.slice(4, 6), 16) || 0;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  };
  LZ.rgbToHex = function (r, g, b) {
    return '#' + [r, g, b].map(function (v) { return ('0' + Math.round(LZ.clamp(v, 0, 255)).toString(16)).slice(-2); }).join('');
  };

  /* ---------- fuentes (pilas del sistema, sin descargas) ---------- */
  LZ.FONTS = [
    { id: 'sans', name: 'Moderna', stack: 'Roboto, "Helvetica Neue", Arial, sans-serif' },
    { id: 'serif', name: 'Clásica', stack: 'Georgia, "Noto Serif", "Times New Roman", serif' },
    { id: 'display', name: 'Impacto', stack: 'Impact, "Arial Black", "Roboto Condensed", sans-serif' },
    { id: 'mono', name: 'Mono', stack: '"Roboto Mono", "Droid Sans Mono", "Courier New", monospace' },
    { id: 'hand', name: 'Manuscrita', stack: '"Comic Sans MS", "Segoe Print", "Bradley Hand", cursive' },
    { id: 'elegant', name: 'Elegante', stack: '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif' },
    { id: 'rounded', name: 'Redonda', stack: '"Trebuchet MS", Verdana, "Segoe UI", sans-serif' },
    { id: 'condensed', name: 'Compacta', stack: '"Arial Narrow", "Roboto Condensed", "Helvetica Neue", sans-serif' }
  ];
  LZ.fontById = function (id) {
    for (var i = 0; i < LZ.FONTS.length; i++) if (LZ.FONTS[i].id === id) return LZ.FONTS[i];
    return LZ.FONTS[0];
  };
  LZ.fontString = function (el) {
    var f = LZ.fontById(el.font);
    var size = Math.max(1, Number(el.fontSize) || 32);
    return (el.italic ? 'italic ' : '') + (el.bold ? '700 ' : '400 ') + size + 'px ' + f.stack;
  };

  /* ---------- formas ---------- */
  LZ.SHAPES = [
    { id: 'rect', name: 'Rectángulo' },
    { id: 'roundRect', name: 'Redondeado' },
    { id: 'ellipse', name: 'Círculo' },
    { id: 'triangle', name: 'Triángulo' },
    { id: 'diamond', name: 'Rombo' },
    { id: 'star', name: 'Estrella' },
    { id: 'pentagon', name: 'Pentágono' },
    { id: 'hexagon', name: 'Hexágono' },
    { id: 'heart', name: 'Corazón' },
    { id: 'bubble', name: 'Bocadillo' },
    { id: 'arrow', name: 'Flecha' },
    { id: 'line', name: 'Línea' }
  ];
  LZ.shapeName = function (id) {
    for (var i = 0; i < LZ.SHAPES.length; i++) if (LZ.SHAPES[i].id === id) return LZ.SHAPES[i].name;
    return 'Forma';
  };

  LZ.roundRectPath = function (ctx, x, y, w, h, r) {
    var rr = Math.max(0, Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2));
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    if (rr > 0) ctx.arcTo(x + w, y, x + w, y + rr, rr);
    ctx.lineTo(x + w, y + h - rr);
    if (rr > 0) ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
    ctx.lineTo(x + rr, y + h);
    if (rr > 0) ctx.arcTo(x, y + h, x, y + h - rr, rr);
    ctx.lineTo(x, y + rr);
    if (rr > 0) ctx.arcTo(x, y, x + rr, y, rr);
    ctx.closePath();
  };

  /* Traza la forma centrada en (0,0) con ancho w y alto h. */
  LZ.traceShape = function (ctx, shape, w, h, el) {
    var hw = w / 2, hh = h / 2;
    var i, a, x, y;
    switch (shape) {
      case 'roundRect':
        LZ.roundRectPath(ctx, -hw, -hh, w, h, (el && el.cornerRadius) || Math.min(w, h) * 0.18);
        break;
      case 'ellipse':
        ctx.ellipse(0, 0, Math.abs(hw), Math.abs(hh), 0, 0, Math.PI * 2);
        break;
      case 'triangle':
        ctx.moveTo(0, -hh); ctx.lineTo(hw, hh); ctx.lineTo(-hw, hh); ctx.closePath();
        break;
      case 'diamond':
        ctx.moveTo(0, -hh); ctx.lineTo(hw, 0); ctx.lineTo(0, hh); ctx.lineTo(-hw, 0); ctx.closePath();
        break;
      case 'pentagon':
      case 'hexagon':
        var n = shape === 'pentagon' ? 5 : 6;
        for (i = 0; i < n; i++) {
          a = -Math.PI / 2 + i * 2 * Math.PI / n;
          x = Math.cos(a) * hw; y = Math.sin(a) * hh;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        break;
      case 'star':
        var pts = 5, inner = 0.45;
        for (i = 0; i < pts * 2; i++) {
          a = -Math.PI / 2 + i * Math.PI / pts;
          var rad = i % 2 === 0 ? 1 : inner;
          x = Math.cos(a) * hw * rad; y = Math.sin(a) * hh * rad;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        break;
      case 'heart':
        var P = function (px, py) { return [(px - 0.5) * w, (py - 0.5) * h]; };
        var m = P(0.5, 1.0); ctx.moveTo(m[0], m[1]);
        var c;
        c = P(0.1, 0.72); ctx.bezierCurveTo(c[0], c[1], P(0.0, 0.45)[0], P(0.0, 0.45)[1], P(0.0, 0.28)[0], P(0.0, 0.28)[1]);
        c = P(0.0, 0.05); ctx.bezierCurveTo(c[0], c[1], P(0.18, 0.0)[0], P(0.18, 0.0)[1], P(0.32, 0.0)[0], P(0.32, 0.0)[1]);
        c = P(0.42, 0.0); ctx.bezierCurveTo(c[0], c[1], P(0.5, 0.08)[0], P(0.5, 0.08)[1], P(0.5, 0.2)[0], P(0.5, 0.2)[1]);
        c = P(0.5, 0.08); ctx.bezierCurveTo(c[0], c[1], P(0.58, 0.0)[0], P(0.58, 0.0)[1], P(0.68, 0.0)[0], P(0.68, 0.0)[1]);
        c = P(0.82, 0.0); ctx.bezierCurveTo(c[0], c[1], P(1.0, 0.05)[0], P(1.0, 0.05)[1], P(1.0, 0.28)[0], P(1.0, 0.28)[1]);
        c = P(1.0, 0.45); ctx.bezierCurveTo(c[0], c[1], P(0.9, 0.72)[0], P(0.9, 0.72)[1], P(0.5, 1.0)[0], P(0.5, 1.0)[1]);
        ctx.closePath();
        break;
      case 'bubble':
        var tailH = Math.min(Math.abs(h) * 0.22, Math.abs(w) * 0.3);
        var bodyH = h - tailH;
        LZ.roundRectPath(ctx, -hw, -hh, w, bodyH, (el && el.cornerRadius) || Math.min(w, bodyH) * 0.16);
        ctx.moveTo(-hw + w * 0.16, hh - tailH + 1);
        ctx.lineTo(-hw + w * 0.14, hh);
        ctx.lineTo(-hw + w * 0.32, hh - tailH + 1);
        ctx.closePath();
        break;
      case 'arrow':
        var th = Math.max(2, Number(el && el.strokeWidth) || 8);
        var headL = Math.min(Math.abs(w) * 0.45, Math.max(th * 2.6, Math.abs(h) * 0.85));
        var headW = Math.max(th * 2.2, Math.abs(h) * 0.85);
        var shaftR = hw - headL;
        if (shaftR < -hw + 1) shaftR = -hw + 1;
        ctx.moveTo(-hw, -th / 2);
        ctx.lineTo(shaftR, -th / 2);
        ctx.lineTo(shaftR, -headW / 2);
        ctx.lineTo(hw, 0);
        ctx.lineTo(shaftR, headW / 2);
        ctx.lineTo(shaftR, th / 2);
        ctx.lineTo(-hw, th / 2);
        ctx.closePath();
        break;
      default:
        ctx.rect(-hw, -hh, w, h);
    }
  };

  /* ---------- texto ---------- */
  var measureCtx = null;
  function getMeasureCtx() {
    if (!measureCtx) {
      var c = document.createElement('canvas');
      c.width = 8; c.height = 8;
      measureCtx = c.getContext('2d');
    }
    return measureCtx;
  }
  LZ.measureTextWidth = function (ctx, text, ls) {
    var base = ctx.measureText(text).width;
    if (!ls) return base;
    return base + ls * Math.max(0, text.length - 1);
  };

  LZ.wrapText = function (ctx, text, maxWidth, ls) {
    var rawLines = String(text == null ? '' : text).split('\n');
    var out = [];
    var maxW = Math.max(4, maxWidth);
    function breakWord(word, first) {
      var chunk = first ? '' : '';
      var chars = Array.from ? Array.from(word) : word.split('');
      for (var i = 0; i < chars.length; i++) {
        var test = chunk + chars[i];
        if (chunk !== '' && LZ.measureTextWidth(ctx, test, ls) > maxW) {
          out.push(chunk);
          chunk = chars[i];
        } else chunk = test;
      }
      return chunk;
    }
    for (var li = 0; li < rawLines.length; li++) {
      var raw = rawLines[li];
      if (raw === '') { out.push(''); continue; }
      var words = raw.split(/(\s+)/).filter(function (t) { return t.length > 0; });
      var line = '';
      for (var wi = 0; wi < words.length; wi++) {
        var word = words[wi];
        if (/^\s+$/.test(word)) {
          if (line !== '') line += ' ';
          continue;
        }
        var candidate = line === '' ? word : line + word;
        if (LZ.measureTextWidth(ctx, candidate, ls) <= maxW) { line = candidate; continue; }
        if (line !== '') { out.push(line.replace(/\s+$/, '')); line = ''; }
        if (LZ.measureTextWidth(ctx, word, ls) > maxW) line = breakWord(word, true);
        else line = word;
      }
      out.push(line.replace(/\s+$/, ''));
    }
    return out.length ? out : [''];
  };

  LZ.layoutText = function (el) {
    var ctx = getMeasureCtx();
    ctx.save();
    ctx.font = LZ.fontString(el);
    var ls = Number(el.letterSpacing) || 0;
    var pad = Math.max(0, Number(el.textPadding) || 0);
    var display = el.uppercase ? String(el.text == null ? '' : el.text).toUpperCase() : String(el.text == null ? '' : el.text);
    var innerW = Math.max(4, (Number(el.w) || 100) - pad * 2);
    var lines = LZ.wrapText(ctx, display, innerW, ls);
    var fs = Math.max(1, Number(el.fontSize) || 32);
    var lh = fs * (Number(el.lineHeight) || 1.2);
    ctx.restore();
    return { lines: lines, lineH: lh, height: lines.length * lh + pad * 2, pad: pad, display: display };
  };
  LZ.reflowText = function (el) {
    if (!el || el.type !== 'text') return;
    var lay = LZ.layoutText(el);
    el.h = Math.max(4, Math.round(lay.height * 100) / 100);
  };
  LZ.reflowAll = function (page) {
    if (!page) return;
    (page.elements || []).forEach(function (el) { if (el.type === 'text') LZ.reflowText(el); });
  };

  function drawSpaced(ctx, text, ax, y, ls, align, doStroke) {
    /* Sin soporte nativo de letterSpacing: dibuja carácter a carácter. */
    var total = LZ.measureTextWidth(ctx, text, ls);
    var x = ax;
    if (align === 'center') x = ax - total / 2;
    else if (align === 'right') x = ax - total;
    ctx.textAlign = 'left';
    var chars = Array.from ? Array.from(text) : text.split('');
    for (var i = 0; i < chars.length; i++) {
      if (doStroke) ctx.strokeText(chars[i], x, y);
      ctx.fillText(chars[i], x, y);
      x += ctx.measureText(chars[i]).width + ls;
    }
  }

  LZ.drawText = function (ctx, el) {
    var lay = LZ.layoutText(el);
    var pad = lay.pad;
    var ls = Number(el.letterSpacing) || 0;
    var align = el.align || 'left';
    var cx = el.x + el.w / 2, cy = el.y + el.h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((Number(el.rotation) || 0) * Math.PI / 180);
    ctx.globalAlpha *= (el.opacity == null ? 1 : el.opacity);
    ctx.font = LZ.fontString(el);
    ctx.textBaseline = 'middle';
    ctx.textAlign = align;
    var supportsLS = 'letterSpacing' in ctx;
    if (supportsLS) ctx.letterSpacing = ls + 'px';
    var ax = align === 'left' ? -el.w / 2 + pad : (align === 'right' ? el.w / 2 - pad : 0);
    var hasShadow = el.shadow && el.shadow.enabled;
    if (hasShadow) {
      ctx.shadowColor = LZ.hexToRgba(el.shadow.color || '#000000', 0.55);
      ctx.shadowBlur = Math.max(0, Number(el.shadow.blur) || 0);
      ctx.shadowOffsetX = Number(el.shadow.x) || 0;
      ctx.shadowOffsetY = Number(el.shadow.y) || 0;
    }
    var hasOutline = el.outline && el.outline.enabled && (Number(el.outline.width) || 0) > 0;
    for (var i = 0; i < lay.lines.length; i++) {
      var line = lay.lines[i];
      var ly = -el.h / 2 + pad + lay.lineH * (i + 0.5);
      if (!line) continue;
      if (el.underline) {
        /* Con letterSpacing nativo, measureText ya lo incluye; no sumarlo dos veces. */
        var uw = supportsLS ? ctx.measureText(line).width : LZ.measureTextWidth(ctx, line, ls);
        var ux = align === 'left' ? ax : (align === 'right' ? ax - uw : -uw / 2);
        ctx.save();
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = el.color || '#111827';
        ctx.fillRect(ux, ly + (Number(el.fontSize) || 32) * 0.42, uw, Math.max(1, (Number(el.fontSize) || 32) * 0.06));
        ctx.restore();
      }
      if (supportsLS) {
        if (hasOutline) {
          ctx.save();
          ctx.lineJoin = 'round'; ctx.miterLimit = 2;
          ctx.strokeStyle = el.outline.color || '#000000';
          ctx.lineWidth = (Number(el.outline.width) || 1) * 2;
          ctx.strokeText(line, ax, ly);
          ctx.restore();
        }
        ctx.fillStyle = el.color || '#111827';
        ctx.fillText(line, ax, ly);
      } else {
        ctx.save();
        if (hasOutline) {
          ctx.strokeStyle = el.outline.color || '#000000';
          ctx.lineJoin = 'round'; ctx.miterLimit = 2;
          ctx.lineWidth = (Number(el.outline.width) || 1) * 2;
        }
        ctx.fillStyle = el.color || '#111827';
        drawSpaced(ctx, line, ax, ly, ls, align, hasOutline);
        ctx.restore();
      }
    }
    ctx.restore();
  };

  /* ---------- imágenes ---------- */
  LZ.images = {}; /* assetId -> HTMLImageElement */
  LZ.loadAssetImage = function (assetId, dataUrl) {
    if (!dataUrl) return Promise.resolve(null);
    var existing = LZ.images[assetId];
    if (existing && existing.__loaded) return Promise.resolve(existing);
    if (existing && existing.__failed) delete LZ.images[assetId]; /* reintentar en vez de colgarse */
    return new Promise(function (resolve) {
      var img = new Image();
      img.__loaded = false;
      var settled = false;
      var done = function () {
        if (settled) return; settled = true;
        img.__loaded = true; img.__failed = false;
        LZ.images[assetId] = img;
        if (LZ.onImageReady) LZ.onImageReady(assetId);
        resolve(img);
      };
      var fail = function () {
        if (settled) return; settled = true;
        img.__failed = true;
        LZ.images[assetId] = img;
        resolve(null);
      };
      img.onload = done;
      img.onerror = fail;
      img.src = dataUrl;
      if (img.complete) { if (img.naturalWidth) done(); else fail(); }
    });
  };
  LZ.preloadPageImages = function (page, assets) {
    if (!page || !assets) return Promise.resolve();
    var jobs = [];
    (page.elements || []).forEach(function (el) {
      if (el.type === 'image' && el.assetId && assets[el.assetId]) {
        var p = LZ.loadAssetImage(el.assetId, assets[el.assetId]);
        if (p && p.then) jobs.push(p);
      }
    });
    return Promise.all(jobs);
  };

  LZ.filterString = function (f, k) {
    f = f || {};
    var parts = [];
    if (Number(f.brightness)) parts.push('brightness(' + (100 + Number(f.brightness)) + '%)');
    if (Number(f.contrast)) parts.push('contrast(' + (100 + Number(f.contrast)) + '%)');
    if (Number(f.saturation)) parts.push('saturate(' + (100 + Number(f.saturation)) + '%)');
    if (Number(f.grayscale)) parts.push('grayscale(' + Number(f.grayscale) + '%)');
    if (Number(f.sepia)) parts.push('sepia(' + Number(f.sepia) + '%)');
    if (Number(f.hue)) parts.push('hue-rotate(' + Number(f.hue) + 'deg)');
    if (Number(f.blur)) parts.push('blur(' + (Number(f.blur) * (k || 1)).toFixed(2) + 'px)');
    return parts.length ? parts.join(' ') : 'none';
  };

  LZ.drawImageEl = function (ctx, el, env) {
    var w = el.w, h = el.h, hw = w / 2, hh = h / 2;
    var r = Math.max(0, Math.min(Number(el.cornerRadius) || 0, Math.min(Math.abs(w), Math.abs(h)) / 2));
    ctx.save();
    ctx.translate(el.x + w / 2, el.y + h / 2);
    ctx.rotate((Number(el.rotation) || 0) * Math.PI / 180);
    ctx.globalAlpha *= (el.opacity == null ? 1 : el.opacity);
    /* sombra como bloque debajo */
    if (el.shadow && el.shadow.enabled) {
      ctx.save();
      ctx.shadowColor = LZ.hexToRgba(el.shadow.color || '#000000', 0.5);
      ctx.shadowBlur = Math.max(0, Number(el.shadow.blur) || 0);
      ctx.shadowOffsetX = Number(el.shadow.x) || 0;
      ctx.shadowOffsetY = Number(el.shadow.y) || 0;
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      if (r > 0) LZ.roundRectPath(ctx, -hw, -hh, w, h, r); else ctx.rect(-hw, -hh, w, h);
      ctx.fill();
      ctx.restore();
    }
    var img = LZ.images[el.assetId];
    ctx.save();
    ctx.beginPath();
    if (r > 0) LZ.roundRectPath(ctx, -hw, -hh, w, h, r); else ctx.rect(-hw, -hh, w, h);
    ctx.clip();
    var filter = LZ.filterString(el.filters, env && env.k ? env.k : 1);
    if (filter !== 'none') ctx.filter = filter;
    if (img && img.__loaded && img.naturalWidth) {
      var nw = img.naturalWidth, nh = img.naturalHeight;
      var fit = el.fit || 'cover';
      var dw = w, dh = h, dx = -hw, dy = -hh;
      if (fit === 'cover' || fit === 'contain') {
        var s = fit === 'cover' ? Math.max(w / nw, h / nh) : Math.min(w / nw, h / nh);
        dw = nw * s; dh = nh * s; dx = -dw / 2; dy = -dh / 2;
      }
      ctx.save();
      ctx.scale(el.flipH ? -1 : 1, el.flipV ? -1 : 1);
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    } else {
      ctx.fillStyle = '#252938';
      ctx.fillRect(-hw, -hh, w, h);
      ctx.fillStyle = '#8d93a8';
      ctx.font = Math.max(10, Math.min(28, Math.min(w, h) * 0.12)) + 'px Roboto, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Imagen', 0, 0);
    }
    ctx.restore();
    if (el.stroke && Number(el.strokeWidth) > 0) {
      ctx.strokeStyle = el.stroke; ctx.lineWidth = Number(el.strokeWidth);
      ctx.beginPath();
      if (r > 0) LZ.roundRectPath(ctx, -hw, -hh, w, h, r); else ctx.rect(-hw, -hh, w, h);
      ctx.stroke();
    }
    ctx.restore();
  };

  /* ---------- formas: dibujo ---------- */
  LZ.drawShape = function (ctx, el) {
    var w = el.w, h = el.h;
    ctx.save();
    ctx.translate(el.x + w / 2, el.y + h / 2);
    ctx.rotate((Number(el.rotation) || 0) * Math.PI / 180);
    ctx.globalAlpha *= (el.opacity == null ? 1 : el.opacity);
    if (el.shape === 'line') {
      ctx.strokeStyle = el.stroke || el.fill || '#111827';
      ctx.lineWidth = Math.max(1, Number(el.strokeWidth) || 4);
      ctx.lineCap = 'round';
      if (el.shadow && el.shadow.enabled) {
        ctx.shadowColor = LZ.hexToRgba(el.shadow.color || '#000000', 0.5);
        ctx.shadowBlur = Math.max(0, Number(el.shadow.blur) || 0);
        ctx.shadowOffsetX = Number(el.shadow.x) || 0;
        ctx.shadowOffsetY = Number(el.shadow.y) || 0;
      }
      ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.stroke();
      ctx.restore();
      return;
    }
    if (el.shadow && el.shadow.enabled) {
      ctx.shadowColor = LZ.hexToRgba(el.shadow.color || '#000000', 0.5);
      ctx.shadowBlur = Math.max(0, Number(el.shadow.blur) || 0);
      ctx.shadowOffsetX = Number(el.shadow.x) || 0;
      ctx.shadowOffsetY = Number(el.shadow.y) || 0;
    }
    ctx.beginPath();
    LZ.traceShape(ctx, el.shape || 'rect', w, h, el);
    var isLineLike = el.shape === 'arrow';
    if (el.fill && el.fill !== 'none') {
      ctx.fillStyle = isLineLike ? (el.stroke || el.fill) : el.fill;
      ctx.fill();
    }
    ctx.shadowColor = 'transparent';
    if (!isLineLike && el.stroke && Number(el.strokeWidth) > 0) {
      ctx.strokeStyle = el.stroke;
      ctx.lineWidth = Number(el.strokeWidth);
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();
  };

  /* ---------- fondo ---------- */
  LZ.drawBackground = function (ctx, w, h, bg) {
    bg = bg || { type: 'solid', color: '#ffffff' };
    if (bg.type === 'none') return;
    if (bg.type === 'linear') {
      var rad = (Number(bg.angle) || 0) * Math.PI / 180;
      var cx = w / 2, cy = h / 2;
      var len = Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
      var x1 = cx - Math.cos(rad) * len / 2, y1 = cy - Math.sin(rad) * len / 2;
      var x2 = cx + Math.cos(rad) * len / 2, y2 = cy + Math.sin(rad) * len / 2;
      var g = ctx.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, bg.color || '#000000');
      g.addColorStop(1, bg.color2 || '#ffffff');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      return;
    }
    if (bg.type === 'radial') {
      var rg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.75);
      rg.addColorStop(0, bg.color || '#000000');
      rg.addColorStop(1, bg.color2 || '#ffffff');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);
      return;
    }
    ctx.fillStyle = bg.color || '#ffffff';
    ctx.fillRect(0, 0, w, h);
  };

  /* ---------- página ---------- */
  LZ.renderPage = function (ctx, page, env) {
    env = env || {};
    ctx.save();
    if (!env.skipBackground) LZ.drawBackground(ctx, page.width, page.height, page.background);
    var list = page.elements || [];
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.visible === false) continue;
      if (el.type === 'text') { LZ.reflowText(el); LZ.drawText(ctx, el); }
      else if (el.type === 'shape') LZ.drawShape(ctx, el);
      else if (el.type === 'image') LZ.drawImageEl(ctx, el, env);
    }
    ctx.restore();
  };

  LZ.renderToCanvas = function (page, scale, opts) {
    opts = opts || {};
    var assets = opts.assets || {};
    return LZ.preloadPageImages(page, assets).then(function () {
      var c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(page.width * scale));
      c.height = Math.max(1, Math.round(page.height * scale));
      var ctx = c.getContext('2d');
      /* fondo blanco opcional para miniaturas */
      if (opts.whiteUnderlay) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height); }
      var kx = c.width / page.width, ky = c.height / page.height;
      ctx.setTransform(kx, 0, 0, ky, 0, 0);
      LZ.renderPage(ctx, page, { k: kx, skipBackground: !!opts.transparent });
      return c;
    });
  };

  /* ---------- geometría de elementos ---------- */
  LZ.centerOf = function (el) { return { x: el.x + el.w / 2, y: el.y + el.h / 2 }; };
  LZ.rotateVec = function (x, y, rad) {
    var c = Math.cos(rad), s = Math.sin(rad);
    return { x: x * c - y * s, y: x * s + y * c };
  };
  LZ.toWorld = function (el, lx, ly) {
    var c = LZ.centerOf(el);
    var rad = (Number(el.rotation) || 0) * Math.PI / 180;
    var v = LZ.rotateVec(lx, ly, rad);
    return { x: c.x + v.x, y: c.y + v.y };
  };
  LZ.toLocal = function (el, px, py) {
    var c = LZ.centerOf(el);
    var rad = (Number(el.rotation) || 0) * Math.PI / 180;
    return LZ.rotateVec(px - c.x, py - c.y, -rad);
  };
  LZ.worldBounds = function (el) {
    var rad = (Number(el.rotation) || 0) * Math.PI / 180;
    if (!rad) return { x: el.x, y: el.y, w: el.w, h: el.h };
    var c = LZ.centerOf(el), hw = el.w / 2, hh = el.h / 2;
    var cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
    var bw = hw * cos * 2 + hh * sin * 2, bh = hw * sin * 2 + hh * cos * 2;
    return { x: c.x - bw / 2, y: c.y - bh / 2, w: bw, h: bh };
  };
  LZ.hitTest = function (el, px, py) {
    if (el.visible === false) return false;
    var p = LZ.toLocal(el, px, py);
    if (el.type === 'shape' && (el.shape === 'line' || el.shape === 'arrow')) {
      var pad = Math.max(12, (Number(el.strokeWidth) || 4) * 1.5);
      if (el.type === 'shape' && el.shape === 'line') {
        if (p.x < -el.w / 2 - pad || p.x > el.w / 2 + pad) return false;
        return Math.abs(p.y) <= pad + el.h / 2;
      }
      return Math.abs(p.x) <= el.w / 2 + pad && Math.abs(p.y) <= Math.max(el.h / 2, pad) + pad;
    }
    if (el.type === 'shape' && el.shape === 'ellipse') {
      var rx = el.w / 2 || 1, ry = el.h / 2 || 1;
      return (p.x * p.x) / (rx * rx) + (p.y * p.y) / (ry * ry) <= 1.12;
    }
    return Math.abs(p.x) <= el.w / 2 && Math.abs(p.y) <= el.h / 2;
  };

  /* posiciones de manijas en coordenadas de diseño; unit = px de pantalla por unidad
     para mantener separación constante en pantalla */
  LZ.handleNames = function (el) {
    if (el.type === 'shape' && (el.shape === 'line' || el.shape === 'arrow')) return ['w', 'e', 'rotate'];
    if (el.type === 'text') return ['nw', 'ne', 'se', 'sw', 'w', 'e', 'rotate'];
    return ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w', 'rotate'];
  };
  LZ.handlePositions = function (el, unit) {
    var hw = el.w / 2, hh = el.h / 2;
    var names = LZ.handleNames(el);
    var dist = 30 / (unit || 1);
    var map = {};
    for (var i = 0; i < names.length; i++) {
      var n = names[i];
      var lx = 0, ly = 0;
      if (n === 'rotate') { lx = 0; ly = -hh - dist; }
      else {
        if (n.indexOf('w') >= 0) lx = -hw; else if (n.indexOf('e') >= 0) lx = hw;
        if (n.indexOf('n') >= 0) ly = -hh; else if (n.indexOf('s') >= 0) ly = hh;
      }
      var p = LZ.toWorld(el, lx, ly);
      p.name = n;
      map[n] = p;
    }
    return map;
  };
  LZ.cornerPoints = function (el) {
    var hw = el.w / 2, hh = el.h / 2;
    return [LZ.toWorld(el, -hw, -hh), LZ.toWorld(el, hw, -hh), LZ.toWorld(el, hw, hh), LZ.toWorld(el, -hw, hh)];
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = LZ;
})();

/* Lienzo — modelo de datos, plantillas originales y almacenamiento local. */
(function () {
  'use strict';
  var LZ = window.LZ;

  LZ.DEFAULT_PALETTE = ['#0F172A', '#FFFFFF', '#EF4444', '#F97316', '#F59E0B', '#84CC16', '#10B981', '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899'];
  LZ.QUICK_COLORS = ['#000000', '#FFFFFF', '#0F172A', '#334155', '#64748B', '#EF4444', '#F97316', '#F59E0B', '#FACC15', '#84CC16', '#22C55E', '#10B981', '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', '#F43F5E', '#FDE68A', '#FECACA', '#BFDBFE', '#D9F99D'];

  LZ.SIZES = [
    { group: 'Redes sociales', items: [
      { name: 'Instagram · Publicación', w: 1080, h: 1080 },
      { name: 'Instagram · Vertical', w: 1080, h: 1350 },
      { name: 'Historia / TikTok', w: 1080, h: 1920 },
      { name: 'YouTube · Miniatura', w: 1280, h: 720 },
      { name: 'Facebook · Portada', w: 1200, h: 630 },
      { name: 'X / Twitter', w: 1600, h: 900 },
      { name: 'Pinterest', w: 1000, h: 1500 }
    ] },
    { group: 'Presentaciones', items: [
      { name: 'Presentación 16:9', w: 1920, h: 1080 },
      { name: 'Presentación 4:3', w: 1440, h: 1080 }
    ] },
    { group: 'Impresión', items: [
      { name: 'A4 vertical', w: 1240, h: 1754 },
      { name: 'A4 horizontal', w: 1754, h: 1240 },
      { name: 'Póster 40×60', w: 1600, h: 2400 },
      { name: 'Tarjeta de presentación', w: 1050, h: 600 },
      { name: 'Flyer', w: 1080, h: 1528 }
    ] },
    { group: 'Básicos', items: [
      { name: 'Cuadrado', w: 1080, h: 1080 },
      { name: 'Logo', w: 800, h: 800 }
    ] }
  ];

  function normColor(v, fallback) {
    var fb = fallback || '#000000';
    if (v == null) return fb;
    var n = LZ.normalizeHex(v);
    return n || fb;
  }
  var MAX_PAGES = 100, MAX_ELEMENTS_PAGE = 2000;
  function defShadow(o) {
    var s = Object.assign({ enabled: false, color: '#000000', blur: 8, x: 2, y: 4 }, o || {});
    s.color = normColor(s.color, '#000000');
    return s;
  }

  LZ.newText = function (o) {
    o = o || {};
    var el = {
      id: o.id || LZ.uid('t'), type: 'text', name: o.name || 'Texto',
      x: o.x == null ? 0 : Number(o.x), y: o.y == null ? 0 : Number(o.y),
      w: o.w == null ? 300 : Math.max(10, Number(o.w)), h: 0,
      rotation: Number(o.rotation) || 0, opacity: o.opacity == null ? 1 : Number(o.opacity),
      visible: o.visible !== false, locked: !!o.locked,
      text: o.text == null ? 'Texto' : String(o.text),
      font: o.font || 'sans', fontSize: LZ.clamp(Number(o.fontSize) || 48, 4, 1200),
      color: normColor(o.color, '#111827'), bold: !!o.bold, italic: !!o.italic, underline: !!o.underline,
      align: (o.align === 'center' || o.align === 'right') ? o.align : 'left', uppercase: !!o.uppercase,
      letterSpacing: Number(o.letterSpacing) || 0, lineHeight: Number(o.lineHeight) || 1.2,
      textPadding: Number(o.textPadding) || 0,
      shadow: defShadow(o.shadow)
    };
    el.outline = Object.assign({ enabled: false, color: '#000000', width: 2 }, o.outline || {});
    el.outline.color = normColor(el.outline.color, '#000000');
    LZ.reflowText(el);
    return el;
  };

  LZ.newShape = function (o) {
    o = o || {};
    var shape = o.shape || 'rect';
    var isLine = shape === 'line' || shape === 'arrow';
    return {
      id: o.id || LZ.uid('s'), type: 'shape', name: o.name || LZ.shapeName(shape),
      shape: shape, x: o.x == null ? 0 : Number(o.x), y: o.y == null ? 0 : Number(o.y),
      w: o.w == null ? 200 : Math.max(1, Number(o.w)), h: o.h == null ? 200 : Math.max(1, Number(o.h)),
      rotation: Number(o.rotation) || 0, opacity: o.opacity == null ? 1 : Number(o.opacity),
      visible: o.visible !== false, locked: !!o.locked,
      fill: normColor(o.fill, isLine ? '#111827' : '#6366F1'),
      stroke: normColor(o.stroke, isLine ? '#111827' : '#000000'),
      strokeWidth: o.strokeWidth == null ? (isLine ? 8 : 0) : Number(o.strokeWidth),
      cornerRadius: o.cornerRadius == null ? (shape === 'roundRect' ? 36 : 0) : Number(o.cornerRadius),
      shadow: defShadow(o.shadow)
    };
  };

  LZ.newImage = function (o) {
    o = o || {};
    return {
      id: o.id || LZ.uid('i'), type: 'image', name: o.name || 'Imagen',
      assetId: o.assetId || '', x: o.x == null ? 0 : Number(o.x), y: o.y == null ? 0 : Number(o.y),
      w: o.w == null ? 400 : Math.max(1, Number(o.w)), h: o.h == null ? 400 : Math.max(1, Number(o.h)),
      rotation: Number(o.rotation) || 0, opacity: o.opacity == null ? 1 : Number(o.opacity),
      visible: o.visible !== false, locked: !!o.locked,
      fit: o.fit || 'cover', cornerRadius: Number(o.cornerRadius) || 0,
      flipH: !!o.flipH, flipV: !!o.flipV,
      stroke: normColor(o.stroke, '#ffffff'), strokeWidth: Number(o.strokeWidth) || 0,
      filters: Object.assign({ brightness: 0, contrast: 0, saturation: 0, blur: 0, grayscale: 0, sepia: 0, hue: 0 }, o.filters || {}),
      shadow: defShadow(o.shadow)
    };
  };

  LZ.presetBackground = function () {
    return { type: 'solid', color: '#FFFFFF', color2: '#6366F1', angle: 135 };
  };

  function cleanBackground(bg) {
    var out = Object.assign(LZ.presetBackground(), (bg && typeof bg === 'object') ? bg : {});
    if (['solid', 'linear', 'radial', 'none'].indexOf(out.type) < 0) out.type = 'solid';
    out.color = normColor(out.color, '#FFFFFF');
    out.color2 = normColor(out.color2, '#6366F1');
    out.angle = Number.isFinite(Number(out.angle)) ? Number(out.angle) : 135;
    return out;
  }
  LZ.newPage = function (w, h, background) {
    return {
      id: LZ.uid('pg'), name: 'Página',
      width: LZ.clamp(Math.round(Number(w) || 1080), 16, 8000), height: LZ.clamp(Math.round(Number(h) || 1080), 16, 8000),
      background: cleanBackground(background), elements: []
    };
  };

  LZ.newProject = function (opts) {
    opts = opts || {};
    var now = Date.now();
    var page = LZ.newPage(opts.width || 1080, opts.height || 1080, opts.background);
    page.name = 'Página 1';
    return {
      id: LZ.uid('p'), name: opts.name || 'Diseño sin título',
      createdAt: now, updatedAt: now, activePage: 0,
      palette: LZ.DEFAULT_PALETTE.slice(), assets: {}, pages: [page]
    };
  };

  /* ---------- plantillas originales ---------- */
  function tx(o) { return LZ.newText(o); }
  function sh(o) { return LZ.newShape(o); }
  function pill(x, y, w, h, fill, text, color, fontSize) {
    return [
      sh({ shape: 'roundRect', x: x, y: y, w: w, h: h, fill: fill, cornerRadius: h / 2 }),
      tx({ text: text, x: x, y: y + (h - fontSize * 1.2) / 2, w: w, fontSize: fontSize, bold: true, color: color, align: 'center' })
    ];
  }

  LZ.TEMPLATES = [
    {
      id: 'oferta', name: 'Oferta flash', cat: 'Instagram', w: 1080, h: 1080,
      build: function () {
        return [{ name: 'Oferta', background: { type: 'solid', color: '#101828' }, elements: [
          sh({ shape: 'ellipse', x: 700, y: -150, w: 540, h: 540, fill: '#FF5C4D', opacity: 0.95 }),
          sh({ shape: 'ellipse', x: -130, y: 760, w: 400, h: 400, fill: '#FFC53D' }),
          tx({ text: 'OFERTA', x: 64, y: 185, w: 760, fontSize: 176, font: 'display', bold: true, color: '#FFC53D' }),
          tx({ text: 'FLASH', x: 64, y: 350, w: 760, fontSize: 176, font: 'display', bold: true, color: '#FFFFFF' })
        ].concat(pill(64, 600, 330, 84, '#FF5C4D', 'SOLO HOY', '#FFFFFF', 40), [
          tx({ text: 'Hasta 50% de descuento\nen toda la tienda', x: 64, y: 730, w: 640, fontSize: 44, color: '#E5E7EB', lineHeight: 1.3 }),
          sh({ shape: 'star', x: 820, y: 520, w: 150, h: 150, fill: '#FFFFFF', rotation: 15 })
        ]) }];
      }
    },
    {
      id: 'historia', name: 'Historia Glow', cat: 'Historia', w: 1080, h: 1920,
      build: function () {
        return [{ name: 'Historia', background: { type: 'linear', color: '#6D28D9', color2: '#EC4899', angle: 150 }, elements: [
          sh({ shape: 'ellipse', x: -200, y: -150, w: 700, h: 700, fill: '#FFFFFF', opacity: 0.1 }),
          sh({ shape: 'star', x: 760, y: 250, w: 180, h: 180, fill: '#FDE047' }),
          tx({ text: 'LIENZO STUDIO', x: 90, y: 130, w: 700, fontSize: 34, color: '#FFFFFF', letterSpacing: 10, opacity: 0.85 }),
          tx({ text: '✨ NUEVO', x: 150, y: 930, w: 500, fontSize: 44, bold: true, color: '#FFFFFF', letterSpacing: 4 }),
          sh({ shape: 'roundRect', x: 90, y: 1180, w: 900, h: 480, fill: '#0F172A', opacity: 0.4, cornerRadius: 48 }),
          tx({ text: 'Tu historia\nempieza aquí', x: 150, y: 1240, w: 780, fontSize: 104, font: 'display', bold: true, color: '#FFFFFF', lineHeight: 1.05 }),
          tx({ text: 'Desliza para descubrir más', x: 150, y: 1550, w: 780, fontSize: 38, color: '#FDE68A' })
        ] }];
      }
    },
    {
      id: 'producto', name: 'Producto nuevo', cat: 'Tienda', w: 1080, h: 1350,
      build: function () {
        return [{ name: 'Producto', background: { type: 'solid', color: '#FFF7ED' }, elements: [
          sh({ shape: 'roundRect', x: 60, y: 60, w: 960, h: 1230, fill: 'none', stroke: '#F97316', strokeWidth: 6, cornerRadius: 44 }),
          sh({ shape: 'ellipse', x: 290, y: 330, w: 500, h: 500, fill: '#FDBA74' }),
          sh({ shape: 'ellipse', x: 390, y: 430, w: 300, h: 300, fill: '#F97316' }),
          tx({ text: 'NUEVO', x: 60, y: 150, w: 960, fontSize: 120, font: 'display', bold: true, color: '#9A3412', align: 'center', letterSpacing: 10 }),
          tx({ text: 'Producto estrella', x: 140, y: 900, w: 800, fontSize: 72, font: 'serif', bold: true, color: '#7C2D12', align: 'center' }),
          tx({ text: 'Edita esta plantilla y presenta lo que vendes.', x: 190, y: 1010, w: 700, fontSize: 34, color: '#9A3412', align: 'center' })
        ].concat(pill(340, 1120, 400, 90, '#0F172A', 'ENVÍO GRATIS', '#FFFFFF', 36)) }];
      }
    },
    {
      id: 'frase', name: 'Frase del día', cat: 'Cita', w: 1080, h: 1080,
      build: function () {
        return [{ name: 'Frase', background: { type: 'solid', color: '#0B3B2E' }, elements: [
          sh({ shape: 'roundRect', x: 50, y: 50, w: 980, h: 980, fill: 'none', stroke: '#FBBF24', strokeWidth: 4, cornerRadius: 36 }),
          tx({ text: '“', x: 100, y: 100, w: 300, fontSize: 240, font: 'serif', bold: true, color: '#FBBF24', lineHeight: 1 }),
          tx({ text: 'Hazlo con calma,\npero hazlo.', x: 130, y: 380, w: 820, fontSize: 92, font: 'serif', italic: true, bold: true, color: '#FFF7ED', align: 'center', lineHeight: 1.22 }),
          sh({ shape: 'line', x: 420, y: 720, w: 240, h: 16, stroke: '#FBBF24', strokeWidth: 5 }),
          tx({ text: 'TU NOMBRE AQUÍ', x: 290, y: 790, w: 500, fontSize: 30, color: '#FDE68A', align: 'center', letterSpacing: 7 })
        ] }];
      }
    },
    {
      id: 'pitch', name: 'Presentación Pitch', cat: 'Presentación', w: 1920, h: 1080,
      build: function () {
        var p1 = { name: 'Portada', background: { type: 'solid', color: '#1E1B4B' }, elements: [
          sh({ shape: 'ellipse', x: 1360, y: 140, w: 420, h: 420, fill: '#FBBF24' }),
          sh({ shape: 'roundRect', x: 1300, y: 720, w: 520, h: 170, fill: '#312E81', cornerRadius: 32 }),
          tx({ text: 'PROYECTO 2026', x: 1330, y: 785, w: 460, fontSize: 40, bold: true, color: '#C7D2FE', align: 'center', letterSpacing: 4 }),
          tx({ text: 'IDEA', x: 140, y: 290, w: 1100, fontSize: 190, font: 'display', bold: true, color: '#FFF7ED' }),
          tx({ text: 'Nombre de tu proyecto', x: 146, y: 540, w: 1100, fontSize: 64, color: '#FBBF24' }),
          tx({ text: 'Una presentación que se entiende.', x: 146, y: 640, w: 1000, fontSize: 40, color: '#C7D2FE' })
        ] };
        var p2 = { name: 'El problema', background: { type: 'solid', color: '#FFF7ED' }, elements: [
          tx({ text: '01', x: 120, y: 100, w: 400, fontSize: 120, font: 'display', bold: true, color: '#FBBF24' }),
          tx({ text: 'El problema', x: 120, y: 280, w: 1200, fontSize: 88, font: 'display', bold: true, color: '#1E1B4B' })
        ].concat(
          [{ n: '1', t: 'Describe el problema principal', d: 'Una frase clara que cualquiera entienda.' },
           { n: '2', t: 'Explica por qué importa', d: 'Datos, ejemplos o una historia breve.' },
           { n: '3', t: 'Muestra el Coste de no actuar', d: 'Lo que se pierde cada día sin solución.' }].reduce(function (acc, it, i) {
            var y = 460 + i * 180;
            return acc.concat([
              sh({ shape: 'ellipse', x: 130, y: y, w: 80, h: 80, fill: '#1E1B4B' }),
              tx({ text: it.n, x: 130, y: y + 14, w: 80, fontSize: 44, font: 'display', bold: true, color: '#FBBF24', align: 'center' }),
              tx({ text: it.t, x: 250, y: y - 4, w: 1300, fontSize: 52, bold: true, color: '#1E1B4B' }),
              tx({ text: it.d, x: 250, y: y + 62, w: 1300, fontSize: 34, color: '#57534E' })
            ]);
          }, [])
        ) };
        var cards = ['Fácil', 'Rápido', 'Gratis'].reduce(function (acc, title, i) {
          var x = 120 + i * 580;
          return acc.concat([
            sh({ shape: 'roundRect', x: x, y: 330, w: 520, h: 520, fill: '#312E81', cornerRadius: 36 }),
            sh({ shape: 'ellipse', x: x + 40, y: 380, w: 100, h: 100, fill: '#FBBF24' }),
            tx({ text: '0' + (i + 1), x: x + 40, y: 402, w: 100, fontSize: 50, font: 'display', bold: true, color: '#1E1B4B', align: 'center' }),
            tx({ text: title, x: x + 40, y: 520, w: 440, fontSize: 72, font: 'display', bold: true, color: '#FFF7ED' }),
            tx({ text: 'Explica aquí tu ventaja en dos líneas breves.', x: x + 40, y: 630, w: 440, fontSize: 34, color: '#C7D2FE', lineHeight: 1.3 })
          ]);
        }, []);
        var p3 = { name: 'La solución', background: { type: 'solid', color: '#1E1B4B' }, elements: [
          tx({ text: 'La solución', x: 120, y: 110, w: 1200, fontSize: 88, font: 'display', bold: true, color: '#FFF7ED' })
        ].concat(cards) };
        return [p1, p2, p3];
      }
    },
    {
      id: 'thumbnail', name: 'Miniatura YouTube', cat: 'YouTube', w: 1280, h: 720,
      build: function () {
        return [{ name: 'Miniatura', background: { type: 'solid', color: '#111827' }, elements: [
          sh({ shape: 'ellipse', x: -150, y: 470, w: 440, h: 440, fill: '#EF4444' }),
          sh({ shape: 'roundRect', x: 830, y: 60, w: 390, h: 120, fill: '#FACC15', cornerRadius: 24 }),
          tx({ text: 'PARTE 1', x: 830, y: 98, w: 390, fontSize: 58, font: 'display', bold: true, color: '#111827', align: 'center' }),
          tx({ text: 'TÍTULO\nIMPACTANTE', x: 70, y: 190, w: 760, fontSize: 128, font: 'display', bold: true, color: '#FFFFFF', lineHeight: 1.0 }),
          tx({ text: 'Tu canal · 2026', x: 74, y: 600, w: 600, fontSize: 38, color: '#FACC15' }),
          sh({ shape: 'arrow', x: 950, y: 370, w: 240, h: 150, fill: '#FACC15', stroke: '#FACC15', strokeWidth: 28 })
        ] }];
      }
    },
    {
      id: 'poster', name: 'Póster de concierto', cat: 'Póster', w: 1080, h: 1528,
      build: function () {
        return [{ name: 'Póster', background: { type: 'solid', color: '#09090B' }, elements: [
          sh({ shape: 'ellipse', x: 560, y: 110, w: 420, h: 420, fill: 'none', stroke: '#A3E635', strokeWidth: 36 }),
          sh({ shape: 'star', x: 780, y: 180, w: 150, h: 150, fill: '#A3E635' }),
          tx({ text: 'NOCHE DE\nMÚSICA', x: 80, y: 640, w: 940, fontSize: 148, font: 'display', bold: true, color: '#FAFAFA', lineHeight: 0.98 }),
          tx({ text: 'SÁBADO 21 · 20:00 H', x: 84, y: 980, w: 920, fontSize: 42, font: 'mono', bold: true, color: '#A3E635', letterSpacing: 4 }),
          sh({ shape: 'line', x: 84, y: 1076, w: 900, h: 16, stroke: '#3F3F46', strokeWidth: 4 }),
          tx({ text: 'Banda Invitada\nDJ Sol\nTrío Nocturno', x: 84, y: 1120, w: 620, fontSize: 44, color: '#D4D4D8', lineHeight: 1.55 })
        ].concat(pill(760, 1230, 230, 76, '#A3E635', 'GRATIS', '#09090B', 42)) }];
      }
    },
    {
      id: 'tarjeta', name: 'Tarjeta de presentación', cat: 'Tarjeta', w: 1050, h: 600,
      build: function () {
        return [{ name: 'Tarjeta', background: { type: 'solid', color: '#0F172A' }, elements: [
          sh({ shape: 'rect', x: 620, y: 0, w: 430, h: 600, fill: '#FACC15' }),
          tx({ text: 'L', x: 730, y: 175, w: 210, fontSize: 190, font: 'display', bold: true, color: '#0F172A', align: 'center' }),
          tx({ text: 'Tu Nombre', x: 70, y: 160, w: 540, fontSize: 72, font: 'display', bold: true, color: '#FFFFFF' }),
          tx({ text: 'Diseñador(a) Gráfico(a)', x: 72, y: 262, w: 540, fontSize: 34, color: '#FACC15' }),
          sh({ shape: 'line', x: 72, y: 418, w: 400, h: 16, stroke: '#334155', strokeWidth: 3 }),
          tx({ text: 'hola@tucorreo.com\n+34 600 000 000\ntucorreo.com', x: 72, y: 358, w: 540, fontSize: 28, color: '#CBD5E1', lineHeight: 1.6 })
        ] }];
      }
    },
    {
      id: 'logo', name: 'Logo circular', cat: 'Logo', w: 800, h: 800,
      build: function () {
        return [{ name: 'Logo', background: { type: 'solid', color: '#FDF2F8' }, elements: [
          sh({ shape: 'ellipse', x: 200, y: 190, w: 400, h: 400, fill: '#DB2777' }),
          sh({ shape: 'ellipse', x: 290, y: 280, w: 220, h: 220, fill: '#FDF2F8' }),
          sh({ shape: 'star', x: 360, y: 350, w: 80, h: 80, fill: '#F59E0B' }),
          tx({ text: 'MARCA', x: 100, y: 620, w: 600, fontSize: 78, font: 'display', bold: true, color: '#831843', align: 'center', letterSpacing: 14 }),
          tx({ text: 'estudio creativo', x: 100, y: 720, w: 600, fontSize: 28, color: '#BE185D', align: 'center', letterSpacing: 5 })
        ] }];
      }
    },
    {
      id: 'invitacion', name: 'Invitación de cumpleaños', cat: 'Invitación', w: 1080, h: 1350,
      build: function () {
        return [{ name: 'Invitación', background: { type: 'solid', color: '#FCE7F3' }, elements: [
          sh({ shape: 'ellipse', x: -150, y: -150, w: 520, h: 520, fill: '#F9A8D4' }),
          sh({ shape: 'ellipse', x: 760, y: 880, w: 520, h: 520, fill: '#FDE68A' }),
          sh({ shape: 'ellipse', x: 720, y: 80, w: 280, h: 280, fill: '#A78BFA' }),
          sh({ shape: 'ellipse', x: 130, y: 1000, w: 140, h: 190, fill: '#F472B6' }),
          tx({ text: '¡Estás invitado!', x: 90, y: 430, w: 900, fontSize: 100, font: 'display', bold: true, color: '#831843', align: 'center' }),
          tx({ text: 'A la fiesta de cumpleaños de', x: 140, y: 580, w: 800, fontSize: 38, color: '#9D174D', align: 'center' }),
          tx({ text: 'SOFÍA', x: 140, y: 660, w: 800, fontSize: 150, font: 'display', bold: true, color: '#DB2777', align: 'center', letterSpacing: 8 }),
          sh({ shape: 'roundRect', x: 260, y: 890, w: 560, h: 150, fill: '#FFFFFF', cornerRadius: 36 }),
          tx({ text: 'SÁBADO 14 · 17:00\nC/ Ejemplo 12', x: 260, y: 915, w: 560, fontSize: 36, bold: true, color: '#831843', align: 'center', lineHeight: 1.3 })
        ] }];
      }
    },
    {
      id: 'menu', name: 'Menú de restaurante', cat: 'Menú', w: 1080, h: 1528,
      build: function () {
        var elems = [
          sh({ shape: 'roundRect', x: 50, y: 50, w: 980, h: 1428, fill: 'none', stroke: '#D6D3D1', strokeWidth: 3, cornerRadius: 18 }),
          tx({ text: 'MENÚ', x: 90, y: 120, w: 900, fontSize: 128, font: 'display', bold: true, color: '#F5F5F4', align: 'center', letterSpacing: 16 }),
          tx({ text: 'TEMPORADA', x: 90, y: 290, w: 900, fontSize: 34, font: 'serif', color: '#FBBF24', align: 'center', letterSpacing: 8 }),
          sh({ shape: 'line', x: 140, y: 390, w: 800, h: 16, stroke: '#44403C', strokeWidth: 2 })
        ];
        [{ n: 'Entrante de la casa', p: '8', d: 'Texto descriptivo del plato con ingredientes frescos.' },
         { n: 'Plato principal', p: '16', d: 'Explica la receta en una línea apetitosa.' },
         { n: 'Postre casero', p: '6', d: 'Otro buen sitio para describir tu especialidad.' }].forEach(function (it, i) {
          var y = 460 + i * 250;
          elems.push(tx({ text: it.n, x: 100, y: y, w: 700, fontSize: 58, font: 'serif', bold: true, color: '#FAFAFA' }));
          elems.push(tx({ text: it.p, x: 800, y: y, w: 180, fontSize: 58, font: 'serif', bold: true, color: '#FBBF24', align: 'right' }));
          elems.push(tx({ text: it.d, x: 100, y: y + 82, w: 860, fontSize: 32, color: '#A8A29E' }));
        });
        elems.push(tx({ text: 'Precios en euros · IVA incluido', x: 100, y: 1300, w: 880, fontSize: 26, color: '#78716C', align: 'center' }));
        return [{ name: 'Menú', background: { type: 'solid', color: '#1C1917' }, elements: elems }];
      }
    }
  ];

  LZ.templateById = function (id) {
    for (var i = 0; i < LZ.TEMPLATES.length; i++) if (LZ.TEMPLATES[i].id === id) return LZ.TEMPLATES[i];
    return null;
  };

  LZ.buildTemplate = function (id) {
    var tpl = LZ.templateById(id);
    if (!tpl) return null;
    var now = Date.now();
    var pages = tpl.build().map(function (pg, i) {
      return {
        id: LZ.uid('pg'), name: pg.name || ('Página ' + (i + 1)),
        width: tpl.w, height: tpl.h,
        background: Object.assign(LZ.presetBackground(), pg.background || {}),
        elements: pg.elements || []
      };
    });
    return {
      id: LZ.uid('p'), name: tpl.name, createdAt: now, updatedAt: now, activePage: 0,
      palette: LZ.DEFAULT_PALETTE.slice(), assets: {}, pages: pages, template: tpl.id
    };
  };

  /* ---------- normalización para importar / versiones ---------- */
  function cleanPalette(raw) {
    var out = [];
    if (Array.isArray(raw)) {
      raw.forEach(function (c) {
        var v = LZ.normalizeHex(c);
        if (v && out.indexOf(v) < 0) out.push(v);
      });
    }
    return out.length ? out : LZ.DEFAULT_PALETTE.slice();
  }
  /* Solo se aceptan imágenes incrustadas (data:image/...). Un proyecto importado
     no debe poder hacer que la app cargue URLs externas. */
  function cleanAssets(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object') return out;
    Object.keys(raw).forEach(function (k) {
      var v = raw[k];
      if (typeof v === 'string' && /^data:image\//i.test(v) && v.length <= 20000000) out[k] = v;
    });
    return out;
  }

  LZ.normalizeElement = function (e) {
    if (!e || typeof e !== 'object') throw new Error('Elemento no válido');
    if (e.type === 'text') return LZ.newText(e);
    if (e.type === 'shape') return LZ.newShape(e);
    if (e.type === 'image') return LZ.newImage(e);
    throw new Error('Tipo de elemento desconocido: ' + e.type);
  };

  LZ.normalizeProject = function (p) {
    if (!p || typeof p !== 'object' || !Array.isArray(p.pages) || !p.pages.length) throw new Error('Proyecto no válido');
    var now = Date.now();
    var out = {
      id: p.id || LZ.uid('p'), name: String(p.name || 'Diseño'),
      createdAt: p.createdAt || now, updatedAt: p.updatedAt || now,
      activePage: 0, palette: cleanPalette(p.palette),
      assets: cleanAssets(p.assets), pages: []
    };
    if (p.pages.length > MAX_PAGES) throw new Error('El proyecto supera el máximo de ' + MAX_PAGES + ' páginas');
    p.pages.slice(0, MAX_PAGES).forEach(function (pg, i) {
      if (!pg || typeof pg !== 'object') throw new Error('Página no válida');
      var rawEls = Array.isArray(pg.elements) ? pg.elements : [];
      if (rawEls.length > MAX_ELEMENTS_PAGE) throw new Error('Una página supera el máximo de ' + MAX_ELEMENTS_PAGE + ' elementos');
      var page = {
        id: pg.id || LZ.uid('pg'), name: String(pg.name || ('Página ' + (i + 1))).slice(0, 120),
        width: Math.max(16, Math.min(8000, Number(pg.width) || 1080)),
        height: Math.max(16, Math.min(8000, Number(pg.height) || 1080)),
        background: cleanBackground(pg.background),
        elements: rawEls.map(function (e) { return LZ.normalizeElement(e); })
      };
      out.pages.push(page);
    });
    out.activePage = LZ.clamp(Number(p.activePage) || 0, 0, out.pages.length - 1);
    if (typeof p.thumb === 'string' && /^data:image\/[a-z0-9.+-]+;base64,/i.test(p.thumb) && p.thumb.length <= 2000000) out.thumb = p.thumb;
    if (p.template) out.template = p.template;
    return out;
  };

  /* ---------- almacenamiento: IndexedDB con reserva en localStorage ---------- */
  var DB_NAME = 'lienzo-db', STORE = 'projects', dbPromise = null;
  var LS_INDEX = 'lienzo:index', LS_PREFIX = 'lienzo:proj:';

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve) {
      var done = false;
      function finish(db) { if (!done) { done = true; resolve(db); } }
      try {
        if (!window.indexedDB) return finish(null);
        var req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
        };
        req.onsuccess = function () { finish(req.result); };
        req.onerror = function () { finish(null); };
        req.onblocked = function () { finish(null); };
        setTimeout(function () { finish(null); }, 3000);
      } catch (e) { finish(null); }
    });
    return dbPromise;
  }

  function idbReq(mode, fn) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        if (!db) return resolve(null);
        try {
          var tx = db.transaction(STORE, mode);
          var req = fn(tx.objectStore(STORE));
          tx.oncomplete = function () { resolve(req ? req.result : true); };
          tx.onerror = function () { reject(tx.error || (req && req.error) || new Error('IDB error')); };
          tx.onabort = function () { reject(tx.error || new Error('IDB abort')); };
        } catch (e) { reject(e); }
      });
    });
  }

  function lsIndex() {
    try { var a = JSON.parse(localStorage.getItem(LS_INDEX) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function lsGet(id) {
    try { var s = localStorage.getItem(LS_PREFIX + id); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }
  function lsPut(rec) {
    localStorage.setItem(LS_PREFIX + rec.id, JSON.stringify(rec));
    var ids = lsIndex();
    if (ids.indexOf(rec.id) < 0) { ids.push(rec.id); localStorage.setItem(LS_INDEX, JSON.stringify(ids)); }
  }
  function lsRemove(id) {
    try { localStorage.removeItem(LS_PREFIX + id); } catch (e) {}
    var ids = lsIndex().filter(function (x) { return x !== id; });
    try { localStorage.setItem(LS_INDEX, JSON.stringify(ids)); } catch (e) {}
  }

  LZ.storage = {
    put: function (rec) {
      return idbReq('readwrite', function (store) { return store.put(rec); }).catch(function () { return null; }).then(function (r) {
        if (r === null) {
          try { lsPut(rec); } catch (e) { throw new Error('Almacenamiento lleno: exporta y elimina diseños antiguos'); }
        }
        return true;
      });
    },
    get: function (id) {
      return idbReq('readonly', function (store) { return store.get(id); }).catch(function () { return null; }).then(function (r) {
        return r || lsGet(id);
      });
    },
    list: function () {
      return idbReq('readonly', function (store) { return store.getAll(); }).catch(function () { return []; }).then(function (arr) {
        var out = Array.isArray(arr) ? arr.slice() : [];
        var seen = {};
        out.forEach(function (r) { seen[r.id] = true; });
        lsIndex().forEach(function (id) {
          if (seen[id]) return;
          var rec = lsGet(id);
          if (rec) { out.push(rec); seen[id] = true; }
        });
        return out;
      });
    },
    remove: function (id) {
      return idbReq('readwrite', function (store) { return store.delete(id); }).catch(function () { return null; }).then(function () {
        lsRemove(id);
        return true;
      });
    }
  };
})();

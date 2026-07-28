/* Кривая Брэдли · Best Practice
   Rendering, curve interaction, stage panel, modal test. Vanilla JS, no build step. */

(function () {
  'use strict';

  var LS_LANG = 'bp-bradley-lang';
  var SVGNS = 'http://www.w3.org/2000/svg';

  /* ---------------------------------------------------------------- geometry */

  var VB = { w: 1200, h: 540 };
  var PLOT = { x0: 96, x1: 1112, y0: 104, y1: 400 };
  var FRAME_TOP = 72;

  var STAGE_T = [0.06, 0.36, 0.66, 0.94];
  var ZONE_BOUNDS = [0, 0.21, 0.51, 0.80, 1];
  var ZONE_COLORS = ['#A63446', '#D98324', '#2AA9C4', '#1F6F5C'];

  /* value 1 = worst injury rate / best productivity */
  var INJ_PTS = [[0, 0.99], [0.06, 0.90], [0.36, 0.56], [0.66, 0.25], [0.94, 0.07], [1, 0.05]];
  var PROD_PTS = [[0, 0.13], [0.06, 0.18], [0.36, 0.40], [0.66, 0.66], [0.94, 0.93], [1, 0.96]];

  var GEAR_VB = 600;
  var GEAR_HALF = GEAR_VB / 2;

  /* ---------------------------------------------------------------- icons */

  var ICONS = {
    helmet: 'M4 16h16M6 16a6 6 0 0 1 12 0M10 10.6V5.6M14 10.6V5.6M9 5.6h6M3.6 16v1.8h16.8V16',
    people: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3.6 20v-1.6c0-2.4 2.4-3.8 5.4-3.8s5.4 1.4 5.4 3.8V20M16.2 5.4a3 3 0 0 1 0 6M17.4 14.9c1.8.5 3 1.7 3 3.5V20',
    target: 'M12 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 0 0-16.8M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6M12 11.4v1.2',
    gear: 'M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6M12 3.4v2.2M12 18.4v2.2M20.6 12h-2.2M5.6 12H3.4M18.1 5.9l-1.6 1.6M7.5 16.5l-1.6 1.6M18.1 18.1l-1.6-1.6M7.5 7.5L5.9 5.9',
    eye: 'M2.6 12S6 6.4 12 6.4 21.4 12 21.4 12 18 17.6 12 17.6 2.6 12 2.6 12zM12 9.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8',
    check: 'M4.6 12.6l4.6 4.6L19.4 7',
    chart: 'M4 20h16M6.4 20V12M11 20V6.6M15.6 20v-5.4M20 20v-9'
  };

  var MECH_ICONS = ['gear', 'eye', 'people', 'check'];
  var ROLE_ICONS = ['helmet', 'people', 'target'];

  function icon(name, size) {
    var s = size || 24;
    return '<svg class="ico" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" ' +
      'stroke="currentColor" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">' +
      '<path d="' + ICONS[name] + '"/></svg>';
  }

  /* ---------------------------------------------------------------- state */

  var state = {
    lang: 'ru',
    stage: 0,
    role: 0,
    prod: true,
    zones: true,
    touring: false,
    tourTimer: null,
    quizIdx: 0,
    answers: [],
    quizResult: null,
    lastFocus: null,
    scale: 1
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var noHover = window.matchMedia('(hover: none)').matches;

  var els = {};
  var injSamples = [];
  var prodSamples = [];

  function t() { return I18N[state.lang]; }
  function ui() { return I18N[state.lang].ui; }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function sound(name) {
    if (window.BPSound) BPSound.play(name);
  }

  /* ---------------------------------------------------------------- math */

  function xAt(tt) { return PLOT.x0 + (PLOT.x1 - PLOT.x0) * tt; }
  function yAt(v) { return PLOT.y0 + (1 - v) * (PLOT.y1 - PLOT.y0); }

  function toPoints(pairs) {
    return pairs.map(function (p) { return { x: xAt(p[0]), y: yAt(p[1]), v: p[1], t: p[0] }; });
  }

  /* Catmull-Rom through the points, emitted as cubic beziers */
  function smoothPath(pts) {
    var d = 'M ' + pts[0].x.toFixed(2) + ' ' + pts[0].y.toFixed(2);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[i + 2] || p2;
      var c1x = p1.x + (p2.x - p0.x) / 6;
      var c1y = p1.y + (p2.y - p0.y) / 6;
      var c2x = p2.x - (p3.x - p1.x) / 6;
      var c2y = p2.y - (p3.y - p1.y) / 6;
      d += ' C ' + c1x.toFixed(2) + ' ' + c1y.toFixed(2) + ', ' +
        c2x.toFixed(2) + ' ' + c2y.toFixed(2) + ', ' +
        p2.x.toFixed(2) + ' ' + p2.y.toFixed(2);
    }
    return d;
  }

  function samplePath(pathEl, count) {
    var out = [];
    var total = pathEl.getTotalLength();
    for (var i = 0; i <= count; i++) {
      var p = pathEl.getPointAtLength(total * (i / count));
      out.push({ x: p.x, y: p.y });
    }
    return out;
  }

  function sampleAtX(samples, x) {
    if (!samples.length) return null;
    var lo = 0, hi = samples.length - 1;
    if (x <= samples[0].x) return samples[0];
    if (x >= samples[hi].x) return samples[hi];
    while (hi - lo > 1) {
      var mid = (lo + hi) >> 1;
      if (samples[mid].x < x) lo = mid; else hi = mid;
    }
    var a = samples[lo], b = samples[hi];
    var k = (x - a.x) / (b.x - a.x || 1);
    return { x: x, y: a.y + (b.y - a.y) * k };
  }

  function valueFromY(y) {
    return Math.max(0, Math.min(1, 1 - (y - PLOT.y0) / (PLOT.y1 - PLOT.y0)));
  }

  function stageFromT(tt) {
    for (var i = 0; i < 4; i++) {
      if (tt < ZONE_BOUNDS[i + 1] || i === 3) return i;
    }
    return 3;
  }

  function fmtNumber(value, decimals) {
    var s = value.toFixed(decimals);
    return t().decimal === ',' ? s.replace('.', ',') : s;
  }

  /* ---------------------------------------------------------------- gear edge */

  function buildEdges() {
    var shape = window.BP_SHAPES && BP_SHAPES.GEAR_EDGE;
    if (!shape) return;
    document.querySelectorAll('[data-edge]').forEach(function (svg) {
      if (svg.dataset.built === '1') return;
      svg.setAttribute('viewBox', shape.viewBox);
      var path = document.createElementNS(SVGNS, 'path');
      path.setAttribute('d', shape.d);
      path.setAttribute('fill', 'currentColor');
      svg.appendChild(path);
      svg.dataset.built = '1';
    });
  }

  /* ---------------------------------------------------------------- static text */

  function renderStatic() {
    var u = ui();
    document.documentElement.lang = state.lang;
    document.title = t().docTitle;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.dataset.i18n;
      if (u[key] !== undefined) el.textContent = u[key];
    });

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === state.lang));
    });

    els.quizBullets.innerHTML = u.quizBullets.map(function (b) {
      return '<li>' + esc(b) + '</li>';
    }).join('');

    els.toggleProd.setAttribute('aria-pressed', String(state.prod));
    els.toggleZones.setAttribute('aria-pressed', String(state.zones));
    els.tourLabel.textContent = state.touring ? u.tourStop : u.tourPlay;

    if (noHover) els.scrubHint.textContent = u.scrubHintTouch;
  }

  /* ---------------------------------------------------------------- stat tiles */

  function statTile(item) {
    return '<div class="stat" data-num="' + item.num + '" data-dec="' + item.decimals + '">' +
      '<p class="stat-value"><span class="stat-prefix">' + esc(item.prefix) + '</span>' +
      '<span class="stat-num">' + fmtNumber(item.num, item.decimals) + '</span>' +
      '<span class="stat-suffix">' + esc(item.suffix) + '</span></p>' +
      '<p class="stat-label">' + esc(item.label) + '</p>' +
      '<p class="stat-note">' + esc(item.note || item.src || '') + '</p>' +
      '</div>';
  }

  function renderStats() {
    els.heroStats.innerHTML = ui().heroStats.map(statTile).join('');
    els.effectMetrics.innerHTML = ui().effectMetrics.map(statTile).join('');
    countUpAll();
  }

  function countUpAll() {
    document.querySelectorAll('.stat').forEach(function (tile) {
      if (tile.dataset.counted === '1') return;
      var rect = tile.getBoundingClientRect();
      if (rect.top > window.innerHeight || rect.bottom < 0) return;
      tile.dataset.counted = '1';
      countUp(tile);
    });
  }

  function countUp(tile) {
    var target = parseFloat(tile.dataset.num);
    var dec = parseInt(tile.dataset.dec, 10) || 0;
    var out = tile.querySelector('.stat-num');
    if (!out) return;
    if (reduceMotion) { out.textContent = fmtNumber(target, dec); return; }

    var start = performance.now();
    var dur = 1100;
    function frame(now) {
      var k = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - k, 4);
      out.textContent = fmtNumber(target * eased, dec);
      if (k < 1) requestAnimationFrame(frame);
      else out.textContent = fmtNumber(target, dec);
    }
    requestAnimationFrame(frame);
  }

  /* ---------------------------------------------------------------- curve */

  function buildCurve() {
    var injPts = toPoints(INJ_PTS);
    var prodPts = toPoints(PROD_PTS);

    els.curvePath.setAttribute('d', smoothPath(injPts));
    els.prodPath.setAttribute('d', smoothPath(prodPts));

    /* injury keeps a wash down to the baseline; productivity gets a thin wash
       up to the frame top so the two do not overlap into mud */
    els.curveArea.setAttribute('d', smoothPath(injPts) +
      ' L ' + PLOT.x1 + ' ' + PLOT.y1 + ' L ' + PLOT.x0 + ' ' + PLOT.y1 + ' Z');
    els.prodArea.setAttribute('d', smoothPath(prodPts) +
      ' L ' + PLOT.x1 + ' ' + FRAME_TOP + ' L ' + PLOT.x0 + ' ' + FRAME_TOP + ' Z');

    injSamples = samplePath(els.curvePath, 240);
    prodSamples = samplePath(els.prodPath, 240);

    buildZones();
    buildGrid();
    buildAxes();
    buildScrub();
    buildRuleTicks();
    drawCurveIntro();
  }

  function buildZones() {
    els.zones.innerHTML = '';
    for (var i = 0; i < 4; i++) {
      var xa = xAt(ZONE_BOUNDS[i]);
      var xb = xAt(ZONE_BOUNDS[i + 1]);
      var g = document.createElementNS(SVGNS, 'g');
      g.setAttribute('class', 'zone-g');
      g.dataset.zone = String(i);

      var rect = document.createElementNS(SVGNS, 'rect');
      rect.setAttribute('class', 'zone');
      rect.setAttribute('x', xa);
      rect.setAttribute('y', FRAME_TOP);
      rect.setAttribute('width', xb - xa);
      rect.setAttribute('height', PLOT.y1 - FRAME_TOP);
      rect.setAttribute('fill', ZONE_COLORS[i]);
      rect.setAttribute('fill-opacity', '0.05');
      g.appendChild(rect);

      var sep = document.createElementNS(SVGNS, 'line');
      sep.setAttribute('class', 'grid-line');
      sep.setAttribute('x1', xb); sep.setAttribute('x2', xb);
      sep.setAttribute('y1', FRAME_TOP); sep.setAttribute('y2', PLOT.y1);
      if (i < 3) g.appendChild(sep);

      var label = document.createElementNS(SVGNS, 'text');
      label.setAttribute('class', 'zone-label');
      label.setAttribute('x', (xa + xb) / 2);
      label.setAttribute('y', PLOT.y1 + 30);
      label.setAttribute('text-anchor', 'middle');
      g.appendChild(label);

      var dot = document.createElementNS(SVGNS, 'circle');
      dot.setAttribute('cx', (xa + xb) / 2);
      dot.setAttribute('cy', PLOT.y1 + 46);
      dot.setAttribute('r', '3.5');
      dot.setAttribute('fill', ZONE_COLORS[i]);
      dot.setAttribute('fill-opacity', '0.75');
      g.appendChild(dot);

      els.zones.appendChild(g);
    }
  }

  function buildGrid() {
    els.gridLines.innerHTML = '';
    for (var i = 1; i <= 4; i++) {
      var y = PLOT.y0 + (PLOT.y1 - PLOT.y0) * (i / 5);
      var line = document.createElementNS(SVGNS, 'line');
      line.setAttribute('class', 'grid-line');
      line.setAttribute('x1', PLOT.x0); line.setAttribute('x2', PLOT.x1);
      line.setAttribute('y1', y); line.setAttribute('y2', y);
      els.gridLines.appendChild(line);
    }
  }

  function buildAxes() {
    els.axes.innerHTML = '';
    var u = ui();

    function line(x1, y1, x2, y2, cls) {
      var l = document.createElementNS(SVGNS, 'line');
      l.setAttribute('class', cls);
      l.setAttribute('x1', x1); l.setAttribute('y1', y1);
      l.setAttribute('x2', x2); l.setAttribute('y2', y2);
      els.axes.appendChild(l);
    }
    function text(x, y, cls, anchor, content) {
      var tx = document.createElementNS(SVGNS, 'text');
      tx.setAttribute('class', cls);
      tx.setAttribute('x', x); tx.setAttribute('y', y);
      tx.setAttribute('text-anchor', anchor);
      tx.textContent = content;
      els.axes.appendChild(tx);
      return tx;
    }

    line(PLOT.x0, FRAME_TOP, PLOT.x0, PLOT.y1, 'axis-line');
    line(PLOT.x0, PLOT.y1, PLOT.x1, PLOT.y1, 'axis-line');

    for (var i = 0; i < 5; i++) {
      var x = xAt(ZONE_BOUNDS[i]);
      line(x, PLOT.y1, x, PLOT.y1 + 8, 'axis-tick');
    }

    text(PLOT.x0 - 6, 34, 'axis-label', 'start', u.axisY);
    text(PLOT.x0 - 6, 54, 'axis-hint', 'start', 'TRIR / LTIFR');
    text(PLOT.x1, 34, 'axis-label axis-label-gold', 'end', u.axisY2);
    text(PLOT.x1, PLOT.y1 + 74, 'axis-label', 'end', u.axisX);
  }

  function buildScrub() {
    els.scrubLayer.innerHTML = '';

    var line = document.createElementNS(SVGNS, 'line');
    line.setAttribute('class', 'scrub-line');
    line.setAttribute('y1', FRAME_TOP);
    line.setAttribute('y2', PLOT.y1);
    els.scrubLayer.appendChild(line);
    els.scrubLine = line;

    var dotProd = document.createElementNS(SVGNS, 'circle');
    dotProd.setAttribute('class', 'scrub-dot-prod');
    dotProd.setAttribute('r', '6');
    els.scrubLayer.appendChild(dotProd);
    els.scrubDotProd = dotProd;

    var dot = document.createElementNS(SVGNS, 'circle');
    dot.setAttribute('class', 'scrub-dot');
    dot.setAttribute('r', '6.5');
    els.scrubLayer.appendChild(dot);
    els.scrubDot = dot;
  }

  function drawCurveIntro() {
    if (reduceMotion) return;
    [els.curvePath, els.prodPath].forEach(function (p, i) {
      var len = p.getTotalLength();
      p.style.transition = 'none';
      p.style.strokeDasharray = i === 1 ? String(len) : String(len);
      p.style.strokeDashoffset = String(len);
    });
    requestAnimationFrame(function () {
      els.curvePath.style.transition = 'stroke-dashoffset 1.5s cubic-bezier(0.16, 1, 0.3, 1)';
      els.curvePath.style.strokeDashoffset = '0';
      els.prodPath.style.transition = 'stroke-dashoffset 1.7s cubic-bezier(0.16, 1, 0.3, 1) 0.25s';
      els.prodPath.style.strokeDashoffset = '0';
      window.setTimeout(function () {
        els.prodPath.style.strokeDasharray = '9 7';
      }, 2100);
    });
  }

  function renderNodes() {
    var stages = t().stages;
    els.curveNodes.innerHTML = '';

    STAGE_T.forEach(function (tt, i) {
      var x = xAt(tt);
      var y = yAt(INJ_PTS[i + 1][1]);
      var active = i === state.stage;

      var g = document.createElementNS(SVGNS, 'g');
      g.setAttribute('class', 'curve-node' + (active ? ' is-active' : ''));
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', stages[i].name + '. ' + stages[i].tagline);
      g.dataset.stage = String(i);

      var ping = document.createElementNS(SVGNS, 'circle');
      ping.setAttribute('class', 'node-ping');
      ping.setAttribute('cx', x); ping.setAttribute('cy', y);
      ping.setAttribute('r', '24');
      g.appendChild(ping);

      /* gear silhouette straight from the brand element library.
         The rotation lives on a wrapper <g>: a CSS transform on the path itself
         would override its translate/scale attribute. */
      if (window.BP_SHAPES && BP_SHAPES.GEAR_RING) {
        var size = active ? 48 : 38;
        var scale = size / GEAR_VB;
        var holder = document.createElementNS(SVGNS, 'g');
        holder.setAttribute('transform', 'translate(' + x + ' ' + y + ')');

        var spinner = document.createElementNS(SVGNS, 'g');
        spinner.setAttribute('class', 'node-gear-spin' + (active ? ' is-spinning' : ''));

        var gear = document.createElementNS(SVGNS, 'path');
        gear.setAttribute('d', BP_SHAPES.GEAR_RING.d);
        gear.setAttribute('fill', active ? '#D4AF37' : '#1E3A5F');
        gear.setAttribute('class', 'node-gear-shape');
        gear.setAttribute('transform', 'scale(' + scale + ') translate(' + (-GEAR_HALF) + ' ' + (-GEAR_HALF) + ')');

        spinner.appendChild(gear);
        holder.appendChild(spinner);
        g.appendChild(holder);
      }

      var inner = document.createElementNS(SVGNS, 'circle');
      inner.setAttribute('class', 'node-inner');
      inner.setAttribute('cx', x); inner.setAttribute('cy', y);
      inner.setAttribute('r', active ? '14' : '11');
      inner.setAttribute('fill', active ? '#0B1D3A' : '#FFFFFF');
      g.appendChild(inner);

      var num = document.createElementNS(SVGNS, 'text');
      num.setAttribute('class', 'node-num');
      num.setAttribute('x', x); num.setAttribute('y', y);
      num.setAttribute('text-anchor', 'middle');
      num.setAttribute('dominant-baseline', 'central');
      num.setAttribute('fill', active ? '#D4AF37' : '#1E3A5F');
      num.setAttribute('font-size', active ? '15' : '13');
      num.textContent = String(i + 1);
      g.appendChild(num);

      /* captions above the node; the outer two are pulled inward so they
         never run past the frame */
      var anchor = i === 0 ? 'start' : (i === 3 ? 'end' : 'middle');
      var lx = x + (i === 0 ? -12 : (i === 3 ? 16 : 0));

      var label = document.createElementNS(SVGNS, 'text');
      label.setAttribute('class', 'node-label');
      label.setAttribute('x', lx);
      label.setAttribute('y', y - 42);
      label.setAttribute('text-anchor', anchor);
      label.textContent = stages[i].short;
      g.appendChild(label);

      var sub = document.createElementNS(SVGNS, 'text');
      sub.setAttribute('class', 'node-sub');
      sub.setAttribute('x', lx);
      sub.setAttribute('y', y - 25);
      sub.setAttribute('text-anchor', anchor);
      sub.textContent = stages[i].tagline;
      g.appendChild(sub);

      var hit = document.createElementNS(SVGNS, 'circle');
      hit.setAttribute('class', 'node-hit');
      hit.setAttribute('cx', x); hit.setAttribute('cy', y);
      hit.setAttribute('r', '34');
      g.appendChild(hit);

      g.addEventListener('click', function () { selectStage(i, true); });
      g.addEventListener('mouseenter', function () { sound('hover'); });
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectStage(i, true);
        } else if (ev.key === 'ArrowRight' && state.stage < 3) {
          ev.preventDefault(); selectStage(state.stage + 1, true); focusNode(state.stage);
        } else if (ev.key === 'ArrowLeft' && state.stage > 0) {
          ev.preventDefault(); selectStage(state.stage - 1, true); focusNode(state.stage);
        }
      });

      els.curveNodes.appendChild(g);
    });

    updateZoneStates();
  }

  function focusNode(i) {
    var node = els.curveNodes.querySelector('[data-stage="' + i + '"]');
    if (node) node.focus();
  }

  function updateZoneStates() {
    var stages = t().stages;
    els.zones.querySelectorAll('.zone-g').forEach(function (g, i) {
      var active = i === state.stage;
      g.classList.toggle('is-active', active);
      g.querySelector('.zone').setAttribute('fill-opacity', state.zones ? (active ? 0.13 : 0.05) : 0);
      var label = g.querySelector('.zone-label');
      label.textContent = stages[i].zone;
      label.setAttribute('fill-opacity', state.zones ? 1 : 0.35);
      g.querySelector('circle').setAttribute('fill-opacity', state.zones ? 0.75 : 0.2);
    });
  }

  /* ---------------------------------------------------------------- scrub */

  function updateScale() {
    var rect = els.curveSvg.getBoundingClientRect();
    state.scale = rect.width / VB.w;
  }

  function showScrub(clientX) {
    updateScale();
    var rect = els.curveSvg.getBoundingClientRect();
    var x = (clientX - rect.left) / state.scale;
    x = Math.max(PLOT.x0, Math.min(PLOT.x1, x));

    var inj = sampleAtX(injSamples, x);
    var prod = sampleAtX(prodSamples, x);
    if (!inj) return;

    els.scrubLine.setAttribute('x1', x);
    els.scrubLine.setAttribute('x2', x);
    els.scrubDot.setAttribute('cx', inj.x);
    els.scrubDot.setAttribute('cy', inj.y);
    els.scrubDotProd.setAttribute('cx', prod.x);
    els.scrubDotProd.setAttribute('cy', prod.y);
    els.scrubDotProd.style.opacity = state.prod ? '1' : '0';
    els.scrubLayer.classList.add('is-on');
    els.scrubHint.classList.add('is-off');

    var tt = (x - PLOT.x0) / (PLOT.x1 - PLOT.x0);
    var si = stageFromT(tt);
    var u = ui();
    var injVal = Math.round(valueFromY(inj.y) * 100);
    var prodVal = Math.round(valueFromY(prod.y) * 100);

    els.readout.innerHTML =
      '<p class="readout-stage">' + esc(t().stages[si].name) + '</p>' +
      '<div class="readout-row readout-row-navy"><span>' + esc(u.readoutInjury) + '</span><b>' + injVal + '</b></div>' +
      '<div class="readout-bar"><i style="width:' + injVal + '%"></i></div>' +
      (state.prod
        ? '<div class="readout-row"><span>' + esc(u.readoutProd) + '</span><b>' + prodVal + '</b></div>' +
          '<div class="readout-bar readout-bar-gold"><i style="width:' + prodVal + '%"></i></div>'
        : '');
    els.readout.hidden = false;
    els.readout.style.left = (x * state.scale) + 'px';
    els.readout.style.top = (Math.min(inj.y, prod.y) * state.scale) + 'px';
  }

  function hideScrub() {
    els.scrubLayer.classList.remove('is-on');
    els.readout.hidden = true;
    els.scrubHint.classList.remove('is-off');
  }

  /* ---------------------------------------------------------------- tabs, side card */

  function renderTabs() {
    var stages = t().stages;
    els.stageTabs.innerHTML = '';
    stages.forEach(function (s, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stage-tab' + (i === state.stage ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(i === state.stage));
      btn.innerHTML = '<span class="stage-tab-num">' + (i + 1) + '</span><span>' + esc(s.short) + '</span>';
      btn.addEventListener('click', function () { selectStage(i, true); });
      btn.addEventListener('mouseenter', function () { sound('hover'); });
      els.stageTabs.appendChild(btn);
    });
  }

  function renderSide() {
    var s = t().stages[state.stage];
    var u = ui();
    els.curveSide.innerHTML =
      '<div>' +
        '<span class="side-zone"><span class="side-zone-dot" style="background:' + ZONE_COLORS[state.stage] + '"></span>' +
        esc(s.zone) + '</span>' +
        '<p class="side-num">' + esc(u.stageOf) + ' ' + (state.stage + 1) + ' / 4</p>' +
        '<h3 class="side-name">' + esc(s.name) + '</h3>' +
        '<p class="side-tagline">' + esc(s.tagline) + '</p>' +
        '<p class="side-desc">' + esc(s.desc) + '</p>' +
      '</div>' +
      '<button type="button" class="side-link" id="sideJump">' + esc(u.sideOpen) + '</button>' +
      '<div class="side-trir">' +
        '<span class="side-trir-value">' + esc(s.trir) + '</span>' +
        '<span class="side-trir-note">' + esc(u.trirNote) + '</span>' +
      '</div>';

    var jump = document.getElementById('sideJump');
    if (jump) {
      jump.addEventListener('click', function () {
        sound('tick');
        document.getElementById('stages').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      });
    }
  }

  function updateRule() {
    var pct = ZONE_BOUNDS[state.stage] + (ZONE_BOUNDS[state.stage + 1] - ZONE_BOUNDS[state.stage]) / 2;
    els.ruleThumb.style.left = (pct * 100) + '%';
  }

  function buildRuleTicks() {
    var html = '';
    for (var i = 0; i <= 40; i++) {
      var major = i % 10 === 0;
      var mid = i % 5 === 0;
      var h = major ? 22 : (mid ? 13 : 8);
      var op = major ? 1 : (mid ? 0.6 : 0.35);
      html += '<span class="rule-tick" style="left:' + (i / 40 * 100) + '%;height:' + h + 'px;width:' +
        (major ? 1.8 : 1) + 'px;opacity:' + op + '"></span>';
    }
    els.ruleTicks.innerHTML = html;
  }

  /* ---------------------------------------------------------------- stage panel */

  function markerList(items, next) {
    return '<ul class="marker-list' + (next ? ' marker-list-next' : '') + '">' +
      items.map(function (li) { return '<li>' + esc(li) + '</li>'; }).join('') + '</ul>';
  }

  function renderStagePanel() {
    var u = ui();
    var s = t().stages[state.stage];
    var stages = t().stages;
    var isLast = state.stage === stages.length - 1;

    var phrases = s.phrases.map(function (p) {
      return '<li class="phrase"><span class="phrase-mark" aria-hidden="true">“</span>' + esc(p) + '</li>';
    }).join('');

    var roleTabs = u.roleLabels.map(function (label, i) {
      return '<button type="button" class="role-tab" role="tab" data-role="' + i + '" ' +
        'aria-selected="' + (i === state.role) + '">' + icon(ROLE_ICONS[i], 18) +
        '<span>' + esc(label) + '</span>' +
        '<span class="role-tab-short">' + esc(label.split(' ')[0]) + '</span></button>';
    }).join('');

    var transition = s.transition.map(function (item, i) {
      return '<div class="transition-item"><span class="circle-num">' + (i + 1) + '</span><p>' + esc(item) + '</p></div>';
    }).join('');

    var prev = state.stage > 0 ? stages[state.stage - 1] : null;
    var next = state.stage < 3 ? stages[state.stage + 1] : null;

    els.stagePanel.innerHTML =
      '<div class="stage-head">' +
        '<div>' +
          '<div class="stage-badge">' +
            '<span class="gear-numeral"><img src="assets/elements/gear-ring_solid_gold.svg" alt="" aria-hidden="true">' +
            '<span>' + (state.stage + 1) + '</span></span>' +
            '<span class="stage-badge-text">' + esc(u.stageOf) + ' ' + (state.stage + 1) + ' / 4' +
              '<span class="stage-badge-zone">' + esc(s.zone) + '</span>' +
            '</span>' +
          '</div>' +
          '<h2 class="stage-title">' + esc(s.name) + '</h2>' +
          '<p class="stage-tagline">' + esc(s.tagline) + '</p>' +
        '</div>' +
        '<p class="stage-desc">' + esc(s.desc) + '</p>' +
      '</div>' +

      '<div class="stage-body">' +
        '<p class="kicker">' + esc(u.phrasesHeading) + '</p>' +
        '<ul class="phrases">' + phrases + '</ul>' +

        '<div class="roles-head">' +
          '<h3 class="sub-title">' + esc(u.rolesHeading) + '</h3>' +
          '<div class="role-tabs" role="tablist" aria-label="' + esc(u.rolesHeading) + '">' + roleTabs + '</div>' +
        '</div>' +
        '<div class="role-panel" id="rolePanel"></div>' +

        '<div class="transition-block">' +
          '<div class="transition-head">' +
            '<p class="transition-sub">' + esc(t().transitionSubs[state.stage]) + '</p>' +
            '<h3 class="sub-title sub-title-light">' +
              esc(isLast ? u.transitionHeadingHold : u.transitionHeadingNext) + '</h3>' +
          '</div>' +
          '<div class="transition-list">' + transition + '</div>' +
        '</div>' +

        '<div class="stage-nav">' +
          '<button type="button" class="stage-nav-btn stage-nav-btn-prev"' + (prev ? '' : ' disabled') + '>' +
            '<span class="stage-nav-dir">← ' + esc(u.prevStage) + '</span>' +
            '<span class="stage-nav-name">' + esc(prev ? prev.name : '—') + '</span>' +
          '</button>' +
          '<button type="button" class="stage-nav-btn stage-nav-btn-next"' + (next ? '' : ' disabled') + '>' +
            '<span class="stage-nav-dir">' + esc(u.nextStage) + ' →</span>' +
            '<span class="stage-nav-name">' + esc(next ? next.name : '—') + '</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    renderRolePanel();

    els.stagePanel.querySelectorAll('.role-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        state.role = parseInt(tab.dataset.role, 10);
        els.stagePanel.querySelectorAll('.role-tab').forEach(function (other) {
          other.setAttribute('aria-selected', String(other === tab));
        });
        sound('tick');
        renderRolePanel();
      });
      tab.addEventListener('mouseenter', function () { sound('hover'); });
    });

    var prevBtn = els.stagePanel.querySelector('.stage-nav-btn-prev');
    var nextBtn = els.stagePanel.querySelector('.stage-nav-btn-next');
    if (prev) prevBtn.addEventListener('click', function () { selectStage(state.stage - 1, true); });
    if (next) nextBtn.addEventListener('click', function () { selectStage(state.stage + 1, true); });
  }

  function renderRolePanel() {
    var u = ui();
    var role = t().stages[state.stage].roles[state.role];
    var panel = document.getElementById('rolePanel');
    if (!panel) return;
    panel.innerHTML =
      '<div class="role-block">' +
        '<p class="role-block-label">' + esc(u.nowLabel) + '</p>' +
        markerList(role.now, false) +
      '</div>' +
      '<div class="role-block role-block-next">' +
        '<p class="role-block-label">' + esc(u.nextLabel) + '</p>' +
        markerList(role.next, true) +
      '</div>';
  }

  /* ---------------------------------------------------------------- effect + cases */

  function renderMech() {
    els.mechGrid.innerHTML = ui().effectMech.map(function (item, i) {
      return '<article class="mech-card reveal">' +
        '<div class="mech-ico">' + icon(MECH_ICONS[i], 34) + '</div>' +
        '<h4 class="mech-title">' + esc(item.t) + '</h4>' +
        '<p class="mech-text">' + esc(item.d) + '</p>' +
        '</article>';
    }).join('');
  }

  function renderCases() {
    var u = ui();
    els.casesGrid.innerHTML = u.cases.map(function (c) {
      return '<article class="case-card reveal">' +
        '<div class="case-top">' +
          '<h3 class="case-org">' + esc(c.org) + '</h3>' +
          '<span class="case-period">' + esc(c.period) + '</span>' +
        '</div>' +
        '<p class="case-title">' + esc(c.title) + '</p>' +
        '<p class="case-facts-label">' + esc(u.casesFactsLabel) + '</p>' +
        '<ul class="case-facts">' + c.facts.map(function (f) {
          return '<li>' + esc(f) + '</li>';
        }).join('') + '</ul>' +
        '<p class="case-take-label">' + esc(u.casesTakeLabel) + '</p>' +
        '<p class="case-take">' + esc(c.take) + '</p>' +
        '<a class="case-link" href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer">' +
          esc(u.casesLink) + ' <span>' + esc(c.host) + '</span></a>' +
        '</article>';
    }).join('');
    observeReveals();
  }

  /* ---------------------------------------------------------------- stage select */

  function selectStage(i, withSound) {
    if (i === state.stage) return;
    state.stage = i;
    state.role = 0;
    if (withSound) sound('stage');
    renderTabs();
    renderNodes();
    renderSide();
    renderStagePanel();
    updateRule();
  }

  /* ---------------------------------------------------------------- tour */

  function toggleTour() {
    if (state.touring) { stopTour(); return; }
    state.touring = true;
    els.tourBtn.setAttribute('aria-pressed', 'true');
    els.tourLabel.textContent = ui().tourStop;
    sound('open');

    var step = 0;
    if (state.stage !== 0) selectStage(0, false);
    state.tourTimer = window.setInterval(function () {
      step++;
      if (step > 3) { stopTour(); sound('success'); return; }
      selectStage(step, true);
    }, 2200);
  }

  function stopTour() {
    state.touring = false;
    if (state.tourTimer) window.clearInterval(state.tourTimer);
    state.tourTimer = null;
    els.tourBtn.setAttribute('aria-pressed', 'false');
    els.tourLabel.textContent = ui().tourPlay;
  }

  /* ---------------------------------------------------------------- quiz modal */

  function openQuiz() {
    state.lastFocus = document.activeElement;
    state.quizIdx = 0;
    if (state.quizResult === null) state.answers = [];
    els.quizModal.hidden = false;
    document.body.classList.add('no-scroll');
    if (window.BPSound) BPSound.warmUp();
    sound('open');
    requestAnimationFrame(function () { els.quizModal.classList.add('is-open'); });
    renderQuizScreen('forward');
    window.setTimeout(function () {
      var first = els.modalBody.querySelector('.q-option') || els.modalClose;
      if (first) first.focus();
    }, 120);
    document.addEventListener('keydown', onQuizKey);
  }

  function closeQuiz() {
    els.quizModal.classList.remove('is-open');
    document.removeEventListener('keydown', onQuizKey);
    sound('close');
    window.setTimeout(function () {
      els.quizModal.hidden = true;
      document.body.classList.remove('no-scroll');
      if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
    }, reduceMotion ? 0 : 320);
  }

  function onQuizKey(ev) {
    if (ev.key === 'Escape') { ev.preventDefault(); closeQuiz(); return; }

    if (ev.key === 'Tab') {
      var focusable = els.quizDialog.querySelectorAll(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
      if (!focusable.length) return;
      var first = focusable[0], last = focusable[focusable.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
      return;
    }

    if (state.quizResult !== null) return;

    if (/^[1-4]$/.test(ev.key)) {
      ev.preventDefault();
      answerQuiz(parseInt(ev.key, 10));
      return;
    }
    if (ev.key === 'ArrowLeft' && state.quizIdx > 0) {
      ev.preventDefault(); goBackQuiz();
    }
    if (ev.key === 'ArrowRight' && state.answers[state.quizIdx]) {
      ev.preventDefault(); goForwardQuiz();
    }
  }

  function renderProgress() {
    var total = t().quiz.questions.length;
    var done = state.quizResult !== null ? total : state.quizIdx;
    var html = '';
    for (var i = 0; i < total; i++) {
      html += '<span class="modal-progress-tick' + (i < done ? ' is-done' : '') +
        '" style="left:' + (i / (total - 1) * 100) + '%"></span>';
    }
    html += '<span class="modal-progress-fill" style="width:' + (done / total * 100) + '%"></span>';
    els.modalProgress.innerHTML = html;
  }

  function renderQuizScreen(direction) {
    var u = ui();
    var quiz = t().quiz;

    if (state.quizResult !== null) { renderQuizResult(); return; }

    var total = quiz.questions.length;
    var q = quiz.questions[state.quizIdx];

    els.modalStep.textContent = u.quizStepOf
      .replace('{n}', state.quizIdx + 1).replace('{total}', total);
    els.modalTitle.textContent = q.q;
    renderProgress();

    var chosen = state.answers[state.quizIdx];
    els.modalBody.innerHTML =
      '<div class="q-screen' + (direction === 'back' ? ' is-back' : '') + '">' +
        '<div class="q-options">' +
          q.options.map(function (opt, i) {
            return '<button type="button" class="q-option' + (chosen === i + 1 ? ' is-chosen' : '') +
              '" data-value="' + (i + 1) + '">' +
              '<span class="q-key" aria-hidden="true">' + (i + 1) + '</span>' +
              '<span>' + esc(opt) + '</span></button>';
          }).join('') +
        '</div>' +
        '<p class="q-hint">' + esc(u.quizHint) + '</p>' +
      '</div>';

    els.modalBody.querySelectorAll('.q-option').forEach(function (btn) {
      btn.addEventListener('click', function () { answerQuiz(parseInt(btn.dataset.value, 10)); });
      btn.addEventListener('mouseenter', function () { sound('hover'); });
    });

    var back = state.quizIdx > 0
      ? '<button type="button" class="btn btn-quiet" id="quizBack">← ' + esc(u.quizBack) + '</button>'
      : '';
    var forward = '<button type="button" class="btn btn-gold btn-spacer" id="quizNext"' +
      (chosen ? '' : ' disabled') + '>' +
      esc(state.quizIdx === total - 1 ? u.quizResultTitle : u.quizNextQ) + ' →</button>';
    els.modalFoot.innerHTML = back + forward;

    var backBtn = document.getElementById('quizBack');
    var nextBtn = document.getElementById('quizNext');
    if (backBtn) backBtn.addEventListener('click', goBackQuiz);
    if (nextBtn) nextBtn.addEventListener('click', goForwardQuiz);
  }

  function answerQuiz(value) {
    var from = state.quizIdx;
    state.answers[from] = value;
    sound('select');

    els.modalBody.querySelectorAll('.q-option').forEach(function (btn) {
      btn.classList.toggle('is-chosen', parseInt(btn.dataset.value, 10) === value);
    });

    var nextBtn = document.getElementById('quizNext');
    if (nextBtn) nextBtn.disabled = false;

    /* auto-advance, unless the reader already moved on by hand */
    window.setTimeout(function () {
      if (state.quizIdx === from && state.quizResult === null) goForwardQuiz();
    }, reduceMotion ? 0 : 360);
  }

  function goForwardQuiz() {
    var total = t().quiz.questions.length;
    if (!state.answers[state.quizIdx]) { sound('warn'); return; }
    if (state.quizIdx < total - 1) {
      state.quizIdx++;
      renderQuizScreen('forward');
      focusFirstOption();
    } else {
      computeQuizResult();
      renderQuizResult();
    }
  }

  function goBackQuiz() {
    if (state.quizIdx === 0) return;
    state.quizIdx--;
    sound('tick');
    renderQuizScreen('back');
    focusFirstOption();
  }

  function focusFirstOption() {
    var first = els.modalBody.querySelector('.q-option');
    if (first && document.activeElement !== els.modalClose) first.focus();
  }

  function computeQuizResult() {
    var total = t().quiz.questions.length;
    var sum = 0;
    for (var i = 0; i < total; i++) sum += state.answers[i] || 1;
    var avg = sum / total;
    state.quizResult = Math.min(3, Math.max(0, Math.round(avg) - 1));
  }

  function renderQuizResult() {
    var u = ui();
    var quiz = t().quiz;
    var idx = state.quizResult;
    var s = t().stages[idx];

    els.modalStep.textContent = u.quizResultTitle;
    els.modalTitle.textContent = u.quizHeading;
    renderProgress();

    var steps = '';
    var labels = '';
    for (var i = 0; i < 4; i++) {
      steps += '<span class="q-result-step' + (i <= idx ? ' is-on' : '') +
        '" style="animation-delay:' + (i * 0.09) + 's"></span>';
      labels += '<span class="' + (i === idx ? 'is-on' : '') + '">' + esc(t().stages[i].short) + '</span>';
    }

    els.modalBody.innerHTML =
      '<div class="q-result">' +
        '<p class="q-result-label">' + esc(u.quizResultLabel) + '</p>' +
        '<div class="q-result-badge">' +
          '<span class="gear-numeral"><img src="assets/elements/gear-ring_solid_gold.svg" alt="" aria-hidden="true">' +
          '<span>' + (idx + 1) + '</span></span>' +
          '<span class="q-result-stage">' + esc(s.name) + '</span>' +
        '</div>' +
        '<p class="q-result-zone"><span class="side-zone-dot" style="background:' + ZONE_COLORS[idx] + '"></span>' +
          esc(s.zone) + ' · ' + esc(s.tagline) + '</p>' +
        '<div class="q-result-scale">' + steps + '</div>' +
        '<div class="q-result-steps-labels">' + labels + '</div>' +
        '<p class="q-result-text" style="margin-top:26px">' + esc(quiz.results[idx]) + '</p>' +
        '<p class="q-result-fine">' + esc(u.quizDisclaimer) + '</p>' +
      '</div>';

    els.modalFoot.innerHTML =
      '<button type="button" class="btn btn-quiet" id="quizRestart">' + esc(u.quizRestart) + '</button>' +
      '<button type="button" class="btn btn-gold btn-spacer" id="quizToCurve">' + esc(u.quizShowOnCurve) + '</button>';

    document.getElementById('quizRestart').addEventListener('click', function () {
      state.answers = [];
      state.quizIdx = 0;
      state.quizResult = null;
      sound('tick');
      renderQuizScreen('back');
      focusFirstOption();
    });
    document.getElementById('quizToCurve').addEventListener('click', function () {
      var target = state.quizResult;
      closeQuiz();
      window.setTimeout(function () {
        selectStage(target, true);
        document.getElementById('curve').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }, reduceMotion ? 0 : 340);
    });

    sound('success');
  }

  /* ---------------------------------------------------------------- header, reveals */

  function initHeader() {
    var nav = els.nav;
    var burger = els.burger;

    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
      sound(open ? 'close' : 'open');
    });

    nav.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        burger.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
        sound('tick');
      });
      link.addEventListener('mouseenter', function () { sound('hover'); });
    });

    var sections = ['curve', 'stages', 'effect', 'cases'].map(function (id) {
      return document.getElementById(id);
    }).filter(Boolean);

    if ('IntersectionObserver' in window) {
      var navObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          nav.querySelectorAll('.nav-link').forEach(function (link) {
            link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
          });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach(function (sec) { navObserver.observe(sec); });
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    els.hdr.classList.toggle('is-stuck', y > 40);

    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    els.scrollProgress.style.width = max > 0 ? ((y / max) * 100) + '%' : '0%';

    countUpAll();
  }

  function observeReveals() {
    var items = document.querySelectorAll('.reveal:not(.is-in)');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.slice.call(el.parentNode.children).indexOf(el);
        el.style.transitionDelay = Math.min(siblings, 5) * 0.07 + 's';
        el.classList.add('is-in');
        observer.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { observer.observe(el); });
  }

  /* ---------------------------------------------------------------- language */

  function setLang(lang) {
    state.lang = lang;
    try { localStorage.setItem(LS_LANG, lang); } catch (e) { /* private mode */ }

    renderStatic();
    renderStats();
    buildAxes();
    renderTabs();
    renderNodes();
    renderSide();
    renderStagePanel();
    renderMech();
    renderCases();
    updateRule();
    observeReveals();

    if (!els.quizModal.hidden) renderQuizScreen('forward');
  }

  function detectLang() {
    var saved = null;
    try { saved = localStorage.getItem(LS_LANG); } catch (e) { /* private mode */ }
    if (saved === 'ru' || saved === 'en') return saved;
    return 'ru';
  }

  /* ---------------------------------------------------------------- init */

  function cacheEls() {
    [
      'hdr', 'nav', 'burger', 'soundBtn', 'scrollProgress',
      'heroStats', 'stageTabs', 'curveSvg', 'curvePath', 'curveArea',
      'prodPath', 'prodArea', 'curveNodes', 'zones', 'gridLines', 'axes',
      'scrubLayer', 'hitArea', 'readout', 'scrubHint', 'curveSide',
      'ruleTicks', 'ruleThumb', 'stagePanel', 'effectMetrics', 'mechGrid',
      'casesGrid', 'quizBullets', 'toggleProd', 'toggleZones', 'tourBtn', 'tourLabel',
      'quizModal', 'quizDialog', 'modalStep', 'modalTitle', 'modalProgress',
      'modalBody', 'modalFoot', 'modalClose'
    ].forEach(function (id) { els[id] = document.getElementById(id); });
  }

  function initSound() {
    var on = window.BPSound ? BPSound.isEnabled() : false;
    els.soundBtn.setAttribute('aria-pressed', String(on));
    els.soundBtn.title = on ? ui().soundOnTitle : ui().soundOffTitle;

    els.soundBtn.addEventListener('click', function () {
      if (!window.BPSound) return;
      var next = BPSound.toggle();
      els.soundBtn.setAttribute('aria-pressed', String(next));
      els.soundBtn.title = next ? ui().soundOnTitle : ui().soundOffTitle;
    });

    /* browsers need a gesture before audio: warm up on the first one */
    var warm = function () {
      if (window.BPSound) BPSound.warmUp();
      window.removeEventListener('pointerdown', warm);
      window.removeEventListener('keydown', warm);
    };
    window.addEventListener('pointerdown', warm, { once: true });
    window.addEventListener('keydown', warm, { once: true });
  }

  function initCurveInteraction() {
    els.hitArea.addEventListener('pointermove', function (ev) {
      if (ev.pointerType === 'touch') return;
      showScrub(ev.clientX);
    });
    els.hitArea.addEventListener('pointerleave', hideScrub);
    els.hitArea.addEventListener('pointerdown', function (ev) {
      updateScale();
      var rect = els.curveSvg.getBoundingClientRect();
      var x = (ev.clientX - rect.left) / state.scale;
      var tt = (x - PLOT.x0) / (PLOT.x1 - PLOT.x0);
      showScrub(ev.clientX);
      selectStage(stageFromT(Math.max(0, Math.min(1, tt))), true);
    });

    els.toggleProd.addEventListener('click', function () {
      state.prod = !state.prod;
      els.toggleProd.setAttribute('aria-pressed', String(state.prod));
      els.prodPath.classList.toggle('is-hidden', !state.prod);
      els.prodArea.classList.toggle('is-hidden', !state.prod);
      sound(state.prod ? 'toggleOn' : 'toggleOff');
    });

    els.toggleZones.addEventListener('click', function () {
      state.zones = !state.zones;
      els.toggleZones.setAttribute('aria-pressed', String(state.zones));
      updateZoneStates();
      sound(state.zones ? 'toggleOn' : 'toggleOff');
    });

    els.tourBtn.addEventListener('click', toggleTour);

    window.addEventListener('resize', function () {
      updateScale();
      hideScrub();
    }, { passive: true });
  }

  function initQuiz() {
    document.querySelectorAll('[data-quiz-open]').forEach(function (btn) {
      btn.addEventListener('click', openQuiz);
      btn.addEventListener('mouseenter', function () { sound('hover'); });
    });
    document.querySelectorAll('[data-quiz-close]').forEach(function (btn) {
      btn.addEventListener('click', closeQuiz);
    });
  }

  function init() {
    cacheEls();
    buildEdges();
    state.lang = detectLang();

    renderStatic();
    initSound();
    initHeader();
    initQuiz();

    buildCurve();
    initCurveInteraction();

    renderStats();
    renderTabs();
    renderNodes();
    renderSide();
    renderStagePanel();
    renderMech();
    renderCases();
    updateRule();
    updateScale();

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.dataset.lang === state.lang) return;
        sound('tick');
        setLang(btn.dataset.lang);
      });
    });

    observeReveals();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

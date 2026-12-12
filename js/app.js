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

    els.scrubHint.textContent = (noHover||innerWidth<=740)?u.scrubHintTouch:u.scrubHint;
  }

  /* ---------------------------------------------------------------- stat tiles */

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
    if (state.prod) text(PLOT.x1,34,'axis-label axis-label-gold','end',u.axisY2);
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
        var size = active ? 56 : 46;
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
      inner.setAttribute('r', active ? '17' : '14');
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
      label.setAttribute('y', y - 39);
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
    var half=els.readout.offsetWidth/2;
    els.readout.style.left = Math.max(half,Math.min(x*state.scale,rect.width-half))+'px';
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

      btn.setAttribute('aria-pressed', String(i === state.stage));
      btn.innerHTML = '<span class="stage-tab-num">' + (i + 1) + '</span><span>' + esc(s.short) + '</span>';
      btn.addEventListener('click', function () { stopTour();selectStage(i,true);els.stageTabs.children[i].focus({preventScroll:true}); });
      btn.addEventListener('mouseenter', function () { sound('hover'); });
      els.stageTabs.appendChild(btn);
    });
  }

const visual = {
  ru:{
    stageMenu:'Выбор стадии', roles:'Что делают люди на смене', phrases:'Что слышно в цехе',
    todo:'Отметьте, что у вас уже получается', count:'Выполнено', hint:'Обсудите на планёрке',
    questions:['Когда в последний раз кто-то сообщил о риске до того, как случилась травма?','Что изменится на участке, если мастер сегодня не придёт на обход?','Кто из нас предупредит коллегу, если заметит, что тот рискует?','Как соседняя смена узнаёт, что мы изменили порядок работы?'],
    jump:'Разобрать действия', full:'Показать пример на складе', cases:'Открыть источник',
    labels:['Компания','Модель','Исследование','Регулятор','Отчётность'],
    keys:['−89%','4 стадии','2,20 €','2 $ и более','−25%'],
    units:['частота травм с потерей рабочего времени','зрелости культуры безопасности','средняя оценка выгоды на 1 € затрат','отдачи на 1 $ по оценке части опрошенных','изменение LTIFR за год'],
    tag:'Выбрать пример', readings:'Подробнее', check:'Вопрос для команды',
    prompts:['О какой неполадке вы узнали только после остановки линии?','Что стало с последним сообщением о риске? Кто рассказал об этом автору?','К кому обратится новичок, если засомневается, что делать дальше?','Где чаще всего скапливается груз в конце смены?'],
    sources:'Данные и выводы', score:'Результат теста'
  },
  en:{
    stageMenu:'Select a stage', roles:'How people work on shift',phrases:'What people say',
    todo:'Mark what your team already does', count:'Complete',hint:'Ask your team',
    questions:['When did someone last flag a hazard before anyone got hurt?','What changes if the supervisor misses today’s walkaround?','Who would speak up if a colleague took a risk?','How does the next shift hear about changes to the job?'],
    jump:'Explore actions',full:'See the warehouse example',cases:'View source',
    labels:['Company','Model','Study','Regulator','Report'],
    keys:['−89%','4 stages','€2.20','$2 or more','−25%'],
    units:['lost workday rate','of safety culture maturity','estimated benefit per euro invested','per dollar, according to surveyed CFOs','year-on-year change in LTIFR'],
    tag:'Choose a case',readings:'Read more',check:'Ask the team',
    prompts:['What problem did you only learn about once the line stopped?','What happened to the last report? Who let the person know?','Who can a new hire ask when in doubt?','Where do deliveries pile up at the end of a shift?'],
    sources:'Findings',score:'Quiz result'
  }
};
const art=['beacon','inspection','shield','crew'];
const roleArt=['helmet','radio','plant'];
const topics=['clock','dialog','radio','tools'];
const ICON_URLS={"notes": "icons/notes.svg", "tools": "icons/tools.svg", "beacon": "icons/beacon.svg", "crew": "icons/crew.svg", "shield": "icons/shield.svg", "radio": "icons/radio.svg", "book": "icons/book.svg", "plant": "icons/plant.svg", "inspection": "icons/inspection.svg", "gauge": "icons/gauge.svg", "helmet": "icons/helmet.svg", "clock": "icons/clock.svg", "dialog": "icons/dialog.svg"};
const symbols=['beacon','inspection','shield','crew','helmet','radio','plant','book','clock','dialog','tools','notes','gauge'];
const src=Object.fromEntries(symbols.map(k=>[k,ICON_URLS[k]]));
function badge(k){return '<img class="engraved" src="'+src[k]+'" alt="" aria-hidden="true">'}
const say=()=>visual[state.lang];
let caseIndex=0;
const marked=[new Set(),new Set(),new Set(),new Set()];
const expanded=new Set();
function renderSide(){
  const s=t().stages[state.stage], v=say();
  els.curveSide.innerHTML='<div class="summaryMark">'+badge(art[state.stage])+'<div><div class="side-num">'+ui().stageOf+' '+(state.stage+1)+' / 4</div><h3 class="side-name">'+esc(s.name)+'</h3></div></div>'+
  '<p class="side-desc">'+esc(s.desc)+'</p><div class="discuss"><strong>'+v.hint+'</strong><p>'+v.questions[state.stage]+'</p></div>'+
  '<a href="#stages" class="side-link">'+v.jump+'</a>';
}
function renderStagePanel(){
 const i=state.stage, s=t().stages[i], u=ui(), v=say();
 const stages=t().stages.map((a,n)=>'<button type="button" class="station" aria-pressed="'+(i===n)+'" data-pick="'+n+'">'+badge(art[n])+'<span><b>'+a.name+'</b><small>'+copy[state.lang].short[n]+'</small></span></button>').join('');
 const roles=u.roleLabels.map((a,n)=>'<button type="button" class="role-tab" data-role="'+n+'" aria-pressed="'+(state.role===n)+'">'+badge(roleArt[n])+'<span>'+a+'</span></button>').join('');
 const items=s.transition.map((a,n)=>'<label><input type="checkbox" '+(marked[i].has(n)?'checked':'')+'><span>'+esc(a)+'</span></label>').join('');
 els.stagePanel.innerHTML=
 '<div class="workhead"><h2 class="sec-title">'+v.roles+'</h2><a href="#heroTitle">'+v.full+' ↑</a></div>'+
 '<div class="workbench"><div class="station-list" role="group" aria-label="'+v.stageMenu+'">'+stages+'</div>'+
 '<div class="practice"><div class="role-tabs" role="group" aria-label="'+v.roles+'">'+roles+'</div><div class="role-panel" id="rolePanel"></div>'+
 '<div class="voices"><strong>'+v.phrases+'</strong>'+s.phrases.map(a=>'<q>'+esc(a.replace(/[«»“”]/g,''))+'</q>').join('')+'</div></div></div>'+
 '<div class="plan"><div class="plan-head"><h3>'+esc(t().transitionSubs[i])+'</h3><span>'+v.todo+'</span><div class="completion"><progress max="'+s.transition.length+'" value="0" aria-label="'+v.count+'"></progress><output></output></div></div><div class="tasks">'+items+'</div></div>';
 renderRolePanel();
 const panel=els.stagePanel;
 panel.querySelectorAll('.station').forEach((btn,n)=>btn.onclick=()=>{
   stopTour();selectStage(n,true);panel.querySelectorAll('.station')[n].focus({preventScroll:true});
 });
 panel.querySelectorAll('.role-tab').forEach((btn,n)=>btn.onclick=()=>{
   state.role=n;panel.querySelectorAll('.role-tab').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
   sound('tick');renderRolePanel();
 });
 function report(){
   panel.querySelector('progress').value=marked[i].size;
   panel.querySelector('output').textContent=marked[i].size+' / '+s.transition.length;
 }
 panel.querySelectorAll('.tasks input').forEach((box,n)=>box.onchange=()=>{
   if(box.checked)marked[i].add(n);else marked[i].delete(n);
   sound(marked[i].size===s.transition.length?'success':'tick');report();
 });
 report();
}
function renderRolePanel(){
 const r=t().stages[state.stage].roles[state.role];
 el('rolePanel').innerHTML='<div class="role-block"><h3>'+ui().nowLabel+'</h3>'+markerList(r.now,false)+'</div><div class="role-block role-block-next"><h3>'+ui().nextLabel+'</h3>'+markerList(r.next,true)+'</div>';
}
function renderMech(){
 els.mechGrid.innerHTML=ui().effectMech.map((a,i)=>'<details class="topic" '+(expanded.has(i)?'open':'')+'><summary>'+badge(topics[i])+'<span><b>'+esc(a.t)+'</b><span>'+esc(a.d)+'</span></span><i aria-hidden="true"></i></summary><p><b>'+say().check+'</b>'+say().prompts[i]+'</p></details>').join('');
 els.mechGrid.querySelectorAll('details').forEach((d,i)=>d.ontoggle=()=>{
   if(!d.isConnected)return;if(d.open)expanded.add(i);else expanded.delete(i);
 });
}
function renderCases(){
 const u=ui(),v=say();
 els.casesGrid.innerHTML='<div class="library" role="group" aria-label="'+v.tag+'">'+u.cases.map((c,i)=>'<button aria-pressed="'+(i===caseIndex)+'" type="button"><span>'+esc(c.org)+'</span><small>'+v.labels[i]+'</small></button>').join('')+'</div><article id="evidence" aria-live="polite"></article>';
 els.casesGrid.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{showCase(i);sound('tick')});
 showCase(caseIndex);
}
function showCase(i){
 caseIndex=i;
 const c=ui().cases[i],v=say();
 els.casesGrid.querySelectorAll('button').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
 el('evidence').innerHTML='<div class="case-measure">'+badge(['plant','gauge','notes','inspection','helmet'][i])+'<p>'+esc(c.org)+' · '+esc(c.period)+'</p><strong>'+v.keys[i]+'</strong><span>'+v.units[i]+'</span></div>'+
 '<div class="case-data"><h3>'+esc(c.title)+'</h3>'+markerList(c.facts,false)+'<p>'+esc(c.take)+'</p><a href="'+esc(c.url)+'" target="_blank" rel="noopener noreferrer">'+v.cases+' · '+esc(c.host)+' ↗</a></div>';
}
function renderStats(){
 const u=ui();
 els.effectMetrics.innerHTML=u.effectMetrics.map((a,i)=>'<button type="button" class="measure" aria-label="'+esc(a.label)+' · '+say().readings+'"><b>'+a.value+'</b><span>'+a.label+'</span><small>'+a.src+' ↗</small></button>').join('');
 els.effectMetrics.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   showCase(u.effectMetrics[i].target);
   el('cases').scrollIntoView();els.casesGrid.querySelectorAll('button')[caseIndex].focus({preventScroll:true});
 });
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

  /* ---------------------------------------------------------------- stage select */

  function selectStage(i, withSound) {
    if (i === state.stage) return;
    state.stage = i;
    if (withSound) sound('stage');
    renderTabs();
    renderNodes();
    renderSide();
    renderStory();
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
    }, 5400);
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
    stopTour();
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
    els.modalTitle.textContent = say().score;
    renderProgress();

    var steps = '';
    var labels = '';
    for (var i = 0; i < 4; i++) {
      steps += '<span class="q-result-step' + (i <= idx ? ' is-on' : '') +
        '" style="animation-delay:' + (i * 0.09) + 's"></span>';
      labels += '<span class="' + (i === idx ? 'is-on' : '') + '">' + esc(copy[state.lang].short[i]) + '</span>';
    }

    els.modalBody.innerHTML =
      '<div class="q-result">' +
        '<p class="q-result-label">' + esc(u.stageOf)+' '+(idx+1)+' / 4' + '</p>' +
        '<div class="q-result-badge">' +
          badge(art[idx]) +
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
    stopTour();state.lang = lang;
    try { localStorage.setItem(LS_LANG, lang); } catch (e) { /* private mode */ }

    renderStatic();
    renderStats();
    buildAxes();
    renderTabs();
    renderNodes();
    renderSide();
    renderStory();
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
      'stageTabs', 'curveSvg', 'curvePath', 'curveArea',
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
      stopTour();updateScale();
      var rect = els.curveSvg.getBoundingClientRect();
      var x = (ev.clientX - rect.left) / state.scale;
      var tt = (x - PLOT.x0) / (PLOT.x1 - PLOT.x0);
      showScrub(ev.clientX);
      selectStage(stageFromT(Math.max(0, Math.min(1, tt))), true);
    });

    els.toggleProd.addEventListener('click', function () {
      state.prod = !state.prod;buildAxes();hideScrub();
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
      els.scrubHint.textContent = (noHover||innerWidth<=740)?ui().scrubHintTouch:ui().scrubHint;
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

// Axonometric cutaway. Units are projected into a single, scalable SVG.
function depot() {
  const pt=(x,y,z=0)=>[306+x-y, 155+(x+y)*.45-z];
  const navy='#0B1D3A', white='#FAF9F6', gold='#D4AF37', dark='#071427';
  const blue=['#6284a6','#27496b','#152f53'], steel=['#b9ccda','#6383a1','#34526e'],
        yellow=['#ffe08a',gold,'#a47922'], cream=['#faf9f6','#dce3e6','#9aabbf'],
        tan=['#f1dfbf','#d9be92','#b09369'], charcoal=['#486988','#203d5d','#0d2543'];
  let s='';
  const group=c=>s+='<g class="'+c+'">', end=()=>s+='</g>';
  function plane(c,...a){s+='<polygon points="'+a.map(p=>pt(...p).join(',')).join(' ')+'" fill="'+c+'"/>'}
  function line(a,b,c,w=1,dash=''){
    s+='<polyline points="'+pt(...a).join(',')+' '+pt(...b).join(',')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
  }
  function flat(x,y,w,d,c,z=0){plane(c,[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z])}
  function box(x,y,z,w,d,h,[t,r,l]){
    let X=x+w,Y=y+d,Z=z+h;
    plane(l,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]);
    plane(r,[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]);
    flat(x,y,w,d,t,Z);
  }
  function sign(x,y,z,c,size,txt){
    s+='<text fill="'+c+'" font-family="Montserrat,sans-serif" font-weight="700" font-size="'+size+'" transform="matrix(1 .45 0 1 '+pt(x,y,z).join(' ')+')">'+txt+'</text>';
  }
  function parcel(x,y,z,w,d,h,pal){
    box(x,y,z,w,d,h,pal);
    flat(x+w*.42,y,w*.15,d,'#ffffff70',z+h+.1);
    line([x+w*.49,y+d,z+h],[x+w*.49,y+d,z+h*.66],'#ffffff75',w*.15);
    plane(white,[x+w,y+3,z+h-4],[x+w,y+d*.46,z+h-4],[x+w,y+d*.46,z+h*.5],[x+w,y+3,z+h*.5]);
    for(let i=5;i<d*.45;i+=2.6)line([x+w,y+i,z+h-6],[x+w,y+i,z+h*.57],navy,.85);
    for(let i=1;i<3;i++)line([x+4,y+d,z+2+i*2],[x+w*.38,y+d,z+2+i*2],navy,1);
  }
  function bollard(x,y){
    box(x-2,y-2,0,10,10,3,charcoal);
    box(x,y,3,6,6,29,yellow);
    for(let i of [14,23])box(x,y,i,6,6,4,charcoal);
  }
  // Survey lines, floor and joint pattern.
  for(let i=-1;i<11;i++){
    line([i*36,-24],[i*36,314],'#7596bc38',.8);
    line([-24,i*32],[394,i*32],'#7596bc38',.8);
  }
  flat(2,7,372,288,'#03102280',-22);
  box(0,0,-18,366,284,14,charcoal);
  box(0,0,-4,366,284,4,steel);
  for(let i=1;i<8;i++){
    line([i*46,0],[i*46,284],'#93abbe',.8);
    line([0,i*40],[366,i*40],'#93abbe',.8);
  }
  for(let x=8;x<362;x+=15)line([x,284,-9],[x+5,284,-9],'#5d7c98',2);
  for(let y=8;y<282;y+=15)line([366,y,-9],[366,y+5,-9],'#7894aa',2);
  flat(188,3,110,281,'#496988');
  for(let i of [190,294])flat(i,3,2.4,281,white);
  for(let y=16;y<268;y+=21)flat(201,y,84,8,'#e1e9eb');
  // Cladding and loading door
  box(0,0,0,366,7,139,blue);
  for(let i=1;i<366;i+=9)line([i,7,1],[i,7,137],'#4c6b8a',1);
  for(let i of [1,88,174,305,358])box(i,5,0,7,7,142,steel);
  box(0,3,135,366,10,7,steel);
  for(let i of [22,109,323]){
    box(i,8,90,25,3,32,charcoal);
    for(let j=0;j<2;j++)box(i+2+j*12,11,92,10,1,28,steel);
    box(i,12,105,25,1,1,blue);
  }
  box(181,9,0,124,5,117,charcoal);
  box(187,14,0,112,2,111,cream);
  for(let i=5;i<110;i+=6)line([187,16,i],[299,16,i],'#778fa5',1.25);
  for(let x of [198,234,270])box(x,16,67,18,1,12,blue);
  box(186,16,0,114,2,4,blue);
  box(180,14,111,126,8,8,steel);
  box(222,14,119,40,1,17,blue);
  sign(232,15,122,white,13,'03');
  box(312,10,36,13,4,23,cream);
  box(314,14,47,9,2,8,blue);
  box(315,14,40,3,2,3,yellow);
  for(let x of [178,305])bollard(x,30);
  // Racking with individual beams, labels and parcels
  flat(6,23,79,244,'#0b1d3a44');
  for(let y of [26,101,176,251])box(8,y,0,4,4,146,blue);
  for(let k=0;k<3;k++){
    let z=k*46+6;
    box(9,26,z-5,58,229,5,blue);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      if(k===2&&i===1 || k===1&&i===2&&j===0)continue;
      let y=32+i*75+j*33;
      parcel(14,y,z,45,31,[35,29,25,31][(i+j+k)%4],[cream,tan,steel,cream][(i+j+2*k)%4]);
    }
    box(64,27,z-4,5,228,5,yellow);
    for(let i=0;i<3;i++)box(69,59+75*i,z-3,1,10,3,cream);
  }
  for(let y of [26,101,176,251]){
    box(65,y,0,5,5,146,blue);
    for(let z=9;z<145;z+=7)line([70,y+2,z],[70,y+2,z+2],white,1);
    box(63,y-2,0,9,9,16,yellow);
  }
  for(let z of [1,47,93]){
    line([10,256,z],[68,256,z+46],'#88a4bb',2.4);
    line([10,256,z+46],[68,256,z],'#88a4bb',2.4);
  }
  box(9,25,144,61,231,3,blue);
  // Marked space beyond the aisle
  group('bay');
  flat(82,110,101,120,'#1F6F5C');
  for(let y of [110,226])flat(82,y,101,4,white);
  for(let x of [82,179])flat(x,110,4,120,white);
  end();
  group('problem');
  flat(197,112,92,111,'#a63446e6');
  for(let y of [112,223])line([197,y],[289,y],white,2,'6 4');
  end();
  group('cargo');
  flat(203,129,84,83,'#07142755');
  for(let y of [132,162,192])box(205,y,0,76,10,7,tan);
  for(let x=205;x<281;x+=10)box(x,131,7,8,72,3,tan);
  for(let k=0;k<2;k++)for(let i=0;i<2;i++)for(let j=0;j<2;j++)
    parcel(209+i*35,134+j*34,10+k*27,34,33,26,yellow);
  end();
  // Guardrail on the vehicle side
  for(let y of [65,127,189,251]){
    box(328,y-2,0,10,10,3,blue);
    box(330,y,3,6,6,35,yellow);
  }
  for(let z of [16,36])box(330,65,z,6,192,4,yellow);
  for(let i=0;i<5;i++)flat(350,74+i*34,4,19,white);
  for(let x of [91,160])bollard(x,255);
  return s;
}

const copy = {
  ru:{
    short:['Авось','Мне сказали','Я сам','Мы вместе'],series:'Культура безопасности',
    lead:'Палета перекрыла проход на складе. Как поступят люди на каждой из четырёх стадий?',
    roles:'Разобрать по ролям', axis:'Травматизм ↓', again:'Сравнить стадии',next:'Следующая стадия',
    covey:'При чём здесь Стивен Кови?',book:'«Семь навыков высокоэффективных людей» ↗',
    parallel:'У Кови человек сначала полагается на других, потом на себя, а со временем учится действовать вместе с другими. Похожий переход виден на второй, третьей и четвёртой стадиях кривой.',
    compare:'Сравнить стадии на примере склада',
    ideas:['У Кови нет отдельной реактивной стадии. В модели Брэдли это исходная ситуация, когда о риске вспоминают после происшествия.',
      'Зависимость. Человек полагается на других. Работник ждёт указания мастера.',
      'Независимость. Человек сам отвечает за свой выбор. Работник замечает проблему и берёт на себя её решение.',
      'Взаимозависимость. Люди объединяют усилия. Соседние смены вместе меняют порядок разгрузки.'],
    stages:[
      ['На авось','«Всегда так ставили. Пока никто не споткнулся».','Работники привыкли обходить палету. Проход остаётся перекрытым.','Где риск?','Белая разметка обрывается у груза. Привычный обход скрывает проблему до первого происшествия.'],
      ['Контроль мастера','«Мастер велел убрать палету. Мы убрали».','Решение принял мастер. В следующую смену всё снова зависит от его проверки.','Кто решил?','Проход свободен, но для следующей поставки место по-прежнему не определено.'],
      ['Личная ответственность','«Я сам заметил, что проход занят, и вызвал водителя погрузчика».','Проход свободен, как и на прошлой стадии. На этот раз сотрудник сам решил, что пора действовать.','Что изменилось?','Склад выглядит так же, как на второй стадии. Разница в том, кто первым взял ответственность.'],
      ['Забота друг о друге','«Мы с соседней сменой выбрали место для палет и разметили его».','Обе смены знают, куда ставить груз. При следующей разгрузке проход останется свободным.','Что изменилось?','Зелёный контур обозначает согласованное место для груза. Изменился порядок работы обеих смен.']
    ]
  },
  en:{
    short:['Chance','I was told','I act','We act'],series:'Safety culture',lead:'A pallet is blocking a warehouse walkway. How do people respond at each of the four stages?',
    roles:'Explore by role',axis:'Injury rate ↓',again:'Compare stages',next:'Next stage',
    covey:'How does Covey fit in?', book:'Stephen R. Covey. The 7 Habits of Highly Effective People (Russian edition) ↗',
    parallel:'Stephen Covey describes a person’s journey from dependence to independence and then to interdependence. Stages two through four of the Bradley Curve show a similar shift in how a team works.',
    compare:'Compare the two models',
    ideas:['Covey has no separate reactive stage. On the Bradley Curve, it describes a team that acts only after an incident.',
      'Dependence. People rely on others. In the warehouse, a supervisor prompts the response.',
      'Independence. People take ownership of their choices. The employee spots the problem and gets it resolved.',
      'Interdependence. People combine their efforts. Both shifts agree on a new unloading routine.'],
    stages:[
      ['Chance','“We always put it there. No one’s tripped yet.”','People have got used to walking around the pallet. The walkway stays blocked.','What to notice','The white stripes disappear under the load. A familiar detour can hide a problem until an incident occurs.'],
      ['Supervision','“The supervisor told us to clear the walkway, so we did.”','The supervisor made the call. The next shift depends on another inspection.','Who decided','The walkway is clear, but no one has agreed where the next delivery should go.'],
      ['Ownership','“I saw the pallet and called the forklift operator myself.”','The employee got the walkway cleared before the supervisor arrived.','What changed','The warehouse looks just like stage two. The difference is who took responsibility.'],
      ['Teamwork','“Both shifts agreed where pallets should go and marked the spot.”','Now both crews know where to put the next delivery to keep the walkway clear.','What changed','The green outline marks the agreed storage area. Both shifts have changed how they work.']
    ]
  }
};
const el=id=>document.getElementById(id);
const stops=[...document.querySelectorAll('.choices button')];
function showHint(on){
  el('hotspot').setAttribute('aria-expanded',String(on));
  el('spotGlyph').textContent=on?'−':'+';
  el('observation').hidden=!on;
}
function setupStory(){
  el('factory').innerHTML=depot();
  el('hotspot').onclick=()=>showHint(el('observation').hidden);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')showHint(false)});
  stops.forEach((b,i)=>{
    b.onclick=()=>{stopTour();selectStage(i,true)};
    b.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      const j=e.key==='Home'?0:e.key==='End'?3:(i+(e.key==='ArrowRight'?1:3))%4;
      stops[j].click();stops[j].focus();
    }
  });
  el('advance').onclick=()=>{
    stopTour();
    if(state.stage<3)selectStage(state.stage+1,true);
    else{
      document.querySelector('#covey details').open=true;
      document.querySelector('#covey summary').focus({preventScroll:true});
      el('covey').scrollIntoView({block:'start'});
    }
  };
}
function renderStory(){
  const c=copy[state.lang],i=state.stage, a=c.stages[i];
  els.stageTabs.setAttribute('aria-label',say().stageMenu);el('nav').setAttribute('aria-label',(state.lang==='ru'?'Разделы':'Sections'));el('curveSvg').setAttribute('aria-label',ui().heroTitle);
  document.querySelectorAll('[data-copy]').forEach(n=>n.textContent=c[n.dataset.copy]);
  document.querySelector('.rail').setAttribute('aria-label',ui().navStages);
  document.querySelector('.depot').dataset.step=i;
  el('storyHeading').textContent=ui().stageOf+' '+(i+1)+' / 4   ·   '+t().stages[i].name;
  el('quote').textContent=a[1];
  el('reason').textContent=a[2];
  el('spotText').textContent=a[3];
  el('observation').textContent=a[4];
  el('advance').firstElementChild.textContent=i===3?c.again:c.next;
  showHint(false);
  stops.forEach((btn,n)=>{
    btn.setAttribute('aria-pressed',String(i===n));
    btn.setAttribute('aria-label',t().stages[n].name+' · '+c.short[n]+' · '+c.stages[n][0]);
    btn.querySelector('span').innerHTML='<b>'+esc(t().stages[n].name)+'</b><small>'+esc(c.stages[n][0])+'</small><em>'+esc(c.short[n])+'</em>';
  });
  el('differences').innerHTML=c.ideas.map((idea,n)=>'<div><img alt="" width="32" height="32" src="'+stops[n].querySelector('img').src+'"><strong>'+esc(t().stages[n].name)+'</strong><p>'+esc(idea)+'</p></div>').join('');
}

  function init() {
    setupStory();
    cacheEls();
    buildEdges();
    state.lang = detectLang();
    document.addEventListener('keydown', function(ev){
     if(ev.key==='Escape' && els.burger.getAttribute('aria-expanded')==='true' && els.quizModal.hidden){
       els.burger.click();els.burger.focus();
     }
    });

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
    renderStory();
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

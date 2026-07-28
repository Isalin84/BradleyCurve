/* Bradley Curve interactive guide: rendering and interaction. */

(function () {
  'use strict';

  var STORAGE_KEY = 'bp-bradley-lang';
  var NODE_FRACTIONS = [0.05, 0.37, 0.67, 0.94];

  var state = {
    lang: 'ru',
    stage: 0
  };

  var els = {
    stageTabs: document.getElementById('stageTabs'),
    stagePanel: document.getElementById('stagePanel'),
    curveSvg: document.getElementById('curveSvg'),
    curvePath: document.getElementById('curvePath'),
    curveArea: document.getElementById('curveArea'),
    curveNodes: document.getElementById('curveNodes'),
    axisYLabel: document.getElementById('axisYLabel'),
    axisXLabel: document.getElementById('axisXLabel'),
    quizForm: document.getElementById('quizForm'),
    quizSubmit: document.getElementById('quizSubmit'),
    quizWarning: document.getElementById('quizWarning'),
    quizResult: document.getElementById('quizResult')
  };

  function t() {
    return I18N[state.lang];
  }

  /* ---------- language ---------- */

  function detectLang() {
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { /* private mode */ }
    if (saved === 'ru' || saved === 'en') return saved;
    return 'ru';
  }

  function setLang(lang) {
    state.lang = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* private mode */ }
    document.documentElement.lang = lang;
    document.title = t().docTitle;

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });

    renderStatic();
    renderTabs();
    renderNodes();
    renderStagePanel();
    renderQuiz(true);
  }

  function renderStatic() {
    var ui = t().ui;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.dataset.i18n;
      if (ui[key] !== undefined) el.textContent = ui[key];
    });
    els.axisYLabel.textContent = ui.axisY;
    els.axisXLabel.textContent = ui.axisX;
  }

  /* ---------- curve ---------- */

  function nodePoints() {
    var total = els.curvePath.getTotalLength();
    return NODE_FRACTIONS.map(function (f) {
      return els.curvePath.getPointAtLength(total * f);
    });
  }

  function buildArea() {
    var d = els.curvePath.getAttribute('d');
    els.curveArea.setAttribute('d', d + ' L 950 392 L 70 392 Z');
  }

  function renderNodes() {
    var pts = nodePoints();
    var stages = t().stages;
    var svgns = 'http://www.w3.org/2000/svg';
    els.curveNodes.innerHTML = '';

    pts.forEach(function (p, i) {
      var g = document.createElementNS(svgns, 'g');
      g.setAttribute('class', 'curve-node' + (i === state.stage ? ' active' : ''));
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', stages[i].name);
      g.dataset.stage = String(i);

      var halo = document.createElementNS(svgns, 'circle');
      halo.setAttribute('cx', p.x);
      halo.setAttribute('cy', p.y);
      halo.setAttribute('r', '22');
      halo.setAttribute('class', 'node-halo');

      var dot = document.createElementNS(svgns, 'circle');
      dot.setAttribute('cx', p.x);
      dot.setAttribute('cy', p.y);
      dot.setAttribute('r', '11');
      dot.setAttribute('class', 'node-dot');
      if (i === state.stage) dot.setAttribute('filter', 'url(#nodeGlow)');

      var num = document.createElementNS(svgns, 'text');
      num.setAttribute('x', p.x);
      num.setAttribute('y', p.y + 1);
      num.setAttribute('text-anchor', 'middle');
      num.setAttribute('dominant-baseline', 'middle');
      num.setAttribute('class', 'node-num');
      num.textContent = String(i + 1);

      var label = document.createElementNS(svgns, 'text');
      label.setAttribute('x', p.x);
      label.setAttribute('y', p.y - 26);
      label.setAttribute('text-anchor', i === 0 ? 'start' : (i === 3 ? 'end' : 'middle'));
      label.setAttribute('class', 'node-label');
      label.textContent = stages[i].short;

      g.appendChild(halo);
      g.appendChild(dot);
      g.appendChild(num);
      g.appendChild(label);

      g.addEventListener('click', function () { selectStage(i); });
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectStage(i);
        }
      });

      els.curveNodes.appendChild(g);
    });
  }

  /* ---------- stage tabs ---------- */

  function renderTabs() {
    var stages = t().stages;
    els.stageTabs.innerHTML = '';
    stages.forEach(function (s, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stage-tab' + (i === state.stage ? ' active' : '');
      btn.setAttribute('aria-pressed', String(i === state.stage));
      btn.innerHTML = '<span class="stage-tab-num">' + (i + 1) + '</span><span>' + s.short + '</span>';
      btn.addEventListener('click', function () { selectStage(i); });
      els.stageTabs.appendChild(btn);
    });
  }

  function selectStage(i, scrollToPanel) {
    state.stage = i;
    renderTabs();
    renderNodes();
    renderStagePanel();
    if (scrollToPanel) {
      els.stagePanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* ---------- stage panel ---------- */

  function listHtml(items) {
    return '<ul>' + items.map(function (li) { return '<li>' + li + '</li>'; }).join('') + '</ul>';
  }

  function renderStagePanel() {
    var ui = t().ui;
    var stage = t().stages[state.stage];
    var isLast = state.stage === t().stages.length - 1;

    var rolesHtml = stage.roles.map(function (role, i) {
      return (
        '<article class="role-card">' +
          '<h4 class="role-name">' + ui.roleLabels[i] + '</h4>' +
          '<div class="role-block">' +
            '<p class="role-block-label">' + ui.nowLabel + '</p>' +
            listHtml(role.now) +
          '</div>' +
          '<div class="role-block role-block-next">' +
            '<p class="role-block-label">' + ui.nextLabel + '</p>' +
            listHtml(role.next) +
          '</div>' +
        '</article>'
      );
    }).join('');

    var phrasesHtml = stage.phrases.map(function (p) {
      return '<li class="phrase">' + p + '</li>';
    }).join('');

    els.stagePanel.innerHTML =
      '<div class="stage-head">' +
        '<div>' +
          '<p class="stage-count">' + (state.stage + 1) + ' / 4</p>' +
          '<h2 class="stage-title">' + stage.name + '</h2>' +
          '<p class="stage-tagline">' + stage.tagline + '</p>' +
        '</div>' +
        '<div class="stage-trir">' +
          '<span class="trir-value">' + stage.trir + '</span>' +
          '<span class="trir-note">' + ui.trirNote + '</span>' +
        '</div>' +
      '</div>' +
      '<p class="stage-desc">' + stage.desc + '</p>' +
      '<div class="stage-phrases">' +
        '<h3 class="stage-sub">' + ui.phrasesHeading + '</h3>' +
        '<ul class="phrases-list">' + phrasesHtml + '</ul>' +
      '</div>' +
      '<h3 class="stage-sub">' + ui.rolesHeading + '</h3>' +
      '<div class="roles-grid">' + rolesHtml + '</div>' +
      '<div class="transition-block">' +
        '<h3 class="stage-sub">' + (isLast ? ui.transitionHeadingHold : ui.transitionHeadingNext) + '</h3>' +
        '<p class="transition-sub">' + t().transitionSubs[state.stage] + '</p>' +
        listHtml(stage.transition) +
      '</div>';
  }

  /* ---------- quiz ---------- */

  function savedAnswers() {
    var answers = {};
    els.quizForm.querySelectorAll('input[type="radio"]:checked').forEach(function (input) {
      answers[input.name] = input.value;
    });
    return answers;
  }

  function renderQuiz(keepAnswers) {
    var quiz = t().quiz;
    var previous = keepAnswers ? savedAnswers() : {};
    els.quizForm.innerHTML = '';

    quiz.questions.forEach(function (item, qi) {
      var fs = document.createElement('fieldset');
      fs.className = 'quiz-question';
      var legend = document.createElement('legend');
      legend.textContent = (qi + 1) + '. ' + item.q;
      fs.appendChild(legend);

      item.options.forEach(function (opt, oi) {
        var id = 'q' + qi + 'o' + oi;
        var label = document.createElement('label');
        label.className = 'quiz-option';
        label.setAttribute('for', id);

        var input = document.createElement('input');
        input.type = 'radio';
        input.name = 'q' + qi;
        input.id = id;
        input.value = String(oi + 1);
        if (previous['q' + qi] === input.value) input.checked = true;

        var span = document.createElement('span');
        span.textContent = opt;

        label.appendChild(input);
        label.appendChild(span);
        fs.appendChild(label);
      });

      els.quizForm.appendChild(fs);
    });

    els.quizWarning.hidden = true;
    if (!keepAnswers) els.quizResult.hidden = true;
    if (keepAnswers && !els.quizResult.hidden) showQuizResult(false);
  }

  function showQuizResult(scroll) {
    var quiz = t().quiz;
    var ui = t().ui;
    var answers = savedAnswers();
    var total = quiz.questions.length;
    var answered = Object.keys(answers).length;

    if (answered < total) {
      els.quizWarning.textContent = ui.quizUnanswered + ' ' + (total - answered);
      els.quizWarning.hidden = false;
      els.quizResult.hidden = true;
      return;
    }

    els.quizWarning.hidden = true;
    var sum = 0;
    Object.keys(answers).forEach(function (k) { sum += Number(answers[k]); });
    var avg = sum / total;
    var stageIndex = Math.min(3, Math.max(0, Math.round(avg) - 1));
    var stage = t().stages[stageIndex];

    els.quizResult.innerHTML =
      '<p class="result-label">' + ui.quizResultTitle + '</p>' +
      '<p class="result-stage">' + (stageIndex + 1) + '. ' + stage.name + '</p>' +
      '<p class="result-text">' + quiz.results[stageIndex] + '</p>' +
      '<p class="disclaimer">' + ui.quizDisclaimer + '</p>' +
      '<button type="button" class="btn-secondary" id="resultToCurve">' + ui.quizShowOnCurve + '</button>';
    els.quizResult.hidden = false;

    document.getElementById('resultToCurve').addEventListener('click', function () {
      selectStage(stageIndex);
      document.getElementById('curveSvg').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    if (scroll) {
      els.quizResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  /* ---------- init ---------- */

  function init() {
    buildArea();

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.dataset.lang !== state.lang) setLang(btn.dataset.lang);
      });
    });

    els.quizSubmit.addEventListener('click', function () { showQuizResult(true); });

    state.lang = detectLang();
    setLang(state.lang);

    /* draw-in animation for the curve, skipped for reduced motion */
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) {
      var len = els.curvePath.getTotalLength();
      els.curvePath.style.strokeDasharray = String(len);
      els.curvePath.style.strokeDashoffset = String(len);
      requestAnimationFrame(function () {
        els.curvePath.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(0.16, 1, 0.3, 1)';
        els.curvePath.style.strokeDashoffset = '0';
      });
    }
  }

  init();
})();

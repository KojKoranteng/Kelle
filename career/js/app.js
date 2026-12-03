/* ==========================================================================
   Career Change Explorer: application logic (vanilla JS, no libraries)
   --------------------------------------------------------------------------
   File map
     data.js, activities.js : questions, lists, levels   (ADJUST QUESTIONS)
     scoring.js             : weights and formulas       (ADJUST SCORING)
     kelle.js               : avatar states and Kelle's words (AVATAR, VOICE)
     scorm-api.js           : SCORM 2004 wrapper         (SCORM INIT, SAVE)
   All learner data lives in one object, S, saved as JSON in cmi.suspend_data.
   Every level walks the same screens. KC.LEVELS in data.js decides how many
   questions each screen shows.
   ========================================================================== */
(function () {
  'use strict';
  var Kelle = KC.Kelle, Voice = KC.Voice, Sc = KC.Scoring;
  var app = document.getElementById('app'), journey = document.getElementById('journey'), rail = document.getElementById('rail'), routebar = document.getElementById('routebar');
  var S, saveTimer = null, railRefs = {};
  var uid = 0;

  /* ================================================================ state */
  function blank() {
    return {
      v: 2, level: 0, step: 'welcome', completed: false, max: 0,                 // max = furthest screen index reached
      start: { purpose: '', situation: '', nudges: [], horizon: '', clarity: 0, clarityEnd: 0 },
      values: { E: [], I: [], N: [], NI: [], A: [] },        // slots: {name, met, why, insight, action}
      customValues: [],
      customAvoid: [],                                       // own values added on the avoid screen
      trans: { goal: '', from: '', to: '', achievement: '', selfReal: '' },
      strengths: {},                                         // activityId -> {i, s} (1 to 3)
      deckPos: 0,
      sort: {},                                              // per-board state: skipped cards, extra cards shown, card being moved
      customCtx: [],                                         // own needs added on the needs board
      duel: { sig: '', pairs: [], choices: [] },             // value duels
      rateCard: 0,                                           // which option card is showing when rating
      ctx: [],                                               // {text, imp}
      limits: {},                                            // practical limits: time, money, income, place
      plan: { steps: [], returnDate: '' },                   // 30-day steps {text, date}
      pers: {},                                              // questionId -> 1 to 5
      paths: [],                                             // {id, name, kind, ratings:{key: S|M|W}, sug:{key:true}}
      extra: {}
    };
  }
  function merge(saved) {
    var b = blank();
    if (!saved || typeof saved !== 'object' || saved.v !== 2) return b;
    Object.keys(b).forEach(function (k) { if (saved[k] !== undefined) b[k] = saved[k]; });
    var OLD = { 'val-E': 'val-sort', 'val-I': 'val-sort', 'val-N': 'val-sort', 'val-NI': 'val-sort', 'ctx-rank': 'ctx' };   // screens from earlier builds
    if (OLD[b.step]) b.step = OLD[b.step];
    if (!b.sort || typeof b.sort !== 'object') b.sort = {};
    KC.GROUPS.forEach(function (g) { if (!Array.isArray(b.values[g.id])) b.values[g.id] = []; });
    return b;
  }
  function CFG() { return KC.LEVELS[(S.level || 2) - 1]; }
  function purpose() { return S.start.purpose || 'unsure'; }

  /* ============================================================== screens */
  var SCR = [
    { id: 'start-1', stage: 'start', t: 'What brings you here?' },
    { id: 'start-2', stage: 'start', t: 'Where are you now?' },
    { id: 'start-3', stage: 'start', t: 'How clear do you feel?' },
    { id: 'level', stage: 'start', t: 'How long have you got?' },
    { id: 'val-sort', stage: 'values', t: 'What matters to you?' },
    { id: 'val-A', stage: 'values', t: 'What do you want to avoid?' },
    { id: 'val-duel', stage: 'values', t: 'Which matters more?' },
    { id: 'val-met', stage: 'values', t: 'Are your values being met?' },
    { id: 'val-check', stage: 'values', t: 'What I noticed about your values', check: true },
    { id: 'dir-1', stage: 'direction', t: 'From what, to what?' },
    { id: 'dir-2', stage: 'direction', t: 'What success looks like' },
    { id: 'dir-check', stage: 'direction', t: 'Where you are heading', check: true },
    { id: 'str-deck', stage: 'strengths', t: 'Where your strengths sit' },
    { id: 'str-check', stage: 'strengths', t: 'Your pattern', check: true },
    { id: 'ctx', stage: 'needs', t: 'What you need from the work' },
    { id: 'limits', stage: 'needs', t: 'Your practical limits' },
    { id: 'ctx-check', stage: 'needs', t: 'Your needs, lined up', check: true },
    { id: 'sty-q', stage: 'style', t: 'How you like to work' },
    { id: 'sty-check', stage: 'style', t: 'Your working style', check: true },
    { id: 'paths-pick', stage: 'paths', t: 'Where could this lead?' },
    { id: 'paths-rate', stage: 'paths', t: 'How well do they fit?' },
    { id: 'paths-check', stage: 'paths', t: 'Your top matches', check: true },
    { id: 'plan', stage: 'summary', t: 'Your next 30 days' },
    { id: 'summary', stage: 'summary', t: 'Your map' }
  ];
  /* Which screens the learner may jump to: anything up to the furthest point reached; everything once the journey is complete */
  function screenReachable(i) { return S.completed || i <= Math.max(S.max || 0, scrIndex(S.step)); }
  function stageReachable(si) { var f = stageScreens(KC.STAGES[si].id)[0]; return screenReachable(scrIndex(f.id)); }
  function scrIndex(id) { for (var i = 0; i < SCR.length; i++) if (SCR[i].id === id) return i; return -1; }
  function stageScreens(sid) { return SCR.filter(function (s) { return s.stage === sid; }); }
  function stageIndex(sid) { for (var i = 0; i < KC.STAGES.length; i++) if (KC.STAGES[i].id === sid) return i; return -1; }
  var GROUP_BY_SCREEN = {};

  /* ======================================================== DOM helpers */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === undefined || v === null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); return; }
    el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  function nid(p) { uid++; return (p || 'f') + uid; }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }

  var ICON = {
    flag: 'M6 21V4M6 5c4-2 6 2 12 0v8c-6 2-8-2-12 0', heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    arrow: 'M4 12h15M13 6l6 6-6 6', spark: 'M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3',
    house: 'M3 12l9-8 9 8M6 10v10h12V10', wave: 'M3 14c3-6 6-6 9 0s6 6 9 0', fork: 'M12 21v-8M12 13c0-5-6-4-6-9M12 13c0-5 6-4 6-9',
    map: 'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14', check: 'M5 12l5 5 9-10'
  };
  function icon(name) { return h('span', { html: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + ICON[name] + '"/></svg>' }).firstChild; }

  var TILE_COLORS = ['t-mint', 't-sun', 't-blush', 't-day', 't-aqua', 't-lime', 't-glow'];
  function tile(label, o) {
    o = o || {};
    var cls = 'tile ' + (o.cls || TILE_COLORS[(o.i || 0) % TILE_COLORS.length]);
    var b = h('button', { class: cls, type: 'button', 'data-v': String((o.i || 0) % 4), 'aria-pressed': o.pressed === undefined ? null : String(!!o.pressed), 'data-key': o.key || null });
    if (o.disabled) { b.setAttribute('aria-disabled', 'true'); b.classList.add('is-used'); }
    b.appendChild(h('span', { class: 'tick' })); b.lastChild.appendChild(icon('check'));
    b.appendChild(h('span', { text: label }));
    if (o.tag) b.appendChild(h('span', { class: 'tag', text: '(' + o.tag + ')' }));
    if (o.onclick) b.addEventListener('click', function (e) { if (o.disabled) return; o.onclick(e); });
    return b;
  }
  /* A group of radio-style big tiles (single choice) */
  function choiceRadios(name, legend, options, current, onChange, cls) {
    var wrap = h('div', { class: 'choices ' + (cls || ''), role: 'radiogroup', 'aria-label': legend });
    options.forEach(function (op, i) {
      var inp = h('input', { type: 'radio', name: name, value: op.id });
      if (current === op.id) inp.checked = true;
      inp.addEventListener('change', function () { onChange(op.id); Kelle.play('nod', 600); queueSave(); });
      wrap.appendChild(h('label', { class: 'opt big' }, inp, h('span', { class: 'bigtext' }, h('b', { text: op.label }), op.sub ? h('small', { text: op.sub }) : null)));
    });
    return wrap;
  }
  /* A row of small radio tiles: options [{id,label}] */
  function radios(name, legend, options, current, onChange, cls) {
    var wrap = h('div', { class: 'radios ' + (cls || ''), role: 'radiogroup', 'aria-label': legend });
    options.forEach(function (op) {
      var inp = h('input', { type: 'radio', name: name, value: op.id });
      if (String(current) === String(op.id)) inp.checked = true;
      inp.addEventListener('change', function () { onChange(op.id); queueSave(); });
      wrap.appendChild(h('label', { class: 'opt' }, inp, h('span', null, op.label, op.sub ? h('small', { text: op.sub }) : null)));
    });
    return wrap;
  }
  function field(label, value, onInput, o) {
    o = o || {}; var id = nid();
    var el = o.multiline ? h('textarea', { id: id, rows: o.rows || 3, placeholder: o.placeholder || '' }) : h('input', { id: id, type: 'text', placeholder: o.placeholder || '', autocomplete: 'off' });
    el.value = value || '';
    el.addEventListener('input', function () { onInput(el.value); queueSave(); });
    return h('div', null, h('label', { for: id }, label, o.hint ? h('span', { class: 'hint' }, ' ' + o.hint) : null), el);
  }
  function head(title, lede) { return [h('h1', { text: title }), lede ? h('p', { class: 'lede', text: lede }) : null]; }
  function panel(cls) { var p = h('section', { class: 'panel ' + (cls || '') }); for (var i = 1; i < arguments.length; i++) add(p, arguments[i]); return p; }
  function extras(key) {
    if (S.level < 3 || !KC.EXTRA_PROMPTS[key]) return null;
    var p = panel('stack', h('h2', { text: 'Going deeper' }), h('p', { class: 'muted', text: 'Optional prompts for the Deep Dive.' }));
    KC.EXTRA_PROMPTS[key].forEach(function (q) { p.appendChild(field(q.text, S.extra[q.id], function (v) { S.extra[q.id] = v; }, { multiline: true, rows: 3 })); });
    return p;
  }

  /* ============================================================ saving */
  function frac() { var i = scrIndex(S.step); if (S.completed) return 1; return i < 0 ? 0 : (i + inner(S.step)) / SCR.length; }
  function queueSave() { clearTimeout(saveTimer); saveTimer = setTimeout(flush, 400); }
  function flush() { clearTimeout(saveTimer); KCScorm.save(S, S.step, frac()); }

  /* How far through the current screen the learner is (0 to 1), for the stage bar */
  function inner(id) {
    var c = CFG(), n, tot;
    function board(k) { var b = (S.sort || {})[k] || {}; return b.total ? Math.min(1, (b.handled || 0) / b.total) : 0; }
    switch (id) {
      case 'start-1': return S.start.purpose ? 1 : 0;
      case 'start-2': return (S.start.situation ? 0.5 : 0) + (S.start.nudges.length ? 0.5 : 0);
      case 'start-3': return (S.start.clarity ? 0.5 : 0) + (S.start.horizon ? 0.5 : 0);
      case 'level': return S.level ? 1 : 0;
      case 'val-met': var rows = metRows(); if (!rows.length) return 0; return rows.filter(function (r) { return r.slot.met; }).length / rows.length;
      case 'dir-1': return (S.trans.from ? 1 : 0) / 3 + (S.trans.to ? 1 : 0) / 3 + (S.trans.goal ? 1 : 0) / 3;
      case 'dir-2': return (S.trans.achievement ? 0.5 : 0) + (S.trans.selfReal ? 0.5 : 0);
      case 'val-sort': return board('val');
      case 'val-A': return board('avoid');
      case 'val-duel': var D = S.duel; return D && D.pairs && D.pairs.length ? Math.min(1, D.choices.length / D.pairs.length) : 0;
      case 'str-deck': return board('str');
      case 'ctx': return board('ctx');
      case 'limits': return KC.LIMITS.filter(function (l) { return S.limits[l.id]; }).length / KC.LIMITS.length;
      case 'plan': return S.plan.steps.length ? 1 : 0;
      case 'sty-q': var qs = Sc.activeQuestions(S.level || 2); return qs.filter(function (q) { return S.pers[q.id]; }).length / qs.length;
      case 'paths-pick': return Math.min(1, S.paths.length / 3);
      case 'paths-rate': if (!S.paths.length) return 0; return Math.min(1, S.rateCard / S.paths.length);
      default: return 1;
    }
  }

  /* ========================================================= navigation */
  var motionOK = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function go(id) {
    S.step = id; var gi = scrIndex(id); if (gi > (S.max || 0)) S.max = gi; flush(); render();
    window.scrollTo(0, 0);
    try { app.focus({ preventScroll: true }); } catch (e) { app.focus(); }
  }
  function nav(prevId, nextId, o) {
    o = o || {};
    return h('div', { class: 'navrow' },
      prevId ? h('button', { class: 'btn', type: 'button', onclick: function () { go(prevId); } }, 'Back') : h('span'),
      h('div', { class: 'right' }, o.extra || null,
        nextId ? h('button', { class: 'btn primary', type: 'button', onclick: function () { if (o.beforeNext) o.beforeNext(); go(nextId); } }, o.nextLabel || 'Continue') : null));
  }
  function around() { var i = scrIndex(S.step); return { prev: i > 0 ? SCR[i - 1].id : 'welcome', next: i < SCR.length - 1 ? SCR[i + 1].id : null }; }
  function stdNav(o) { var a = around(); return nav(a.prev, a.next, o); }

  function takeMoment() {
    var st = KC.STAGES[stageIndex(SCR[scrIndex(S.step)].stage)];
    var ov = h('div', { class: 'pause-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'A pause' });
    var holder = h('span', { html: Kelle.markup(110, true) }); holder.firstChild.setAttribute('data-state', 'pause');
    var btn = h('button', { class: 'btn primary', type: 'button', onclick: function () { document.body.removeChild(ov); Kelle.play('breathe', 0); } }, 'I am ready to continue');
    ov.appendChild(holder.firstChild);
    ov.appendChild(h('div', { class: 'bubble' }, h('p', { text: 'Take your time. Have a look back over what you have written on this stop.' })));
    ov.appendChild(btn); document.body.appendChild(ov);
    btn.focus();
  }
  function momentBtn() { return h('button', { class: 'btn sunny', type: 'button', onclick: takeMoment }, 'Take a moment'); }

  /* ======================================================== KELLE LANE + ROUTE BAR
     Kelle floats in a lane beside the content and speaks. The route bar above the
     content is the journey map: eight stops on a winding road, with a small Kelle
     travelling along it. The header shows "Stop N of 8" and a thin progress bar. */
  function buildRail() {
    clear(rail);
    var av = h('span', { html: Kelle.markup(104, true) }).firstChild;
    var typed = h('span', { class: 'typed', 'aria-hidden': 'true' }), ghost = h('span', { class: 'ghost', 'aria-hidden': 'true' });
    var live = h('div', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
    var moreP = h('p'), det = h('details', null, h('summary', null, 'Tell me more'), moreP);
    var bubble = h('div', { class: 'bubble' }, h('p', { class: 'line' }, ghost, typed), det);
    rail.appendChild(av); rail.appendChild(bubble); rail.appendChild(live);

    clear(routebar);
    var line = h('i', { class: 'line', 'aria-hidden': 'true' }), fill = h('i', { class: 'fill', 'aria-hidden': 'true' });
    var ol = h('ol', { 'aria-label': 'The eight stops' });
    var rider = h('span', { class: 'rider', 'aria-hidden': 'true', html: Kelle.markup(36, true) });
    var road = h('div', { class: 'road' }, line, fill, ol, rider);
    routebar.appendChild(road);
    railRefs = { typed: typed, ghost: ghost, live: live, more: moreP, det: det, fill: fill, ol: ol, rider: rider };
  }

  function updateRail() {
    var cur = SCR[scrIndex(S.step)]; if (!cur) return;
    var si = stageIndex(cur.stage), st = KC.STAGES[si], scr = stageScreens(cur.stage), pos = scr.indexOf(cur), R = railRefs, N = KC.STAGES.length;
    var pill = document.getElementById('stoppill'), top = document.getElementById('topbar');
    pill.hidden = false; clear(pill); pill.appendChild(h('span', null, 'Stop ' + (si + 1) + ' of ' + N, h('span', { class: 'pn', text: ': ' + st.name }))); pill.style.background = 'var(--' + st.color + ')'; pill.setAttribute('aria-label', 'Stop ' + (si + 1) + ' of ' + N + ': ' + st.name + '. Open the journey menu to jump to another screen.');
    var w = Math.round(frac() * 100); top.hidden = false; top.setAttribute('aria-valuenow', w); top.setAttribute('aria-valuetext', 'Stop ' + (si + 1) + ' of ' + N + ', about ' + w + ' percent of the whole journey'); top.firstChild.style.width = w + '%';
    var cp = 0;
    scr.forEach(function (sc, i) { cp += i < pos ? 1 : (i === pos ? inner(sc.id) : 0); });
    cp = cp / scr.length;
    var eff = si >= N - 1 ? N - 1 : si + cp * 0.95, span = 100 - 2 * (50 / N), x = 50 / N + span * eff / (N - 1);
    R.fill.style.width = (span * eff / (N - 1)) + '%'; R.rider.style.left = x + '%';
    clear(R.ol);
    KC.STAGES.forEach(function (s, i) {
      var state = i < si ? 'done' : (i === si ? 'current' : 'todo');
      var reach = i !== si && stageReachable(i);
      var content = [h('span', { class: 'badge' }, icon(s.icon)), h('span', { class: 'nm', text: s.name })];
      var el = reach ? h('button', { class: 'stop', type: 'button', 'aria-label': s.name + (state === 'done' ? ', done. Go back to this stop.' : ', visited. Jump to this stop.'), onclick: function () { go(stageScreens(s.id)[0].id); } }, content)
                                : h('div', { class: 'stop', 'aria-current': state === 'current' ? 'step' : null, 'aria-label': s.name + (state === 'current' ? ', you are here' : ', still to come') }, content);
      R.ol.appendChild(h('li', { class: state + (reach && state === 'todo' ? ' open' : '') }, el));
    });
    journey.setAttribute('data-stage', cur.stage);
    updateMapBtn();
  }

  /* Kelle's line for a screen (adds the stop intro on the first screen of a stop) */
  function kelleLine(id) {
    var scr = SCR[scrIndex(id)], si = stageIndex(scr.stage), first = stageScreens(scr.stage)[0].id === id, line, more = '';
    if (scr.check) line = 'That is stop ' + (si + 1) + ' done. Here is what I noticed.';
    if (id === 'summary') { line = Voice.closing()[0]; more = Voice.closing()[1]; }
    else if (id === 'paths-pick') { line = Voice.pathsPick(purpose()); more = 'Courses, roles and ideas for working for yourself all count. You can add your own if you do not see it.'; }
    else { var v = Voice.screens[id]; line = v ? v.line : ''; more = v ? v.more : ''; }
    if (id === 'summary') { line = Voice.closing()[0]; more = Voice.closing()[1]; }
    return { line: line, more: more };
  }
  function kelleSpeak(id) {
    var k = kelleLine(id), R = railRefs;
    R.more.textContent = k.more; R.det.hidden = !k.more; R.det.open = false;
    Kelle.say(k.line);
  }

  /* ================================================================ VIEWS */
  /* ---- Welcome ---- */
  function viewWelcome() {
    var av = h('span', { html: Kelle.markup(88, true) }).firstChild;
    var typed = h('span', { class: 'typed', 'aria-hidden': 'true' }), ghost = h('span', { class: 'ghost', 'aria-hidden': 'true' }), live = h('div', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
    var kbox = h('div', { class: 'kbox' }, av, h('div', { class: 'bubble' }, h('p', { class: 'line' }, ghost, typed)), live);
    Kelle.bind(typed, live, ghost);
    var stops = h('ol', { class: 'stops', 'aria-label': 'The eight stops on the journey' });
    KC.STAGES.forEach(function (s) { stops.appendChild(h('li', null, h('span', { class: 'badge' }, icon(s.icon)), s.short)); });

    /* decorative route: example values on a winding path, landing one by one */
    var route = h('div', { class: 'route', 'aria-hidden': 'true', inert: '' });
    route.appendChild(h('span', { html: '<svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false"><path d="M8 92 C 30 70, 5 55, 30 45 S 70 52, 62 30 S 80 12, 94 8" fill="none" stroke="#1A2943" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="0.2 3" vector-effect="non-scaling-stroke"/></svg>' }).firstChild);
    var pos = [['Autonomy', 6, 62, 't-sun'], ['Adventure', 30, 72, 't-blush'], ['Time', 18, 36, 't-aqua'], ['Helping others', 50, 50, 't-lime'], ['Learning and growth', 8, 8, 't-day'],
               ['Fun', 64, 22, 't-glow'], ['Peace', 44, 2, 't-mint'], ['Your map', 52, 88, 't-white']];
    pos.forEach(function (p, i) {
      var t = tile(p[0], { cls: p[3], i: i }); t.style.left = p[1] + '%'; t.style.top = p[2] + '%'; t.style.animationDelay = (0.25 + i * 0.12) + 's'; t.classList.add('arr');
      route.appendChild(t);
    });
    var big = h('span', { html: Kelle.markup(150, true) }).firstChild; big.style.position = 'absolute'; big.style.right = '0'; big.style.bottom = '0';
    route.appendChild(big);

    var wrap = h('div', { class: 'screen hero' },
      h('div', null,
        h('h1', { text: 'Work out what you want from work, and where to find it.' }),
        kbox,
        h('div', { class: 'cta' }, h('button', { class: 'btn primary', type: 'button', onclick: function () { go(S.level ? S.step === 'welcome' ? 'start-1' : S.step : 'start-1'); } }, S.level ? 'Pick up where I left off' : 'Start the journey'),
          S.level ? h('button', { class: 'btn', type: 'button', onclick: function () { go('start-1'); } }, 'Start again from the top') : null),
        stops,
        h('p', { class: 'small notice', style: 'margin-top:24px', text: Voice.disclaimer }),
        h('p', { class: 'small muted', text: 'Your progress is saved in this browser on this device. Use Save progress for a backup file you can restore anywhere.' })),
      route);
    Kelle.say(Voice.welcome);
    return wrap;
  }

  /* ---- Starting point ---- */
  function viewStart1() {
    var wrap = h('div', { class: 'screen' }, head('What brings you here?', 'Choose the one that fits best today. It shapes the examples I show you, not the questions.'));
    wrap.appendChild(choiceRadios('purpose', 'What brings you here', KC.START.purposes, S.start.purpose, function (v) { S.start.purpose = v; updateRail(); }, 'two'));
    wrap.appendChild(stdNav());
    return wrap;
  }
  function viewStart2() {
    var wrap = h('div', { class: 'screen' }, head('Where are you now?', 'Pick the closest match, then up to three things that are nudging you.'));
    wrap.appendChild(panel('', h('h2', { text: 'Right now I am...' }), radios('situation', 'Where you are now', KC.START.situations, S.start.situation, function (v) { S.start.situation = v; Kelle.play('nod', 600); updateRail(); }, 'five')));
    var cloud = h('div', { class: 'cloud' }), count = h('p', { class: 'count', role: 'status', 'aria-live': 'polite' });
    function draw() {
      clear(cloud);
      KC.START.nudges.forEach(function (n, i) {
        var on = S.start.nudges.indexOf(n.id) >= 0, full = S.start.nudges.length >= 3 && !on;
        cloud.appendChild(tile(n.label, { i: i, pressed: on, disabled: full, key: n.id, onclick: function () {
          var ix = S.start.nudges.indexOf(n.id); if (ix >= 0) S.start.nudges.splice(ix, 1); else S.start.nudges.push(n.id);
          Kelle.play('nod', 600); queueSave(); draw(); updateRail(); var f = cloud.querySelector('[data-key="' + n.id + '"]'); if (f) f.focus();
        } }));
      });
      count.textContent = S.start.nudges.length + ' of 3 chosen';
    }
    draw();
    wrap.appendChild(panel('', h('h2', { text: 'What is nudging you?' }), count, cloud));
    wrap.appendChild(stdNav());
    return wrap;
  }
  function viewStart3() {
    var wrap = h('div', { class: 'screen' }, head('How clear do you feel?', 'Think about your direction right now. We will look at this again at the end.'));
    wrap.appendChild(panel('', h('h2', { text: 'How clear is your direction today?' }), radios('clarity', 'Clarity today', KC.START.clarity.map(function (c) { return { id: c.v, label: c.v, sub: c.label }; }), S.start.clarity, function (v) { S.start.clarity = Number(v); Kelle.play('nod', 600); updateRail(); }, 'five')));
    wrap.appendChild(panel('', h('h2', { text: 'When would you like to move?' }), radios('horizon', 'Your time horizon', KC.START.horizons, S.start.horizon, function (v) { S.start.horizon = v; Kelle.play('nod', 600); updateRail(); }, '')));
    wrap.appendChild(stdNav());
    return wrap;
  }
  function viewLevel() {
    var wrap = h('div', { class: 'screen' }, head('How long have you got?', 'Every level takes you the whole way round. A deeper level just asks more at each stop.'));
    var grid = h('div', { class: 'choices', role: 'group', 'aria-label': 'Choose a level' });
    KC.LEVELS.forEach(function (L, i) {
      var b = tile('', { cls: ['t-lime', 't-glow', 't-blush'][i], i: i, pressed: S.level === L.id });
      b.classList.add('big'); clear(b);
      b.appendChild(h('span', { class: 'tick' })); b.lastChild.appendChild(icon('check'));
      b.appendChild(h('span', null, 'Level ' + L.id + ': ' + L.name));
      b.appendChild(h('span', { class: 'sub', text: L.time }));
      b.appendChild(h('span', { class: 'sub', text: L.blurb }));
      b.addEventListener('click', function () { S.level = L.id; flush(); Kelle.play('nod', 600); go('val-sort'); });
      grid.appendChild(b);
    });
    wrap.appendChild(grid);
    var a = around(); wrap.appendChild(nav(a.prev, S.level ? a.next : null));
    return wrap;
  }

  /* ---- Values: tile picking ---- */
  function newSlot(name) { return { name: name, met: '', why: '', insight: '', action: '' }; }

  /* ---- Values: is it being met? ---- */
  function metRows() {
    var rows = [];
    KC.GROUPS.forEach(function (g) { if (CFG().rate.indexOf(g.id) >= 0) S.values[g.id].forEach(function (s, i) { rows.push({ g: g, slot: s, i: i }); }); });
    return rows;
  }
  var scoreEl;
  function updateScore() { if (!scoreEl) return; var hs = Sc.happiness(S); scoreEl.querySelector('b').textContent = Sc.show(hs.score); scoreEl.querySelector('.band').textContent = Sc.band(hs.score) ? ' ' + Sc.band(hs.score) : ''; }
  var SCORE_WORDS = 'Your happiness score is worked out from your own answers: how fully the values you called essential and important are showing up in your life today. It is a snapshot of today, not a verdict on you.';
  var TEXT_LABEL = { why: 'Why does it matter to you?', insight: 'What insight does this give you?', action: 'Action plan (if any)' };
  var TEXT_HINT = { why: 'e.g. what makes this matter', insight: 'e.g. something you notice', action: 'e.g. one small step' };
  function viewValMet() {
    var wrap = h('div', { class: 'screen' }, head('Are your values being met?', 'Choose the answer that fits your life right now. Rough is fine.'));
    scoreEl = h('div', { class: 'scorechip', role: 'status', 'aria-live': 'polite' }, h('span', null, 'Happiness score'), h('b', null, '-'), h('span', null, 'out of 10'), h('span', { class: 'band' }));
    wrap.appendChild(h('p', null, scoreEl)); wrap.appendChild(h('p', { class: 'small muted', text: SCORE_WORDS }));
    var rows = metRows();
    if (!rows.length) wrap.appendChild(panel('', h('p', { text: 'You have not chosen any values yet. Go back and pick a few first.' }), h('button', { class: 'btn', type: 'button', onclick: function () { go('val-sort'); } }, 'Back to the value cards')));
    var grid = h('div', { class: 'grid2' });
    rows.forEach(function (r) {
      var s = r.slot, g = r.g, q = g.id === 'A' ? 'Is this showing up in your life right now?' : 'Is this being met in your life right now?';
      var card = panel('vcard stack', h('h3', null, s.name, h('span', { class: 'gtag', text: g.short })),
        h('div', null, h('span', { class: 'lbl', text: q }), radios('met_' + g.id + r.i, q + ' ' + s.name, KC.MET, s.met, function (v) { s.met = v; Kelle.play('nod', 600); updateScore(); updateRail(); })));
      (CFG().text[g.id] || []).forEach(function (k) { card.appendChild(field(TEXT_LABEL[k], s[k], function (v) { s[k] = v; }, { multiline: true, rows: 2, placeholder: TEXT_HINT[k] })); });
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    var ex = extras('values'); if (ex) wrap.appendChild(ex);
    wrap.appendChild(stdNav()); updateScore();
    return wrap;
  }

  /* ====================================================================== BOARDS
     Place-and-see screens. One card at a time sits in "your hand". Drag it onto a box, or tap a box.
     The next card appears by itself. Everything also works from the keyboard: Tab to a box and press Enter.
     Three screens share viewSort() (values, things to avoid, what you need from work); strengths use viewGrid().
     To change what a screen sorts, edit its config function (valuesCfg, avoidCfg, needsCfg) below.
     Deck sizes per level are in the size() of each config: [Quick Scan, Standard, Deep Dive]. "Show me more cards" adds 8 more. */
  var dropFn = null, justDragged = false;
  function sortSt(key) { S.sort = S.sort || {}; var s = S.sort[key] = S.sort[key] || {}; s.skip = s.skip || []; s.more = s.more || 0; s.moving = s.moving || ''; return s; }
  function spread(list, n) { if (n >= list.length) return list.slice(); var out = []; for (var k = 0; k < n; k++) out.push(list[Math.floor(k * list.length / n)]); return out; }
  function lvPick(arr) { return arr[Math.min(2, Math.max(0, (S.level || 2) - 1))]; }

  /* Pointer drag for any element with data-drag="<card id>". Drops are handled by the active board (dropFn). Installed once. */
  function installDrag() {
    document.addEventListener('pointerdown', function (ev) {
      var src = ev.target.closest && ev.target.closest('[data-drag]');
      if (!src || (ev.button && ev.button !== 0) || !dropFn) return;
      var id = src.getAttribute('data-drag'), sx = ev.clientX, sy = ev.clientY, moved = false, ghost = null;
      function over(e) {
        var el = document.elementFromPoint(e.clientX, e.clientY), c = el && el.closest && el.closest('.bd-cell');
        document.querySelectorAll('.bd-cell.over').forEach(function (x) { x.classList.remove('over'); });
        if (c) c.classList.add('over'); return c;
      }
      function move(e) {
        if (!moved && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) < 8) return;
        if (!moved) { moved = true; ghost = src.cloneNode(true); ghost.removeAttribute('id'); ghost.classList.add('bd-drag'); ghost.style.width = src.offsetWidth + 'px'; document.body.appendChild(ghost); document.body.classList.add('dragging'); src.classList.add('lifted'); }
        ghost.style.left = (e.clientX - 30) + 'px'; ghost.style.top = (e.clientY - 24) + 'px'; over(e);
      }
      function up(e) {
        document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
        if (!moved) return;
        var c = over(e); if (ghost) ghost.remove(); document.body.classList.remove('dragging'); src.classList.remove('lifted');
        document.querySelectorAll('.bd-cell.over').forEach(function (x) { x.classList.remove('over'); });
        justDragged = true; setTimeout(function () { justDragged = false; }, 60);
        if (c && dropFn) dropFn(id, c);
      }
      document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    });
  }

  /* ---- generic sort board ---- */
  function viewSort(cfg) {
    var st = sortSt(cfg.key); st.short = st.short || [];
    var top = h('div'), wrap = h('div', { class: 'screen' }, top), host = h('div');
    function isShort(id) { return st.short.indexOf(id) >= 0; }
    /* the deck for sorting = what the learner shortlisted on the spread, plus own cards and anything already placed */
    function cards() { return cfg.custom().concat(cfg.base().filter(function (c) { return isShort(c.id) || cfg.binOf(c.id); })); }
    /* Step 1, the spread: every card at once, tap the ones that speak to you. No limit here. The boxes' limits do the narrowing in step 2. */
    function drawPick(focusKey) {
      clear(host); var all = cfg.custom().concat(cfg.base());
      var chosen = all.filter(function (c) { return isShort(c.id) || cfg.binOf(c.id); }), n = chosen.length;
      host.appendChild(panel('pickbar', h('p', { class: 'count', role: 'status', 'aria-live': 'polite', text: n + ' chosen. ' + cfg.capText() }),
        h('div', { class: 'bd-btns' },
          h('button', { class: 'btn primary', type: 'button', disabled: n ? null : 'disabled', onclick: function () { st.phase = 'sort'; queueSave(); Kelle.say('Now sort them. Drag each card into a box, or tap a box.'); draw(true); } }, n ? 'Next: sort my ' + n + ' choices' : 'Choose some cards first'),
          n ? h('button', { class: 'btn small', type: 'button', onclick: function () { chosen.forEach(function (c) { if (cfg.binOf(c.id)) cfg.take(c.id); }); st.short = []; st.skip = []; queueSave(); drawPick(); } }, 'Clear my choices') : null)));
      var groups = {}, order = [];
      all.forEach(function (c) { var g = c.tag || ''; if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push(c); });
      var k = 0;
      order.forEach(function (g) {
        var cloud = h('div', { class: 'cloud', role: 'group', 'aria-label': g || cfg.title });
        groups[g].forEach(function (c) {
          var on = isShort(c.id) || !!cfg.binOf(c.id);
          cloud.appendChild(tile(c.title, { i: k++, pressed: on, key: c.id, onclick: function () {
            if (on) { st.short = st.short.filter(function (x) { return x !== c.id; }); if (cfg.binOf(c.id)) cfg.take(c.id); } else st.short.push(c.id);
            Kelle.play('nod', 400); queueSave(); drawPick(c.id); } }));
        });
        host.appendChild(h('div', { class: 'cloud-group' }, g ? h('h2', { text: g }) : null, cloud));
      });
      if (cfg.own) {
        var oid = nid(), oin = h('input', { id: oid, type: 'text', autocomplete: 'off', placeholder: cfg.own.placeholder });
        function add() { var v = oin.value.trim(); if (!v) return; if (cfg.own.add(v)) { st.short.push(v); queueSave(); Kelle.say('Added to your choices.'); drawPick(v); } else Kelle.say('That one is already there.'); }
        oin.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } });
        host.appendChild(h('div', { class: 'cloud-group' }, h('h2', { text: 'Something missing?' }), h('div', { class: 'addrow' }, h('div', null, h('label', { for: oid, text: cfg.own.label }), oin), h('button', { class: 'btn small', type: 'button', onclick: add }, 'Add it'))));
      }
      updateRail();
      if (focusKey) { var f = host.querySelector('[data-key="' + (window.CSS && CSS.escape ? CSS.escape(focusKey) : focusKey) + '"]'); if (f) f.focus(); }
    }
    function find(list, id) { return list.filter(function (c) { return c.id === id; })[0]; }
    function place(id, bin, list) {
      var c = find(list, id), b = cfg.bins.filter(function (x) { return x.id === bin; })[0];
      cfg.put(id, bin); st.moving = ''; st.skip = st.skip.filter(function (x) { return x !== id; });
      Kelle.play('nod', 600); queueSave();
      Kelle.say(cfg.said ? cfg.said(c, b) : (c.title + ' goes in ' + b.label + '.'));
      draw(true);
    }
    function draw(focusCard) {
      if (!st.phase && cfg.base().some(function (c) { return cfg.binOf(c.id); })) st.phase = 'sort';      // restored progress goes straight to sorting
      clear(top); add(top, head(cfg.title, st.phase === 'sort' ? cfg.lede : cfg.pickLede));
      if (st.phase !== 'sort') { drawPick(); return; }
      clear(host); var list = cards(), moving = st.moving && find(list, st.moving) ? st.moving : '';
      if (!moving) st.moving = '';
      var placed = list.filter(function (c) { return cfg.binOf(c.id); }), skipped = list.filter(function (c) { return !cfg.binOf(c.id) && st.skip.indexOf(c.id) >= 0; });
      var cur = moving ? find(list, moving) : (list.filter(function (c) { return !cfg.binOf(c.id) && st.skip.indexOf(c.id) < 0; })[0] || null);
      var stuck = !moving && cfg.allFull();
      var handled = placed.length + skipped.length; st.handled = handled; st.total = list.length;
      var hand;
      if (cur && !stuck) {
        hand = h('div', { class: 'bd-hand' }, h('p', { class: 'bd-lab', text: moving ? 'Moving this card' : 'Card ' + (handled + 1) + ' of ' + list.length }),
          h('div', { class: 'bd-card', id: 'curcard', tabindex: '-1', 'data-drag': cur.id },
            h('span', { class: 'grip', 'aria-hidden': 'true', text: '⠿' }), cur.tag ? h('span', { class: 'bd-tag', text: cur.tag }) : null, h('span', { class: 'bd-t', text: cur.title }), cur.desc ? h('span', { class: 'bd-d', text: cur.desc }) : null),
          h('p', { class: 'bd-how' }, h('strong', { text: 'Drag the card ' }), 'onto a box, ', h('strong', { text: 'or tap a box. ' }), 'The next card appears by itself.'),
          h('div', { class: 'bd-btns' },
            moving ? h('button', { class: 'btn small', type: 'button', onclick: function () { st.moving = ''; draw(true); } }, 'Cancel move')
                   : h('button', { class: 'btn small', type: 'button', onclick: function () { st.skip.push(cur.id); queueSave(); Kelle.say('Set aside. You can bring it back later.'); draw(true); } }, cfg.skipLabel || 'Not for me, set aside'),
            moving ? null : h('button', { class: 'btn small', type: 'button', onclick: function () { st.phase = ''; queueSave(); draw(true); } }, 'Back to the full list')));
      } else {
        hand = h('div', { class: 'bd-hand done' }, h('p', { class: 'bd-lab', id: 'handlab', tabindex: '-1', text: stuck ? cfg.fullText : 'That is the last card.' }),
          h('p', { class: 'bd-how', text: placed.length + ' placed' + (skipped.length ? ', ' + skipped.length + ' skipped' : '') + '. You can still move or remove any card using the list below the boxes.' }),
          h('div', { class: 'bd-btns' },
            h('button', { class: 'btn primary', type: 'button', onclick: function () { go(around().next); } }, 'Continue'),
            h('button', { class: 'btn small', type: 'button', onclick: function () { st.phase = ''; queueSave(); draw(true); } }, 'Change my shortlist'),
            skipped.length ? h('button', { class: 'btn small', type: 'button', onclick: function () { st.skip = []; draw(true); } }, 'Look at the ' + skipped.length + ' I skipped') : null));
      }
      if (cfg.own) {
        var oid = nid(), oin = h('input', { id: oid, type: 'text', autocomplete: 'off', placeholder: cfg.own.placeholder });
        function add() { var v = oin.value.trim(); if (!v) return; if (cfg.own.add(v)) { st.skip = st.skip.filter(function (x) { return x !== v; }); queueSave(); Kelle.say('Added. It is the next card.'); draw(true); } else { Kelle.say('That one is already on a card.'); } }
        oin.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } });
        hand.appendChild(h('details', { class: 'bd-own' }, h('summary', { text: cfg.own.label }), h('div', { class: 'addrow' }, h('div', null, h('label', { for: oid, text: 'Your own' }), oin), h('button', { class: 'btn small', type: 'button', onclick: add }, 'Add it'))));
      }
      var bins = h('div', { class: 'bd-bins n' + cfg.bins.length, role: 'group', 'aria-label': cfg.binsLabel });
      cfg.bins.forEach(function (b) {
        var items = placed.filter(function (c) { return cfg.binOf(c.id) === b.id; }), full = cfg.full(b.id, moving), ready = !!cur && !stuck && !full;
        var label = b.label + '. ' + b.desc + '. ' + cfg.countText(b.id) + (items.length ? ': ' + items.map(function (x) { return x.title; }).join(', ') : '') + (cur && !stuck ? (full ? '. Full. Move one out first.' : '. Press to place ' + cur.title + ' here.') : '.');
        var c = h('button', { type: 'button', class: 'bd-cell bin-' + b.id + (ready ? ' ready' : '') + (full ? ' full' : ''), 'data-bin': b.id, 'aria-label': label, 'aria-disabled': String(!ready),
          onclick: function () { if (justDragged || !cur || stuck) return; if (full) { Kelle.say(b.label + ' is full. Move one out first, from the list below the boxes.'); return; } place(cur.id, b.id, list); } },
          h('span', { class: 'zn', text: b.label }), h('span', { class: 'zs', text: b.desc }), h('span', { class: 'bd-count', text: cfg.countText(b.id) }),
          ready ? h('span', { class: 'dropme', 'aria-hidden': 'true', text: 'Drop here' }) : null,
          h('span', { class: 'in', 'aria-hidden': 'true' }, items.map(function (x) { return h('span', { class: 'bd-mini', 'data-drag': x.id, text: x.title }); })));
        bins.appendChild(c);
      });
      dropFn = function (id, el) { var bin = el.getAttribute('data-bin'); if (!bin) return; if (cfg.full(bin, id)) { Kelle.say('That box is full. Move one out first.'); draw(true); return; } place(id, bin, list); };
      host.appendChild(h('div', { class: 'bd-wrap' }, hand, bins));
      if (placed.length) {
        var det = h('details', { class: 'bd-placed' }, h('summary', { text: 'Cards you have placed (' + placed.length + '). Move or remove one' })), ul = h('ul', { class: 'bd-list' });
        placed.forEach(function (c) {
          var b = cfg.bins.filter(function (x) { return x.id === cfg.binOf(c.id); })[0];
          ul.appendChild(h('li', null, h('span', { class: 'bd-pt', text: c.title + ' (' + b.label + ')' }),
            h('button', { class: 'btn small', type: 'button', 'aria-label': 'Move ' + c.title, onclick: function () { st.moving = c.id; Kelle.say('Pick a new box for ' + c.title + '.'); draw(true); } }, 'Move'),
            h('button', { class: 'btn small', type: 'button', 'aria-label': 'Remove ' + c.title + ' from ' + b.label, onclick: function () { cfg.take(c.id); queueSave(); Kelle.say(c.title + ' is back in the deck.'); draw(true); } }, 'Remove')));
        });
        det.appendChild(ul); host.appendChild(det);
      }
      updateRail();
      if (focusCard) { var f = document.getElementById('curcard'); if (f) f.focus({ preventScroll: true }); else { var hl = document.getElementById('handlab'); if (hl) hl.focus(); } }
    }
    draw(false);
    wrap.appendChild(host); wrap.appendChild(stdNav());
    return wrap;
  }

  var BIN_DESC = { E: 'Could not do without it', I: 'Matters a lot to you', N: 'A bonus, not a must', NI: 'Matters least to you', A: 'You would rather steer clear' };
  function takeValue(name) { KC.GROUPS.forEach(function (g) { S.values[g.id] = S.values[g.id].filter(function (s) { return s.name !== name; }); }); }
  function valueSlot(name) { for (var i = 0; i < KC.GROUPS.length; i++) { var s = S.values[KC.GROUPS[i].id].filter(function (x) { return x.name === name; })[0]; if (s) return s; } return null; }
  function valueGroup(name) { for (var i = 0; i < KC.GROUPS.length; i++) if (S.values[KC.GROUPS[i].id].some(function (x) { return x.name === name; })) return KC.GROUPS[i].id; return ''; }
  function valueCards(names) { return names.map(function (n) { return { id: n, title: n }; }); }

  function valuesCfg() {
    var cap = CFG().picks, ids = ['E', 'I', 'N', 'NI'];
    return { key: 'val', title: 'What matters to you in your work?',
      lede: 'One value at a time. Place each in the box that fits, or skip it. Go with your gut. You can move anything later.',
      pickLede: (window.KC_EMBED && KC_EMBED.v.length ? 'The values you chose earlier are already picked. Change anything. ' : '') + 'Here is every value on one page. Tap any that speak to you, as many as you like. Next you will sort them into boxes, and the boxes have limited room, so that is where you narrow down.',
      capText: function () { return 'The boxes hold ' + ids.reduce(function (n, g) { return n + cap[g]; }, 0) + ' in total, so choose a few more than that and narrow down next.'; },
      binsLabel: 'Boxes for your values',
      bins: ids.map(function (id) { var g = KC.GROUPS.filter(function (x) { return x.id === id; })[0]; return { id: id, label: g.name, desc: BIN_DESC[id] }; }),
      size: function () { return lvPick([16, 26, 999]); },
      base: function () { return valueCards(KC.VALUES); }, custom: function () { return valueCards(S.customValues); },
      binOf: function (id) { var g = valueGroup(id); return g && g !== 'A' ? g : ''; },
      put: function (id, g) { var s = valueSlot(id) || newSlot(id); takeValue(id); S.values[g].push(s); },
      take: takeValue,
      full: function (g, mv) { return S.values[g].length >= cap[g] && valueGroup(mv) !== g; },
      countText: function (g) { return S.values[g].length + ' of ' + cap[g]; },
      allFull: function () { return ids.every(function (g) { return S.values[g].length >= cap[g]; }); },
      fullText: 'Every box is full.',
      own: { label: 'Missing a value? Add your own', placeholder: 'e.g. a value that is not on the cards', add: function (v) { if (KC.VALUES.concat(S.customValues).indexOf(v) >= 0) return false; S.customValues.push(v); return true; } },
      said: function (c, b) { return c.title + ' goes in ' + b.label + '. ' + valueCount() + ' placed so far.'; } };
  }
  function valueCount() { return ['E', 'I', 'N', 'NI'].reduce(function (n, g) { return n + S.values[g].length; }, 0); }
  function avoidCfg() {
    var cap = CFG().picks.A;
    return { key: 'avoid', title: 'What do you want to steer clear of?',
      lede: 'These are things people would rather not have in their work. Place the ones you would like to avoid. Skip the rest.',
      pickLede: 'Here is everything people often want to steer clear of. Tap anything you would rather avoid. Next you will narrow it to your top few.',
      capText: function () { return 'Your avoid box holds ' + cap + ', so choose a few more than that and narrow down next.'; },
      binsLabel: 'Box for things to avoid',
      bins: [{ id: 'A', label: 'Steer clear of', desc: BIN_DESC.A }], skipLabel: 'Not a worry, set aside',
      size: function () { return lvPick([10, 16, 999]); },
      base: function () { return valueCards(KC.VALUES_AVOID.concat(KC.VALUES_AMBIG)); }, custom: function () { return valueCards(S.customAvoid); },
      binOf: function (id) { return valueGroup(id) === 'A' ? 'A' : ''; },
      put: function (id) { var s = valueSlot(id) || newSlot(id); takeValue(id); S.values.A.push(s); },
      take: takeValue,
      full: function (g, mv) { return S.values.A.length >= cap && valueGroup(mv) !== 'A'; },
      countText: function () { return S.values.A.length + ' of ' + cap; },
      allFull: function () { return S.values.A.length >= cap; }, fullText: 'Your avoid box is full.',
      own: { label: 'Something else to avoid? Add your own', placeholder: 'e.g. something not on the cards', add: function (v) { if (KC.VALUES_AVOID.concat(KC.VALUES_AMBIG, S.customAvoid).indexOf(v) >= 0) return false; S.customAvoid.push(v); return true; } },
      said: function (c) { return c.title + ' is on your avoid list.'; } };
  }
  var IMP_DESC = { E: 'You would not take the work without it', I: 'Matters a lot, with some give', N: 'A bonus if it is there', A: 'You want to avoid this' };
  function needsCfg() {
    var cap = CFG().ctxMax;
    function placedCount() { return S.ctx.filter(function (c) { return c.text && c.imp; }).length; }
    function row(id) { return S.ctx.filter(function (c) { return c.text === id; })[0]; }
    return { key: 'ctx', title: 'What do you need from the work?',
      lede: 'One need at a time. Say how much each one matters by placing it in a box. You have room for ' + cap + ' at this level.',
      pickLede: 'Here is every need on one page. Tap any that matter to you. Next you will say how much each one matters, and you have room for ' + cap + ' at this level.',
      capText: function () { return 'You have room for ' + cap + ' in total, so choose a few more than that and narrow down next.'; },
      binsLabel: 'Boxes for what you need',
      bins: KC.IMPORTANCE.map(function (im) { return { id: im.id, label: im.label, desc: IMP_DESC[im.id] }; }),
      size: function () { return lvPick([14, 22, 999]); },
      base: function () { var out = []; KC.CTX_GROUPS.forEach(function (g) { if (g.only && g.only.indexOf(purpose()) < 0) return; g.items.forEach(function (t) { out.push({ id: t, title: t, tag: g.name }); }); }); return out; },
      custom: function () { return (S.customCtx || []).map(function (t) { return { id: t, title: t, tag: 'Your own' }; }); },
      binOf: function (id) { var r = row(id); return r && r.imp ? r.imp : ''; },
      put: function (id, imp) { var r = row(id); if (r) r.imp = imp; else S.ctx.push({ text: id, imp: imp }); },
      take: function (id) { S.ctx = S.ctx.filter(function (c) { return c.text !== id; }); },
      full: function (imp, mv) { return placedCount() >= cap && !(mv && row(mv) && row(mv).imp); },
      countText: function (imp) { return S.ctx.filter(function (c) { return c.imp === imp; }).length + ' here'; },
      allFull: function () { return placedCount() >= cap; }, fullText: 'You have placed ' + cap + ', the most for this level.',
      own: { label: 'Missing a need? Add your own', placeholder: 'e.g. something not on the cards', add: function (v) { S.customCtx = S.customCtx || []; var all = S.customCtx.concat(S.ctx.map(function (c) { return c.text; })); if (all.indexOf(v) >= 0) return false; S.customCtx.push(v); return true; } },
      said: function (c, b) { return c.title + ': ' + b.label.toLowerCase() + '. ' + placedCount() + ' of ' + cap + ' placed.'; } };
  }
  function viewValSort() { return viewSort(valuesCfg()); }
  function viewValAvoid() { return viewSort(avoidCfg()); }
  function viewCtx() { return viewSort(needsCfg()); }

  /* ---- Strengths: interest x skill grid. Rows are interest (3 high at the top), columns are skill (1 low to 3 high).
         Answers are stored as S.strengths[id] = {i, s}, exactly as before, so Sc.classify and all scoring are unchanged. ---- */
  var ILAB = { 3: 'I love it', 2: 'I like it', 1: 'Not for me' };
  var SLAB = { 1: 'still learning', 2: 'getting there', 3: 'strong' };
  var GDESC = { '3,1': 'Love it, still learning', '3,2': 'Love it, getting there', '3,3': 'Love it and strong at it', '2,1': 'Like it, still learning', '2,2': 'Somewhere in the middle', '2,3': 'Strong, but it does not light you up',
                '1,1': 'Neither drawn to it nor skilled', '1,2': 'Not for you, some skill', '1,3': 'Strong, but not for you' };
  function gridZone(i, s) {
    if (i === 3 && s === 3) return { z: 'key', n: 'Your sweet spot' };
    if (i === 3) return { z: 'grow', n: 'Worth growing' };
    if (s === 3) return { z: 'ease', n: 'Good at, less drawn to' };
    if (i === 1 && s === 1) return { z: 'avoid', n: 'Leave out' };
    return { z: 'mid', n: 'In between' };
  }
  function viewGrid() {
    var st = sortSt('str'), items = deckItems(), wrap = h('div', { class: 'screen' }, head('Where do your strengths sit?', 'One activity at a time. Place each where it fits on the grid: how much you enjoy it, and how good you feel at it.'));
    var host = h('div');
    function rated(id) { var r = S.strengths[id]; return r && r.i && r.s ? r : null; }
    function place(it, i, s) {
      S.strengths[it.a.id] = { i: i, s: s }; st.moving = ''; st.skip = st.skip.filter(function (x) { return x !== it.a.id; });
      var z = gridZone(i, s); Kelle.play('nod', 600); queueSave();
      Kelle.say(z.z === 'key' ? it.a.title + ' is in your sweet spot. Next card.' : it.a.title + ' placed. Next card.'); draw(true);
    }
    function draw(focusCard) {
      clear(host);
      var moving = st.moving && items.filter(function (x) { return x.a.id === st.moving; })[0], placed = items.filter(function (x) { return rated(x.a.id); }), skipped = items.filter(function (x) { return !rated(x.a.id) && st.skip.indexOf(x.a.id) >= 0; });
      var cur = moving || items.filter(function (x) { return !rated(x.a.id) && st.skip.indexOf(x.a.id) < 0; })[0] || null;
      var handled = placed.length + skipped.length; st.handled = handled; st.total = items.length;
      var hand;
      if (cur) {
        hand = h('div', { class: 'bd-hand' }, h('p', { class: 'bd-lab', text: moving ? 'Moving this card' : 'Card ' + (handled + 1) + ' of ' + items.length }),
          h('div', { class: 'bd-card', id: 'curcard', tabindex: '-1', 'data-drag': cur.a.id },
            h('span', { class: 'grip', 'aria-hidden': 'true', text: '⠿' }), h('span', { class: 'bd-tag cat-c-' + cur.cat.color, text: cur.cat.name }), h('span', { class: 'bd-t', text: cur.a.title }), cur.a.desc ? h('span', { class: 'bd-d', text: cur.a.desc }) : null),
          h('p', { class: 'bd-how' }, h('strong', { text: 'Drag the card ' }), 'onto a square, ', h('strong', { text: 'or tap a square. ' }), 'The next card appears by itself.'),
          h('div', { class: 'bd-btns' }, moving ? h('button', { class: 'btn small', type: 'button', onclick: function () { st.moving = ''; draw(true); } }, 'Cancel move')
                                               : h('button', { class: 'btn small', type: 'button', onclick: function () { st.skip.push(cur.a.id); queueSave(); Kelle.say('Set aside. Not every card applies.'); draw(true); } }, 'Does not apply, set aside')));
      } else {
        hand = h('div', { class: 'bd-hand done' }, h('p', { class: 'bd-lab', id: 'handlab', tabindex: '-1', text: 'That is the last card.' }),
          h('p', { class: 'bd-how', text: placed.length + ' placed' + (skipped.length ? ', ' + skipped.length + ' skipped' : '') + '. You can still move any card using the list below the grid.' }),
          h('div', { class: 'bd-btns' }, h('button', { class: 'btn primary', type: 'button', onclick: function () { go(around().next); } }, 'Continue'),
            skipped.length ? h('button', { class: 'btn small', type: 'button', onclick: function () { st.skip = []; draw(true); } }, 'Look at the ' + skipped.length + ' I skipped') : null));
      }
      var grid = h('div', { class: 'bd-grid', role: 'group', 'aria-label': 'Interest and skill grid. Press a square to place the current card.' });
      grid.appendChild(h('div', { class: 'bd-axis y', 'aria-hidden': 'true', style: 'grid-row:1 / span 3;grid-column:1', text: 'More interest →' }));
      [3, 2, 1].forEach(function (i) {
        [1, 2, 3].forEach(function (s) {
          var z = gridZone(i, s), here = placed.filter(function (x) { var r = S.strengths[x.a.id]; return r.i === i && r.s === s; }), ready = !!cur;
          var label = z.n + '. ' + ILAB[i] + ', ' + SLAB[s] + ' skill. ' + here.length + ' placed' + (here.length ? ': ' + here.map(function (x) { return x.a.title; }).join(', ') : '') + (ready ? '. Press to place ' + cur.a.title + ' here.' : '.');
          grid.appendChild(h('button', { type: 'button', class: 'bd-cell zone-' + z.z + (ready ? ' ready' : ''), 'data-i': i, 'data-s': s, 'aria-label': label, 'aria-disabled': String(!ready), onclick: function () { if (!justDragged && cur) place(cur, i, s); } },
            h('span', { class: 'zn', text: z.n }), h('span', { class: 'zs', text: GDESC[i + ',' + s] }), ready ? h('span', { class: 'dropme', 'aria-hidden': 'true', text: 'Drop here' }) : null,
            h('span', { class: 'in', 'aria-hidden': 'true' }, here.map(function (x) { return h('span', { class: 'bd-mini', 'data-drag': x.a.id, text: x.a.title }); }))));
        });
      });
      grid.appendChild(h('div', { class: 'bd-axis x', 'aria-hidden': 'true', style: 'grid-column:2 / span 3', text: 'More skill →' }));
      dropFn = function (id, el) { var i = +el.getAttribute('data-i'), s = +el.getAttribute('data-s'); if (!i) return; var it = items.filter(function (x) { return x.a.id === id; })[0]; if (it) place(it, i, s); };
      host.appendChild(h('div', { class: 'bd-wrap grid' }, hand, grid));
      if (placed.length) {
        var det = h('details', { class: 'bd-placed' }, h('summary', { text: 'Cards you have placed (' + placed.length + '). Move or remove one' })), ul = h('ul', { class: 'bd-list' });
        placed.forEach(function (x) {
          var r = S.strengths[x.a.id];
          ul.appendChild(h('li', null, h('span', { class: 'bd-pt', text: x.a.title + ' (' + gridZone(r.i, r.s).n + ')' }),
            h('button', { class: 'btn small', type: 'button', 'aria-label': 'Move ' + x.a.title, onclick: function () { st.moving = x.a.id; Kelle.say('Pick a new square for ' + x.a.title + '.'); draw(true); } }, 'Move'),
            h('button', { class: 'btn small', type: 'button', 'aria-label': 'Remove ' + x.a.title, onclick: function () { delete S.strengths[x.a.id]; queueSave(); draw(true); } }, 'Remove')));
        });
        det.appendChild(ul); host.appendChild(det);
      }
      updateRail();
      if (focusCard) { var f = document.getElementById('curcard'); if (f) f.focus({ preventScroll: true }); else { var hl = document.getElementById('handlab'); if (hl) hl.focus(); } }
    }
    draw(false);
    wrap.appendChild(host); wrap.appendChild(stdNav());
    return wrap;
  }

  /* ---- Value duels: your essential and important values, two at a time. Wins decide the order shown on your map.
         Change the number of values with DUEL_MAX. Choices are stored as S.duel.choices (0 = left, 1 = right, 2 = both the same). ---- */
  var DUEL_MAX = 8;
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function duelNames(st) { return (st || S).values.E.concat((st || S).values.I).map(function (x) { return x.name; }).slice(0, DUEL_MAX); }
  function duelPairs(L) {
    var n = L.length, seen = {}, pairs = [];
    function add(i, j) { if (i === j) return; var k = Math.min(i, j) + '-' + Math.max(i, j); if (seen[k]) return; seen[k] = 1; pairs.push([L[i], L[j]]); }
    for (var i = 0; i < n; i++) add(i, (i + 1) % n);
    for (var j = 0; j < Math.floor(n / 2); j++) add(j, j + Math.floor(n / 2));
    var step = [3, 5, 7].filter(function (s) { return gcd(s, pairs.length) === 1; })[0] || 1, out = [];
    for (var k = 0; k < pairs.length; k++) out.push(pairs[(k * step) % pairs.length]);
    return out;
  }
  function duelWins(st) {
    var D = st.duel || {}, w = {}; (D.pairs || []).forEach(function (p, i) { var c = (D.choices || [])[i]; if (c === undefined) return; if (c === 2) { w[p[0]] = (w[p[0]] || 0) + .5; w[p[1]] = (w[p[1]] || 0) + .5; } else w[p[c]] = (w[p[c]] || 0) + 1; });
    return w;
  }
  function duelDone(st) { var D = st.duel || {}; return !!(D.pairs && D.pairs.length && (D.choices || []).length >= D.pairs.length && D.sig === duelNames(st).join('|')); }
  function rankByDuel(names, st) { var w = duelWins(st), ok = duelDone(st); if (!ok) return names.slice(); return names.slice().sort(function (a, b) { return (w[b] || 0) - (w[a] || 0) || names.indexOf(a) - names.indexOf(b); }); }
  function stoneList(names, cls) {
    var n = names.length, ul = h('ul', { class: 'stones', 'aria-label': 'Your values, strongest first' });
    names.forEach(function (v, r) { var sz = r < Math.ceil(n / 4) ? 's3' : (r < Math.ceil(n / 2) ? 's2' : (r < Math.ceil(3 * n / 4) ? 's1' : 's0')); ul.appendChild(h('li', { class: 'stone ' + sz + (cls ? ' ' + cls : '') }, h('span', { text: v }), h('span', { class: 'sr-only', text: ', number ' + (r + 1) + ' of ' + n }))); });
    return ul;
  }
  function viewDuel() {
    var L = duelNames(), sig = L.join('|'), D = S.duel = S.duel || { sig: '', pairs: [], choices: [] };
    var wrap = h('div', { class: 'screen' }, head('Which matters more, right now?', 'Two of your values at a time. Press the one that matters more to you at the moment. Go with your gut.'));
    if (L.length < 3) {
      wrap.appendChild(panel('', h('p', { text: 'The duels need at least three values in your Essential or Important boxes. Go back and place a few more, or carry on without them.' }), h('button', { class: 'btn', type: 'button', onclick: function () { go('val-sort'); } }, 'Back to the value cards')));
      wrap.appendChild(stdNav({ nextLabel: 'Skip the duels' })); return wrap;
    }
    if (D.sig !== sig) { D.sig = sig; D.pairs = duelPairs(L); D.choices = []; }
    var host = h('div'); wrap.appendChild(host);
    function choose(c) { D.choices.push(c); queueSave(); Kelle.play('nod', 500); draw(true); }
    function draw(focus) {
      clear(host); var i = D.choices.length, n = D.pairs.length;
      host.appendChild(h('div', { class: 'bd-prog', role: 'progressbar', 'aria-label': 'Duels completed', 'aria-valuemin': 0, 'aria-valuemax': n, 'aria-valuenow': i }, h('i', { style: 'width:' + (i / n * 100) + '%' })));
      if (i >= n) {
        Kelle.say('That is your order for today. It can shift, and that is fine.');
        host.appendChild(h('p', { class: 'lede', text: 'Done. The bigger the stone, the more it mattered in your choices.' }));
        host.appendChild(stoneList(rankByDuel(L, S)));
        host.appendChild(h('div', { class: 'bd-btns' }, h('button', { class: 'btn small', type: 'button', onclick: function () { D.choices = []; draw(true); } }, 'Do the duels again')));
        updateRail(); return;
      }
      var p = D.pairs[i];
      host.appendChild(h('p', { class: 'small muted', text: 'Duel ' + (i + 1) + ' of ' + n }));
      var left = h('button', { class: 'bd-duel a', type: 'button', onclick: function () { choose(0); } }, h('span', { text: p[0] }), h('small', { text: 'matters more' })),
          right = h('button', { class: 'bd-duel b', type: 'button', onclick: function () { choose(1); } }, h('span', { text: p[1] }), h('small', { text: 'matters more' }));
      host.appendChild(h('div', { class: 'bd-arena' }, left, h('span', { class: 'vs', text: 'or' }), right));
      host.appendChild(h('div', { class: 'bd-btns' }, h('button', { class: 'btn small', type: 'button', onclick: function () { choose(2); } }, 'Both matter the same'),
        i > 0 ? h('button', { class: 'btn small', type: 'button', onclick: function () { D.choices.pop(); draw(true); } }, 'Undo the last one') : null));
      updateRail();
      if (focus) left.focus();
    }
    draw(false);
    wrap.appendChild(stdNav({ nextLabel: 'Continue' }));
    return wrap;
  }

  /* ====================================================================== THE MAP
     mapPicture() draws the map as a picture: values as stones, strengths in their zones, direction, needs, top matches.
     It is the final summary page, and the same picture opens from the "My map" button as a work in progress (peek = true).
     To change what appears on the map, edit the sections inside mapPicture(). */
  function mapParts(st) {
    var m = model(st);
    return [
      { id: 'values', label: 'Values', done: m.essential.length > 0, go: 'val-sort' },
      { id: 'direction', label: 'Direction', done: !!(st.trans.from || st.trans.to), go: 'dir-1' },
      { id: 'strengths', label: 'Strengths', done: m.cl.rated >= 3, go: 'str-deck' },
      { id: 'needs', label: 'Needs', done: m.ctx.filter(function (c) { return c.imp; }).length > 0, go: 'ctx' },
      { id: 'style', label: 'Style', done: m.p.complete, go: 'sty-q' },
      { id: 'options', label: 'Options', done: m.lb.some(function (r) { return r.rated > 0; }), go: 'paths-pick' }
    ];
  }
  function mapPicture(st, peek) {
    var m = model(st), t = st.trans, root = h('div', { class: 'mappic' });
    function sec(cls, title, body, empty, wide) { return h('section', { class: 'mp ' + cls + (wide ? ' wide' : '') }, h('h2', { text: title }), body || h('p', { class: 'empty', text: empty })); }
    function chips(list, cls) { return list.length ? h('ul', { class: 'mp-chips' }, list.map(function (x) { return h('li', { class: cls || '', text: x }); })) : null; }
    var ranked = rankByDuel(m.essential.map(function (x) { return x.name; }).concat(m.important.map(function (x) { return x.name; })), st);
    var nE = m.essential.length, stones = null;
    if (ranked.length) {
      var ul = h('ul', { class: 'stones', 'aria-label': 'Your values, strongest first' });
      ranked.forEach(function (v, r) { var isE = m.essential.some(function (x) { return x.name === v; }); ul.appendChild(h('li', { class: 'stone ' + (isE ? 's3' : 's2') }, h('span', { text: v }), h('span', { class: 'sr-only', text: isE ? ', essential' : ', important' }))); });
      stones = h('div', null, ul, st.values.N.length ? h('p', { class: 'small', text: 'Nice to have: ' + st.values.N.map(function (x) { return x.name; }).join(', ') }) : null,
        m.avoid.length ? h('p', { class: 'mp-avoid' }, h('strong', { text: 'Steer clear of: ' }), m.avoid.map(function (x) { return x.name; }).join(', ')) : null,
        duelDone(st) ? h('p', { class: 'small', text: 'Stones are ordered by your value duels. Essential values are the glowing ones.' }) : h('p', { class: 'small', text: 'Essential values glow. Do the value duels to order them.' }));
    }
    var hs = m.hs.score !== null ? h('div', { class: 'mp-score' }, h('b', { text: Sc.show(m.hs.score) }), h('span', { text: ' out of 10 ' + (Sc.band(m.hs.score) || '') })) : null;
    root.appendChild(sec('mp-values wide', 'What matters to you', stones ? h('div', null, stones, hs ? h('p', { class: 'small', text: 'How fully your essential and important values are met today:' }) : null, hs) : null, 'Your values appear here as stones once you place a few.', true));
    var arrow = (t.from || t.to) ? h('div', { class: 'mp-from' }, h('div', null, h('span', { class: 'small', text: 'From' }), h('p', { text: t.from || '...' })), h('span', { class: 'arrow', 'aria-hidden': 'true', text: '→' }), h('div', null, h('span', { class: 'small', text: 'To' }), h('p', { text: t.to || '...' }))) : null;
    root.appendChild(sec('mp-head', 'Where you are heading', arrow ? h('div', null, arrow, t.achievement ? h('p', { class: 'small' }, h('strong', { text: 'Success looks like: ' }), t.achievement) : null) : null, 'Your from and to appear here.'));
    var z = function (cls, title, list) { return h('div', { class: 'mp-zone ' + cls }, h('h3', { text: title }), list.length ? chips(list.map(function (a) { return a.title; })) : h('p', { class: 'small empty', text: 'Nothing here yet' })); };
    root.appendChild(sec('mp-str wide', 'Strengths', m.cl.rated ? h('div', { class: 'mp-zones' }, z('z-key', 'Your sweet spot', m.cl.key), z('z-grow', 'Worth growing', m.cl.cpd), z('z-ease', 'Good at, less drawn to', m.cl.minimise), z('z-avoid', 'Leave out', m.cl.avoid)) : null, 'Place a few activities on the grid and your strengths appear here.', true));
    var needs = m.ctx.filter(function (c) { return c.imp; });
    root.appendChild(sec('mp-needs', 'What you need', needs.length ? h('div', null, KC.IMPORTANCE.map(function (im) { var l = needs.filter(function (c) { return c.imp === im.id; }); return l.length ? h('div', { class: 'mp-need' }, h('h3', { text: im.label }), chips(l.map(function (c) { return c.text; }), 'imp-' + im.id)) : null; })) : null, 'What you need from the work appears here.'));
    var top = m.lb.filter(function (r) { return r.rated > 0; }).slice(0, 3);
    root.appendChild(sec('mp-top', 'Your top matches', top.length ? h('ol', { class: 'mp-podium' }, top.map(function (r) { return h('li', null, h('span', { class: 'rk', text: r.rank }), h('div', null, h('strong', { text: r.name }), h('div', { class: 'small', text: r.pct + '% fit' }))); })) : null, 'Rate a few options and your best fits appear here.'));
    var lines = m.p.complete ? m.p.dims.map(function (d) { return d.name + ': ' + d.label; }) : [];
    root.appendChild(sec('mp-style', 'How you like to work', lines.length ? chips(lines) : null, 'Your working style appears here.'));
    var steps = stepLines(st);
    root.appendChild(sec('mp-plan wide', 'Your next 30 days', steps.length ? ul2(steps) : null, 'Your next steps appear here.', true));
    return root;
  }
  function ul2(items) { return h('ul', { class: 'ul-plain' }, items.map(function (t) { return h('li', { text: t }); })); }

  /* "My map" button in the header: shows how many parts are filled in, pulses when a new one fills, and opens the map so far. */
  var lastParts = -1;
  function updateMapBtn() {
    var b = document.getElementById('mapBtn'); if (!b) return;
    var show = S.level && S.step !== 'welcome' && !coachState && S.step !== 'summary'; b.hidden = !show; if (!show) return;
    var parts = mapParts(S), n = parts.filter(function (p) { return p.done; }).length;
    clear(b); b.appendChild(h('span', null, 'My map', h('span', { class: 'ln', text: ': ' + n + ' of ' + parts.length }), h('span', { class: 'sr-only', text: ', ' + n + ' of ' + parts.length + ' parts filled in. Open it to see your map so far.' })));
    if (lastParts >= 0 && n > lastParts) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
    lastParts = n;
  }
  function openMap() {
    var d = document.getElementById('dlg'); clear(d); d.classList.add('wide');
    var parts = mapParts(S), n = parts.filter(function (p) { return p.done; }).length;
    d.appendChild(h('h2', { id: 'dlgTitle', tabindex: '-1', text: 'Your map so far' }));
    d.appendChild(h('p', { text: n === parts.length ? 'Every part has something in it. Keep going to the end for your full map and PDF.' : 'It fills in as you go. ' + n + ' of ' + parts.length + ' parts have something in them. Nothing you do here changes your answers.' }));
    d.appendChild(h('ul', { class: 'mp-parts', 'aria-label': 'Parts of your map' }, parts.map(function (p) { return h('li', { class: p.done ? 'done' : '' }, p.done ? h('span', { 'aria-hidden': 'true', text: '✓ ' }) : null, p.label, h('span', { class: 'sr-only', text: p.done ? ', filled in' : ', not started' })); })));
    d.appendChild(mapPicture(S, true));
    d.appendChild(h('div', { class: 'navrow' }, h('span'), h('button', { class: 'btn primary', type: 'button', onclick: function () { d.close(); } }, 'Back to where I was')));
    d.addEventListener('close', function () { d.classList.remove('wide'); }, { once: true });
    d.showModal(); d.scrollTop = 0; var t = document.getElementById('dlgTitle'); if (t) t.focus();
  }

  /* ---- Check-point screens ---- */
  function checkView(title, paras, body) {
    var wrap = h('div', { class: 'screen' }, head(title));
    wrap.appendChild(panel('', h('div', { class: 'voice' }, paras.map(function (p) { return h('p', { text: p, style: 'font-family:var(--voice);font-size:1.25rem;line-height:1.6' }); }))));
    if (body) wrap.appendChild(body);
    wrap.appendChild(stdNav({ extra: momentBtn() }));
    return wrap;
  }
  function viewValCheck() {
    var hs = Sc.happiness(S);
    var body = h('div');
    body.appendChild(h('div', { class: 'block b-glow', style: 'margin-bottom:24px' }, h('h2', { text: 'Your happiness score' }),
      h('div', { class: 'bigscore' }, Sc.show(hs.score), h('span', { class: 'outof', text: ' out of 10' })),
      hs.score === null ? null : h('p', { class: 'band-big', text: Sc.band(hs.score) }),
      h('p', { class: 'small', text: SCORE_WORDS })));
    /* What-if: the learner decides where they would like each value to be */
    var rows = S.values.E.concat(S.values.I).filter(function (x) { return x.met && x.met !== 'Yes'; });
    if (rows.length) {
      var out = h('p', { class: 'whatif', role: 'status', 'aria-live': 'polite' });
      var upd = function () {
        var g = Sc.happinessGoal(S);
        out.textContent = g.moved ? 'Today: ' + Sc.show(hs.score) + ' out of 10. If ' + (g.moved === 1 ? 'that one' : 'those ' + g.moved) + ' moved as you describe: ' + Sc.show(g.score) + ' out of 10.' : 'Choose where you would like a value to be and your picture will appear here.';
      };
      var pnl = panel('stack', h('h2', { text: 'Try it: where would you like these to be?' }),
        h('p', { text: 'You decide. For any value below, say where you would like it to be. The picture updates as you go. It is your own what-if, not a forecast, and nothing is promised by it.' }));
      rows.forEach(function (sl, i) {
        var opts = [{ id: '', label: 'Leave it' }];
        if (sl.met !== 'Partially') opts.push({ id: 'Partially', label: 'Partially' });
        opts.push({ id: 'Yes', label: 'Fully' });
        pnl.appendChild(h('div', { class: 'need' }, h('div', { class: 'nt' }, h('span', { text: sl.name }), h('span', { class: 'small muted', text: 'Today: ' + sl.met.toLowerCase() })),
          radios('goal' + i, 'Where would you like ' + sl.name + ' to be?', opts, sl.goal || '', function (v) { if (v) sl.goal = v; else delete sl.goal; upd(); }, 'goalrow')));
      });
      pnl.appendChild(out); upd(); body.appendChild(pnl);
    }
    return checkView('What I noticed about your values', Voice.checkpoint.values(hs), body);
  }
  function viewDirCheck() { return checkView('Where you are heading', Voice.checkpoint.direction(S.trans)); }

  /* ---- Direction ---- */
  /* A friendly recap of what the learner has said so far, to help them find their own words */
  function blurbPanel() {
    var paras = Voice.blurb(S);
    return h('section', { class: 'blurb', 'aria-label': 'What you have told me so far' }, h('h2', { text: 'What you have told me so far' }),
      paras.map(function (p) { return h('p', { text: p }); }));
  }
  function viewDir1() {
    var P = KC.PROMPTS, wrap = h('div', { class: 'screen' }, head('From what, to what?', 'Plain words work best.'));
    wrap.appendChild(blurbPanel());
    wrap.appendChild(panel('stack', h('div', { class: 'fromto' },
      field(P.transformFrom, S.trans.from, function (v) { S.trans.from = v; updateRail(); }, { multiline: true, rows: 4, placeholder: 'e.g. where you are now' }),
      field(P.transformTo, S.trans.to, function (v) { S.trans.to = v; updateRail(); }, { multiline: true, rows: 4, placeholder: 'e.g. where you would like to be' })),
      field(P.transformGoal, S.trans.goal, function (v) { S.trans.goal = v; updateRail(); }, { multiline: true, rows: 2, placeholder: 'A sentence in your own words' })));
    wrap.appendChild(stdNav());
    return wrap;
  }
  function viewDir2() {
    var P = KC.PROMPTS, wrap = h('div', { class: 'screen' }, head('What success looks like', S.level === 1 ? 'A few words is plenty.' : 'Take as much space as you like.'));
    wrap.appendChild(blurbPanel());
    wrap.appendChild(h('div', { class: 'fromto' },
      field(P.achievement, S.trans.achievement, function (v) { S.trans.achievement = v; updateRail(); }, { multiline: true, rows: S.level === 1 ? 4 : 6, placeholder: 'Write in your own words' }),
      field(P.selfReal, S.trans.selfReal, function (v) { S.trans.selfReal = v; updateRail(); }, { multiline: true, rows: S.level === 1 ? 4 : 6, placeholder: 'Write in your own words' })));
    var ex = extras('direction'); if (ex) wrap.appendChild(ex);
    wrap.appendChild(stdNav());
    return wrap;
  }

  /* ---- Strengths deck ---- */
  function deckItems() {
    var lv = CFG().acts, out = [];
    KC_ACTIVITIES.forEach(function (c) { c.items.forEach(function (a) { if (a.lv <= lv) out.push({ cat: c, a: a }); }); });
    return out;
  }
  function quadGrid(cl) {
    function q(cls, t, sub, items) { return h('div', { class: cls }, h('h3', { text: t }), h('p', { class: 'small', text: sub }), items.length ? h('ul', null, items.map(function (i) { return h('li', { text: i.title }); })) : h('p', { class: 'small empty', text: 'Nothing here yet' })); }
    return h('div', { class: 'quad' }, q('q1', 'Key strengths', 'High interest and high skill', cl.key), q('q2', 'Learning areas', 'High interest, room to build skill', cl.cpd),
      q('q3', 'Things to minimise', 'Easy for you but can be mundane', cl.minimise), q('q4', 'Things to avoid', 'Low interest and low skill', cl.avoid));
  }
  function viewStrCheck() {
    var cl = Sc.classify(S), v = checkView('Your pattern', Voice.checkpoint.strengths(cl), quadGrid(cl));
    var ex = extras('strengths'); if (ex) v.insertBefore(ex, v.lastChild);
    return v;
  }

  function viewLimits() {
    var wrap = h('div', { class: 'screen' }, head('Your practical limits', 'These do not change any scores. They help your next steps fit your real life. Skip any you would rather not answer.'));
    KC.LIMITS.forEach(function (L) {
      wrap.appendChild(panel('', h('h2', { text: L.title }), choiceRadios('lim_' + L.id, L.title, L.opts, S.limits[L.id] || '', function (v) { S.limits[L.id] = v; updateRail(); }, 'two')));
    });
    wrap.appendChild(stdNav());
    return wrap;
  }
  function viewCtxCheck() {
    var items = S.ctx.filter(function (c) { return c.text; });
    var body = null;
    if (items.length) { body = h('div', { class: 'bento' }); KC.IMPORTANCE.forEach(function (im, k) { var l = items.filter(function (c) { return c.imp === im.id; }); if (l.length) body.appendChild(h('div', { class: 'block ' + ['b-lime', 'b-aqua', 'b-sun', 'b-blush'][k] }, h('h2', { text: im.label }), h('ul', { class: 'ul-plain' }, l.map(function (c) { return h('li', { text: c.text }); })))); }); }
    return checkView('Your needs, lined up', Voice.checkpoint.needs(items), body);
  }

  /* ---- Working style ---- */
  function viewStyle() {
    var qs = Sc.activeQuestions(S.level || 2), wrap = h('div', { class: 'screen' }, head('How you like to work', 'Pick the answer closest to you today.'));
    var grid = h('div', { class: 'grid2' });
    KC.PERS_DIMS.forEach(function (d) {
      var card = panel('qcard', h('h2', { text: d.name }));
      qs.filter(function (q) { return q.dim === d.id; }).forEach(function (q) {
        card.appendChild(h('div', { class: 'q' }, h('h4', { text: q.text }), radios('q_' + q.id, q.text, KC.SCALE.map(function (o) { return { id: o.v, label: o.v, sub: o.label }; }), S.pers[q.id], function (v) { S.pers[q.id] = Number(v); Kelle.play('nod', 600); updateRail(); }, 'scale')));
      });
      grid.appendChild(card);
    });
    wrap.appendChild(grid); wrap.appendChild(stdNav());
    return wrap;
  }
  function viewStyCheck() {
    var p = Sc.personality(S), body = h('div', { class: 'grid2' });
    p.dims.forEach(function (d) {
      var pos = d.value === null ? 50 : Math.round((d.value + 1) / 2 * 100);
      body.appendChild(panel('', h('h2', { text: d.name }), h('div', { class: 'meter', role: 'img', 'aria-label': d.value === null ? 'Not answered' : 'Leaning: ' + d.label }, h('i', { style: 'left:' + pos + '%' })),
        h('div', { class: 'meter-l' }, h('span', { text: d.lo }), h('span', { text: d.hi })), h('p', { style: 'margin-top:16px', text: d.text || 'Answer this area to see a summary.' })));
    });
    return checkView('Your working style', Voice.checkpoint.style(p), body);
  }

  /* ---- Paths: type-ahead + browse ---- */
  function pathHas(id) { return S.paths.some(function (p) { return p.id === id; }); }
  function addPath(p) {
    var cap = CFG().pathsMax;
    if (pathHas(p.id)) return false;
    if (S.paths.length >= cap) { Kelle.say('You have ' + cap + ' options at this level. Remove one to add another.'); return false; }
    S.paths.push({ id: p.id, name: p.name, kind: p.kind, ratings: {} }); Kelle.play('nod', 600); queueSave(); return true;
  }
  function searchPaths(q) {
    q = q.toLowerCase().trim(); if (!q) return [];
    var parts = q.split(/\s+/), order = KC.PURPOSE_ORDER[purpose()];
    var hits = KC.PATHS.filter(function (p) { var n = p.name.toLowerCase(); return parts.every(function (t) { return n.indexOf(t) >= 0; }); });
    hits.sort(function (a, b) { var sa = a.name.toLowerCase().indexOf(q) === 0 ? 0 : 1, sb = b.name.toLowerCase().indexOf(q) === 0 ? 0 : 1; return sa - sb || order.indexOf(a.fam) - order.indexOf(b.fam); });
    return hits.slice(0, 8);
  }
  function viewPathsPick() {
    var wrap = h('div', { class: 'screen' }, head('Where could this lead?', 'Tap anything that makes you curious. It joins your shortlist, which you will rate one card at a time on the next screen.'));
    var count = h('p', { class: 'count', role: 'status', 'aria-live': 'polite' }), tray = h('div', { class: 'tray' });
    var id = nid('combo'), input = h('input', { id: id, type: 'text', role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': id + '-list', autocomplete: 'off', placeholder: 'Start typing, for example "project" or "design"' });
    var list = h('ul', { class: 'listbox', id: id + '-list', role: 'listbox', 'aria-label': 'Suggestions', hidden: true }), status = h('div', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
    var results = [], active = -1;
    function closeList() { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); active = -1; }
    function choose(r) {
      if (r.own) addPath({ id: 'own:' + r.name.toLowerCase(), name: r.name, kind: 'role' }); else addPath(r);
      input.value = ''; closeList(); drawTray(); drawBrowse(); input.focus();
    }
    function showResults() {
      var q = input.value.trim(); results = searchPaths(q); clear(list); active = -1;
      if (!q) { closeList(); return; }
      results.forEach(function (r, i) { list.appendChild(h('li', { id: id + '-o' + i, role: 'option', 'aria-selected': 'false', onmousedown: function (e) { e.preventDefault(); choose(r); } }, h('span', { text: r.name }), h('span', { class: 'meta', text: (r.kind === 'course' ? 'Course' : 'Role') + ', ' + r.famName }))); });
      var own = { own: true, name: q }; results.push(own);
      list.appendChild(h('li', { id: id + '-o' + (results.length - 1), role: 'option', 'aria-selected': 'false', onmousedown: function (e) { e.preventDefault(); choose(own); } }, h('span', { text: 'Add "' + q + '" as my own' }), h('span', { class: 'meta', text: 'Your own' })));
      list.hidden = false; input.setAttribute('aria-expanded', 'true');
      status.textContent = (results.length - 1) + ' suggestions. Use the up and down arrows, then Enter.';
    }
    function setActive(n) {
      var opts = list.children; if (!opts.length) return;
      active = (n + opts.length) % opts.length;
      for (var i = 0; i < opts.length; i++) opts[i].setAttribute('aria-selected', String(i === active));
      input.setAttribute('aria-activedescendant', opts[active].id); opts[active].scrollIntoView({ block: 'nearest' });
    }
    input.addEventListener('input', showResults);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) showResults(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Enter') { if (active >= 0 && results[active]) { e.preventDefault(); choose(results[active]); } else if (input.value.trim()) { e.preventDefault(); choose({ own: true, name: input.value.trim() }); } }
      else if (e.key === 'Escape') { closeList(); }
    });
    input.addEventListener('blur', function () { setTimeout(closeList, 120); });

    var kind = 'all', fam = 'all', shown = 18, browse = h('div', { class: 'cloud', role: 'group', 'aria-label': 'Ideas to browse' }), more = h('button', { class: 'btn small', type: 'button', style: 'margin-top:16px' }, 'Show more ideas');
    var filters = h('div', { class: 'filters', role: 'group', 'aria-label': 'Filter the ideas' });
    function drawTray() {
      clear(tray); var cap = CFG().pathsMax;
      S.paths.forEach(function (p) { tray.appendChild(h('div', { class: 'slot on' }, h('span', { text: p.name }), h('button', { class: 'x', type: 'button', 'aria-label': 'Remove ' + p.name, onclick: function () { S.paths = S.paths.filter(function (x) { return x.id !== p.id; }); queueSave(); drawTray(); drawBrowse(); } }, 'x'))); });
      if (!S.paths.length) tray.appendChild(h('p', { class: 'empty', text: 'Nothing here yet. Search, or tap a tile below.' }));
      count.textContent = S.paths.length + ' of ' + cap + ' chosen'; updateRail();
    }
    function ideas() {
      var order = KC.PURPOSE_ORDER[purpose()], pool = KC.PATHS.filter(function (p) { return (kind === 'all' || p.kind === kind) && (fam === 'all' || p.fam === fam); });
      if (purpose() === 'retrain') pool.sort(function (a, b) { return order.indexOf(a.fam) - order.indexOf(b.fam) || (a.kind === 'course' ? -1 : 1) - (b.kind === 'course' ? -1 : 1); });
      else pool.sort(function (a, b) { return order.indexOf(a.fam) - order.indexOf(b.fam); });
      return pool;
    }
    function drawBrowse() {
      clear(browse); var pool = ideas();
      pool.slice(0, shown).forEach(function (p, i) { browse.appendChild(tile(p.name, { i: i, pressed: pathHas(p.id), key: p.id, tag: p.kind === 'course' ? 'course' : null, onclick: function () { if (pathHas(p.id)) S.paths = S.paths.filter(function (x) { return x.id !== p.id; }); else addPath(p); queueSave(); drawTray(); drawBrowse(); var f = browse.querySelector('[data-key="' + (window.CSS && CSS.escape ? CSS.escape(p.id) : p.id) + '"]'); if (f) f.focus(); } })); });
      more.hidden = pool.length <= shown;
    }
    function drawFilters() {
      clear(filters);
      [['all', 'All'], ['role', 'Roles'], ['course', 'Courses']].forEach(function (k) { filters.appendChild(tile(k[1], { cls: 't-white', pressed: kind === k[0], onclick: function () { kind = k[0]; shown = 18; drawFilters(); drawBrowse(); } })); });
      var order = KC.PURPOSE_ORDER[purpose()];
      filters.insertBefore(h('p', { class: 'flabel', text: 'Type' }), filters.firstChild);
      filters.appendChild(h('p', { class: 'flabel', text: 'Area' }));
      filters.appendChild(tile('Every area', { cls: 't-white', pressed: fam === 'all', onclick: function () { fam = 'all'; shown = 18; drawFilters(); drawBrowse(); } }));
      order.forEach(function (f) { var F = KC.PATH_FAMILIES.filter(function (x) { return x.id === f; })[0]; filters.appendChild(tile(F.name, { cls: 't-white', pressed: fam === f, onclick: function () { fam = f; shown = 18; drawFilters(); drawBrowse(); } })); });
    }
    more.addEventListener('click', function () { shown += 18; drawBrowse(); });
    var main = h('div', { class: 'pick-main' }), side = h('div', { class: 'sticky pick-side' });
    main.appendChild(panel('', h('h2', { text: 'Search' }), h('div', { class: 'combo' }, h('label', { for: id, class: 'sr-only' }, 'Search for a role or course'), input, list, status)));
    main.appendChild(h('h2', { text: 'Or browse some ideas' })); main.appendChild(h('p', { class: 'small', text: 'Tap a tile to add it to your shortlist. Tap again to take it off.' }));
    main.appendChild(filters); main.appendChild(browse); main.appendChild(more);
    side.appendChild(panel('shortlist', h('h2', { text: 'Your shortlist' }), h('p', { class: 'small', text: 'Everything you tap lands here. These are the options you will rate next.' }), count, tray,
      h('p', { class: 'small next-hint', text: 'Next: rate each one, a card at a time.' })));
    drawTray(); drawFilters(); drawBrowse();
    wrap.appendChild(h('div', { class: 'split' }, main, side));
    var a = around(); wrap.appendChild(nav(a.prev, a.next, { nextLabel: 'Next: rate my shortlist' }));
    return wrap;
  }

  function lbList(rows, limit) {
    if (!rows.length) return h('p', { class: 'empty', text: 'Add options and rate them to see your leaderboard.' });
    var ol = h('ol', { class: 'rank-list' });
    rows.slice(0, limit || rows.length).forEach(function (r) {
      ol.appendChild(h('li', null, h('span', { class: 'rk', text: r.rank }),
        h('div', null, h('div', { style: 'font-weight:700', text: r.name }), h('div', { class: 'small muted', text: r.kind === 'course' ? 'Course' : 'Role or idea' }), h('div', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: 'width:' + Math.max(3, r.pct) + '%' }))),
        h('div', { class: 'pts' }, r.pct + '%', h('div', { class: 'small', style: 'font-weight:400', text: r.score + ' points' }))));
    });
    return ol;
  }
  /* ---- Rating: one option card at a time. The ranking is revealed afterwards. ---- */
  function viewPathsRate() {
    var wrap = h('div', { class: 'screen' }, head('How well do they fit?', 'One option at a time. Say how strongly it connects with each thing you told me. Strong counts most. Leave anything that does not apply on None.'));
    var crit = Sc.criteria(S), N = S.paths.length;
    if (!N) { wrap.appendChild(panel('', h('p', { text: 'You have not added any roles or courses yet.' }), h('button', { class: 'btn', type: 'button', onclick: function () { go('paths-pick'); } }, 'Back to your shortlist'))); return wrap; }
    if (S.rateCard >= N) S.rateCard = 0;
    var host = h('div'), live = h('p', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
    function rated(p) { return crit.filter(function (c) { return p.ratings && p.ratings[c.key]; }).length; }
    function draw(focus) {
      clear(host);
      var idx = S.rateCard, p = S.paths[idx]; p.ratings = p.ratings || {}; p.sug = p.sug || {};
      var dots = h('ol', { class: 'dots', 'aria-label': 'Your shortlist' });
      S.paths.forEach(function (q, i) {
        var done = crit.length && rated(q) >= crit.length;
        dots.appendChild(h('li', null, h('button', { type: 'button', class: 'dot' + (i === idx ? ' on' : '') + (done ? ' done' : ''), 'aria-label': q.name + (done ? ', fully rated' : ''), 'aria-current': i === idx ? 'true' : null, onclick: function () { S.rateCard = i; flush(); draw(true); } }, String(i + 1))));
      });
      host.appendChild(dots);
      var fam = KC.PATHS.filter(function (x) { return x.id === p.id; })[0];
      var title = h('h2', { tabindex: '-1', text: p.name });
      var meter = h('p', { class: 'count' });
      var card = h('div', { class: 'jobcard' }, h('div', { class: 'jobhead' },
        h('div', null, h('span', { class: 'cat cat-c-' + (p.kind === 'course' ? 'daydream' : 'sun'), text: p.kind === 'course' ? 'Course' : 'Role or idea' }), title,
          fam ? h('p', { class: 'small muted', text: fam.famName }) : null, (KC.DESC && KC.DESC[p.name]) ? h('p', { class: 'jobdesc', text: KC.DESC[p.name] }) : null, h('p', { class: 'small muted', text: 'Card ' + (idx + 1) + ' of ' + N }), meter),
        h('div', { class: 'jobtools' },
          h('button', { class: 'btn small sunny', type: 'button', onclick: function () { suggestFor(p, crit); draw(true); } }, 'Give me a starting point'),
          h('button', { class: 'btn small', type: 'button', onclick: function () { p.ratings = {}; p.sug = {}; queueSave(); draw(true); } }, 'Clear this card'))));
      card.appendChild(h('p', { class: 'small note-sug', text: 'A starting point is a rough guess from general patterns for this kind of work. It is not a fact about any particular job. Change anything that does not match what you know.' }));
      if (p.kind === 'course' && (S.limits.time || S.limits.money)) {
        var tl = lab(KC.LIMITS[0].opts, S.limits.time), ml = lab(KC.LIMITS[1].opts, S.limits.money);
        card.appendChild(h('p', { class: 'small practical', text: 'For your own check: you said time is "' + (tl || 'not said').toLowerCase() + '" and what you could put towards it is "' + (ml || 'not said').toLowerCase() + '".' }));
      }
      var groups = []; crit.forEach(function (c) { var k = c.kind + '|' + c.group; if (groups.indexOf(k) < 0) groups.push(k); });
      groups.forEach(function (k) {
        var g = h('div', { class: 'crit-group' }, h('h3', { text: k.split('|')[1] }));
        crit.filter(function (c) { return c.kind + '|' + c.group === k; }).forEach(function (c) {
          var row = h('div', { class: 'crit' }, h('div', null, c.label, p.sug[c.key] && p.ratings[c.key] ? h('span', { class: 'sugtag', text: ' (suggested)' }) : null),
            radios('r' + idx + '_' + c.key, 'How well ' + p.name + ' fits: ' + c.label, KC.FIT, p.ratings[c.key] || '', function (v) { p.ratings[c.key] = v; delete p.sug[c.key]; var t = row.querySelector('.sugtag'); if (t) t.remove(); upd(); }, 'fit'));
          g.appendChild(row);
        });
        card.appendChild(g);
      });
      if (!crit.length) card.appendChild(h('p', { class: 'empty', text: 'Add some values and needs first and the things to rate will appear here.' }));
      function upd() { meter.textContent = rated(p) + ' of ' + crit.length + ' rated on this card'; var d = dots.querySelectorAll('.dot')[idx]; if (d) d.classList.toggle('done', rated(p) >= crit.length); updateRail(); }
      upd();
      host.appendChild(card);
      var last = idx === N - 1;
      host.appendChild(h('div', { class: 'navrow' },
        h('button', { class: 'btn', type: 'button', onclick: function () { if (idx > 0) { S.rateCard = idx - 1; flush(); draw(true); window.scrollTo(0, 0); } else go('paths-pick'); } }, idx > 0 ? 'Previous card' : 'Back to my shortlist'),
        h('div', { class: 'right' },
          h('button', { class: 'btn primary', type: 'button', onclick: function () {
            if (last) { S.rateCard = N; flush(); go('paths-check'); }
            else { S.rateCard = idx + 1; flush(); Kelle.play('celebrate', 1400); draw(true); window.scrollTo(0, 0); } } }, last ? 'Reveal my ranking' : 'Next card'))));
      live.textContent = 'Card ' + (idx + 1) + ' of ' + N + ': ' + p.name;
      if (focus) title.focus({ preventScroll: true });
    }
    draw(false);
    var ex = extras('paths');
    wrap.appendChild(host); wrap.appendChild(live); if (ex) wrap.appendChild(ex);
    return wrap;
  }
  /* "Give me a starting point": fills empty boxes only and marks them as suggested (see js/fit.js) */
  function suggestFor(p, crit) {
    var sg = KC.Fit.suggest(p, crit), n = 0;
    Object.keys(sg).forEach(function (k) { p.ratings[k] = sg[k]; p.sug[k] = true; n++; });
    queueSave();
    Kelle.say(n ? 'I have filled in ' + n + ' as a rough starting point. They are marked suggested. Change any that do not match what you know.' : (KC.Fit.family(p) ? 'Nothing more to suggest here. The rest is up to you.' : 'I only have general patterns for options from the list, so this one is all yours to rate.'));
  }
  function viewPathsCheck() {
    var lb = Sc.leaderboard(S);
    var rows = h('div');
    if (lb.length) {
      var ol = lbList(lb, 10);
      /* each row gets a button to go back to that card */
      Array.prototype.forEach.call(ol.children, function (li, i) {
        var idx = -1; S.paths.forEach(function (q, j) { if (q.name.trim() === lb[i].name) idx = j; });
        if (idx >= 0) li.appendChild(h('button', { class: 'btn small', type: 'button', 'aria-label': 'Review the card for ' + lb[i].name, onclick: function () { S.rateCard = idx; go('paths-rate'); } }, 'Review card'));
      });
      rows.appendChild(ol);
    } else rows.appendChild(h('p', { class: 'empty', text: 'Add options and rate them to see your ranking.' }));
    var v = checkView('Your top matches', Voice.checkpoint.paths(lb), panel('', h('h2', { text: 'Your ranking' }), rows, h('div', { class: 'actions', style: 'margin-bottom:0' }, h('button', { class: 'btn', type: 'button', onclick: function () { S.rateCard = 0; go('paths-rate'); } }, 'Go back to the cards'))));
    return v;
  }

  /* ---- Next 30 days: pick up to three small steps, add dates, reality check ---- */
  function viewPlan() {
    var wrap = h('div', { class: 'screen' }, head('Your next 30 days', 'Ideas are good. Small steps are better. Pick up to three things, and add a date to each if you like.'));
    var lb = Sc.leaderboard(S), top = lb[0];
    if (top) wrap.appendChild(h('p', { class: 'lede', text: 'Your highest match right now is ' + top.name + '. You can plan around it, or around anything else on your shortlist.' }));
    var left = h('div'), right = h('div');
    var count = h('p', { class: 'count', role: 'status', 'aria-live': 'polite' });
    var ownId = nid(), ownIn = h('input', { id: ownId, type: 'text', placeholder: 'e.g. ask my neighbour about her job', autocomplete: 'off' });
    function has(t) { return S.plan.steps.some(function (x) { return x.text === t; }); }
    function toggle(t) {
      var ix = -1; S.plan.steps.forEach(function (x, i) { if (x.text === t) ix = i; });
      if (ix >= 0) S.plan.steps.splice(ix, 1); else if (S.plan.steps.length < 3) S.plan.steps.push({ text: t, date: '' });
      else { Kelle.say('Three is plenty for 30 days. Take one off to swap it.'); return; }
      Kelle.play('nod', 600); queueSave(); drawAll(t);
    }
    function addOwn() { var v = ownIn.value.trim(); if (!v || has(v)) return; if (S.plan.steps.length >= 3) { Kelle.say('Three is plenty for 30 days. Take one off to add another.'); return; } S.plan.steps.push({ text: v, date: '' }); ownIn.value = ''; queueSave(); drawAll(); }
    ownIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addOwn(); } });
    function drawAll(focusT) {
      clear(left); clear(right);
      var cloud = h('div', { class: 'cloud', role: 'group', 'aria-label': 'Ideas for your next steps' });
      KC.PLAN_ACTIONS.forEach(function (t, i) { cloud.appendChild(tile(t, { i: i, pressed: has(t), key: t, onclick: function () { toggle(t); } })); });
      left.appendChild(cloud);
      left.appendChild(h('div', { class: 'addrow' }, h('div', null, h('label', { for: ownId }, 'Or add your own step'), ownIn), h('button', { class: 'btn small', type: 'button', onclick: addOwn }, 'Add it')));
      count.textContent = S.plan.steps.length + ' of 3 chosen';
      var pn = panel('shortlist', h('h2', { text: 'My steps' }), count);
      if (!S.plan.steps.length) pn.appendChild(h('p', { class: 'empty', text: 'Tap a tile to add a step.' }));
      S.plan.steps.forEach(function (st, i) {
        var did = nid();
        pn.appendChild(h('div', { class: 'need' }, h('div', { class: 'nt' }, h('span', { text: st.text }), h('button', { class: 'xbtn', type: 'button', 'aria-label': 'Remove ' + st.text, onclick: function () { toggle(st.text); } }, 'x')),
          h('label', { for: did, class: 'small' }, 'Date (optional)'),
          (function () { var d = h('input', { id: did, type: 'date', class: 'dateIn' }); d.value = st.date || ''; d.addEventListener('input', function () { st.date = d.value; queueSave(); }); return d; })()));
      });
      if (S.plan.steps.length) pn.appendChild(h('button', { class: 'btn small', type: 'button', onclick: function () { downloadICS(); } }, 'Add these to my calendar'));
      right.appendChild(pn);
      if (focusT) { var f = left.querySelector('[data-key="' + (window.CSS && CSS.escape ? CSS.escape(focusT) : focusT) + '"]'); if (f) f.focus(); }
      updateRail();
    }
    drawAll();
    wrap.appendChild(h('div', { class: 'split' }, left, right));
    var rc = panel('reality', h('h2', { text: 'A reality check worth making' }),
      h('p', { text: 'Before you commit time or money, speak to someone who already does the work you are curious about. Ten minutes with them is worth more than hours of reading. Some questions to bring:' }),
      h('ul', { class: 'ul-plain' }, KC.REALITY_QS.map(function (q) { return h('li', { text: q }); })));
    wrap.appendChild(rc);
    wrap.appendChild(stdNav());
    return wrap;
  }

  /* ---- Summary ---- */
  function model(st) {
    st = st || S;
    function named(g) { return st.values[g].filter(function (x) { return x && x.name; }); }
    return { hs: Sc.happiness(st), goal: Sc.happinessGoal(st), cl: Sc.classify(st), p: Sc.personality(st), lb: Sc.leaderboard(st), essential: named('E'), important: named('I'), avoid: named('A'),
      ctx: st.ctx.filter(function (c) { return c.text; }) };
  }
  function impLabel(id) { var r = KC.IMPORTANCE.filter(function (i) { return i.id === id; })[0]; return r ? r.label : 'Not rated'; }
  function lab(list, id) { var r = list.filter(function (x) { return x.id === id; })[0]; return r ? r.label : ''; }
  function ul(items) { return items.length ? h('ul', { class: 'ul-plain' }, items.map(function (t) { return h('li', { text: t }); })) : h('p', { class: 'empty', text: 'Nothing added yet' }); }
  function block(cls, title, body, wide) { return h('section', { class: 'block ' + cls + (wide ? ' wide' : '') }, h('h2', { text: title }), body); }
  function limitLines(st) { return KC.LIMITS.map(function (L) { var o = lab(L.opts, (st.limits || {})[L.id]); return o ? L.title.replace(/\?$/, '') + ': ' + o : ''; }).filter(Boolean); }
  function stepLines(st) { return (st.plan && st.plan.steps || []).map(function (x) { return x.text + (x.date ? ' (by ' + fmtDate(x.date) + ')' : ''); }); }
  function fmtDate(d) { var p = String(d).split('-'); if (p.length !== 3) return d; return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }

  /* The map itself, used by the learner's summary and by the coach view */
  function mapBlocks(st) {
    var m = model(st), t = st.trans, bento = h('div', { class: 'bento' });
    var scoreBody = h('div', null, h('div', { class: 'bigscore' }, Sc.show(m.hs.score), h('span', { class: 'outof', text: ' out of 10' })),
      m.hs.score === null ? null : h('p', { class: 'band-big', text: Sc.band(m.hs.score) }),
      m.goal.moved ? h('p', { text: 'Your own what-if: ' + Sc.show(m.goal.score) + ' out of 10 if the ' + (m.goal.moved === 1 ? 'value' : m.goal.moved + ' values') + ' you chose to move did move.' }) : null,
      h('p', { class: 'small', text: 'Worked out from your own answers about how fully your essential and important values are met today.' }));
    bento.appendChild(block('b-glow', 'Happiness score', scoreBody));
    bento.appendChild(block('b-lime', 'Essential values', ul(m.essential.map(function (x) { return x.name + (x.met ? ' (currently met: ' + x.met.toLowerCase() + ')' : ''); }))));
    bento.appendChild(block('b-blush', 'Transformation goal', h('dl', { class: 'dl' }, h('dt', { text: 'From' }), h('dd', { text: t.from || '-' }), h('dt', { text: 'To' }), h('dd', { text: t.to || '-' }), h('dt', { text: 'In my words' }), h('dd', { text: t.goal || '-' })), true));
    bento.appendChild(block('b-sun', 'Achievement', h('p', { text: t.achievement || '-' })));
    bento.appendChild(block('b-day', 'Self realisation', h('p', { text: t.selfReal || '-' })));
    bento.appendChild(block('b-mint', 'Key strengths', ul(m.cl.key.map(function (a) { return a.title; }))));
    bento.appendChild(block('b-aqua', 'Learning areas', ul(m.cl.cpd.map(function (a) { return a.title; }))));
    bento.appendChild(block('b-sun', 'What you need', ul(m.ctx.map(function (c) { return c.text + ' (' + impLabel(c.imp) + ')'; }))));
    bento.appendChild(block('b-white', 'Practical limits', ul(limitLines(st))));
    bento.appendChild(block('b-white', 'Working style', m.p.complete ? ul(m.p.dims.map(function (d) { return d.name + ': ' + d.label + '. ' + d.text; })) : h('p', { class: 'empty', text: 'Not completed' })));
    bento.appendChild(block('b-white', 'Your ranking', lbList(m.lb, 20), true));
    bento.appendChild(block('b-lime', 'Next 30 days', ul(stepLines(st)), true));
    return bento;
  }

  function viewSummary() {
    var m = model();
    if (!S.completed) { S.completed = true; KCScorm.complete(); flush(); }      // SCORM completion
    var wrap = h('div', { class: 'screen' }, head('Your map'));
    wrap.appendChild(h('div', { class: 'actions' },
      window.KC_EMBED ? h('button', { class: 'btn primary', type: 'button', onclick: backToJourney }, 'Back to my map') : null,
      h('button', { class: window.KC_EMBED ? 'btn' : 'btn primary', type: 'button', onclick: downloadPDF }, 'Download PDF summary'),
      h('button', { class: 'btn', type: 'button', onclick: downloadJSON }, 'Export JSON (optional)'),
      h('button', { class: 'btn', type: 'button', onclick: function () { openCoach(S, true); } }, 'Open coach view')));
    wrap.appendChild(h('p', { class: 'small coach-explain' }, 'Coach view is a one-page, read-only version of this map with conversation questions, made for a coach or mentor. Nothing is shared unless you choose to send them your JSON file. ', h('button', { class: 'linkbtn', type: 'button', onclick: openCoachInfo }, 'More about coach view')));
    var clarityHost = h('p');
    function drawClarity() {
      var a = S.start.clarity, b = S.start.clarityEnd;
      clarityHost.textContent = a && b ? (b > a ? 'You started at ' + a + ' and now feel ' + b + ' out of 5. Your direction feels clearer.' : (b === a ? 'You started at ' + a + ' and still feel ' + b + ' out of 5. That is useful to know. Your next step may be a conversation or a small experiment.' : 'You started at ' + a + ' and now feel ' + b + ' out of 5. Seeing more options can make things feel less certain for a while. It is worth noticing which options still draw you.')) : 'Choose a number to see how it compares with where you started.';
    }
    drawClarity();
    var chk = block('b-aqua', 'How clear do you feel now?', h('div', null, radios('clarityEnd', 'Clarity now', KC.START.clarity.map(function (c) { return { id: c.v, label: c.v, sub: c.label }; }), S.start.clarityEnd, function (v) { S.start.clarityEnd = Number(v); drawClarity(); Kelle.play('nod', 600); }, 'five'), h('div', { style: 'margin-top:12px' }, clarityHost)), true);
    wrap.appendChild(mapPicture(S, false));
    var bento = h('div', { class: 'bento' }); bento.appendChild(chk); wrap.appendChild(bento);
    /* Save and come back */
    var rd = nid(), dIn = h('input', { id: rd, type: 'date', class: 'dateIn' }); dIn.value = S.plan.returnDate || '';
    dIn.addEventListener('input', function () { S.plan.returnDate = dIn.value; queueSave(); });
    wrap.appendChild(panel('stack', h('h2', { text: 'Save and come back' }),
      h('p', { text: 'Your progress is saved as you go, so you can leave and return to this activity. A reminder helps. Pick a date and add it to your calendar, and export your JSON file if you would like a copy of your answers.' }),
      h('div', { class: 'addrow' }, h('div', null, h('label', { for: rd }, 'Come back on'), dIn),
        h('button', { class: 'btn small', type: 'button', onclick: function () { if (!dIn.value) { dIn.focus(); Kelle.say('Pick a date first and I will make the reminder.'); return; } downloadICS('return'); } }, 'Add a reminder to my calendar'))));
    wrap.appendChild(panel('', h('h2', { text: 'Before you go' }), Voice.closing().map(function (p) { return h('p', { text: p, style: 'font-family:var(--voice);font-size:1.25rem' }); })));
    wrap.appendChild(h('p', { class: 'note', text: 'This map reflects what you entered today and is a prompt for your own exploration. It is not professional career, medical or therapeutic advice.' }));
    wrap.appendChild(h('div', { class: 'navrow' }, h('button', { class: 'btn', type: 'button', onclick: function () { go('plan'); } }, 'Back'), h('span')));
    return wrap;
  }

  /* ---- Coach view: read-only, for a coach or facilitator. Opens from the summary,
         or from a learner's exported JSON file (footer link). It never changes or saves the learner's progress. ---- */
  var coachState = null, coachBack = false;
  function openCoach(st, fromSummary) { coachState = st; coachBack = !!fromSummary; render(); window.scrollTo(0, 0); try { app.focus({ preventScroll: true }); } catch (e) { app.focus(); } }
  function closeCoach() { coachState = null; render(); window.scrollTo(0, 0); }
  function viewCoach() {
    var st = coachState, m = model(st), wrap = h('div', { class: 'screen coach' });
    wrap.appendChild(h('div', { class: 'noprint actions' },
      h('button', { class: 'btn', type: 'button', onclick: closeCoach }, coachBack ? 'Back to the learner map' : 'Close coach view'),
      h('button', { class: 'btn primary', type: 'button', onclick: function () { window.print(); } }, 'Print this view')));
    wrap.appendChild(h('p', { class: 'note noprint' }, KC.COACH_INFO[0].p));
    add(wrap, head('Coach view', 'A read-only view of one learner\'s answers, with questions you could bring to a conversation. It does not change or save anything.'));
    var purposeL = lab(KC.START.purposes, st.start.purpose) || 'not said', sit = lab(KC.START.situations, st.start.situation) || 'not said', hor = lab(KC.START.horizons, st.start.horizon) || 'not said';
    var nm = (st.start.nudges || []).map(function (id) { return lab(KC.START.nudges, id); }).filter(Boolean);
    wrap.appendChild(panel('stack', h('h2', { text: 'Where they are starting' }),
      h('p', { text: 'Brings them here: ' + purposeL + '. Right now: ' + sit + '. Time horizon: ' + hor + '. Nudges: ' + (nm.length ? nm.join(', ') : 'not said') + '.' }),
      h('p', { text: 'Clarity at the start: ' + (st.start.clarity || 'not said') + ' out of 5. Clarity at the end: ' + (st.start.clarityEnd || 'not said') + ' out of 5.' }),
      h('p', { text: 'Level used: ' + (st.level ? KC.LEVELS[st.level - 1].name : 'not chosen') + '.' })));
    /* Gentle things worth exploring, drawn from their answers */
    var notes = [];
    var un = m.essential.concat(m.important).filter(function (x) { return x.met === 'No' || x.met === 'Seldom'; }).map(function (x) { return x.name; });
    if (un.length) notes.push('Values they named as essential or important that are seldom or not met: ' + un.join(', ') + '.');
    if (m.lb.length) notes.push('Their ranking currently leads with ' + m.lb.slice(0, 3).map(function (r) { return r.name; }).join(', ') + '. Ratings were their own judgement, so they are a starting point for talk, not a result.');
    if (st.start.clarity && st.start.clarityEnd && st.start.clarityEnd < st.start.clarity) notes.push('Their clarity score dropped over the journey. That can happen when options widen. It may be worth asking what has become less certain.');
    var lim = limitLines(st); if (lim.length) notes.push('Practical limits they gave: ' + lim.join('; ') + '.');
    wrap.appendChild(panel('stack', h('h2', { text: 'Worth a gentle look' }), notes.length ? ul(notes) : h('p', { class: 'empty', text: 'Not enough answers yet to point at anything.' })));
    wrap.appendChild(mapBlocks(st));
    KC.COACH_QS.forEach(function (g) { wrap.appendChild(panel('', h('h2', { text: g.h }), ul(g.qs))); });
    wrap.appendChild(h('p', { class: 'note', text: 'Kelle is a guide for exploring options. It does not diagnose, assess or offer therapy, and neither does this view. Use your own professional judgement and boundaries.' }));
    return wrap;
  }
  function loadCoachFile(file) {
    var r = new FileReader();
    r.onload = function () {
      try { var j = JSON.parse(r.result), d = j && j.data ? j.data : j; if (!d || typeof d !== 'object' || !d.values) throw new Error('bad'); openCoach(merge(Object.assign({ v: 2 }, d)), false); }
      catch (e) { var dl = document.getElementById('dlg'); clear(dl); dl.appendChild(h('h2', { id: 'dlgTitle', text: 'That file did not open' })); dl.appendChild(h('p', { text: 'Choose the JSON file a learner exported from the summary page of this activity.' })); dl.appendChild(h('div', { class: 'navrow' }, h('span'), h('button', { class: 'btn primary', type: 'button', onclick: function () { dl.close(); } }, 'Close'))); dl.showModal(); }
    };
    r.readAsText(file);
  }

  /* ---- Journey menu: jump to any screen already reached (everything once the journey is complete) ---- */
  function openJump() {
    var d = document.getElementById('dlg'); clear(d);
    d.appendChild(h('h2', { id: 'dlgTitle', text: 'Jump to a screen' }));
    d.appendChild(h('p', { text: S.completed ? 'You have been all the way round, so you can go anywhere. Your answers stay as they are.' : 'You can go back to any screen you have already reached. Screens further on open up as you get to them.' }));
    var cur = S.step;
    KC.STAGES.forEach(function (st, si) {
      var scr = stageScreens(st.id).filter(function (x) { return !x.check || true; });
      var open = scr.filter(function (x) { return screenReachable(scrIndex(x.id)); });
      var box = h('section', { class: 'jump-stop' }, h('h3', null, 'Stop ' + (si + 1) + ': ' + st.name));
      if (!open.length) box.appendChild(h('p', { class: 'small muted', text: 'Not reached yet' }));
      else box.appendChild(h('ul', { class: 'jump-list' }, open.map(function (x) {
        return h('li', null, h('button', { class: 'linkbtn', type: 'button', 'aria-current': x.id === cur ? 'true' : null, onclick: function () { d.close(); go(x.id); } }, x.t + (x.id === cur ? ' (you are here)' : '')));
      })));
      d.appendChild(box);
    });
    d.appendChild(h('div', { class: 'navrow' }, h('span'), h('button', { class: 'btn primary', type: 'button', onclick: function () { d.close(); } }, 'Close')));
    d.showModal();
  }

  /* ---- Save progress, from anywhere. SCORM already saves as you go; this forces a save now,
         shows when it happened, and offers a backup file and a come-back reminder. ---- */
  function openSave() {
    flush();
    var d = document.getElementById('dlg'); clear(d);
    var t = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    d.appendChild(h('h2', { id: 'dlgTitle', text: 'Progress saved' }));
    d.appendChild(h('p', { role: 'status', text: 'Saved at ' + t + (KCScorm.isStandalone() ? ' in this browser.' : ' in your learning system.') + ' You can close this window and come back later to pick up where you left off.' }));
    d.appendChild(h('p', { class: 'small', text: 'Want a copy as well? A backup file lets you restore your answers on another device, using "Restore progress from a file" at the bottom of the welcome page.' }));
    var rd = nid(), dIn = h('input', { id: rd, type: 'date', class: 'dateIn' }); dIn.value = S.plan.returnDate || '';
    dIn.addEventListener('input', function () { S.plan.returnDate = dIn.value; queueSave(); });
    d.appendChild(h('div', { class: 'stack' },
      h('button', { class: 'btn', type: 'button', onclick: downloadBackup }, 'Download a backup file'),
      h('div', null, h('label', { for: rd }, 'Remind me to come back on'), dIn),
      h('button', { class: 'btn', type: 'button', onclick: function () { if (!dIn.value) { dIn.focus(); return; } downloadICS('return'); } }, 'Add the reminder to my calendar')));
    d.appendChild(h('div', { class: 'navrow' }, h('span'), h('button', { class: 'btn primary', type: 'button', onclick: function () { d.close(); } }, 'Done')));
    d.showModal();
  }
  function downloadBackup() {
    saveBlob('career-explorer-backup.json', new Blob([JSON.stringify({ app: KC.APP.title, version: KC.APP.version, exportedAt: new Date().toISOString(), level: S.level, data: S }, null, 2)], { type: 'application/json' }));
  }
  function restoreFile(file) {
    var r = new FileReader(), d = document.getElementById('dlg');
    r.onload = function () {
      clear(d);
      try {
        var j = JSON.parse(r.result), dd = j && j.data ? j.data : j; if (!dd || typeof dd !== 'object' || !dd.values) throw new Error('bad');
        var next = merge(Object.assign({ v: 2 }, dd));
        d.appendChild(h('h2', { id: 'dlgTitle', text: 'Restore this progress?' }));
        d.appendChild(h('p', { text: 'This replaces the answers currently in this activity with the ones in your file.' }));
        d.appendChild(h('div', { class: 'navrow' }, h('button', { class: 'btn', type: 'button', onclick: function () { d.close(); } }, 'Keep what is here'),
          h('button', { class: 'btn primary', type: 'button', onclick: function () { S = next; coachState = null; d.close(); flush(); go(S.level && S.step !== 'welcome' ? S.step : 'start-1'); } }, 'Restore')));
      } catch (e) {
        d.appendChild(h('h2', { id: 'dlgTitle', text: 'That file did not open' }));
        d.appendChild(h('p', { text: 'Choose a backup or JSON file saved from this activity.' }));
        d.appendChild(h('div', { class: 'navrow' }, h('span'), h('button', { class: 'btn primary', type: 'button', onclick: function () { d.close(); } }, 'Close')));
      }
      d.showModal();
    };
    r.readAsText(file);
  }

  /* ---- What coach view is, in plain words ---- */
  function openCoachInfo() {
    var d = document.getElementById('dlg'); clear(d);
    d.appendChild(h('h2', { id: 'dlgTitle', text: 'What is coach view?' }));
    KC.COACH_INFO.forEach(function (x) { d.appendChild(h('h3', { text: x.h })); d.appendChild(h('p', { text: x.p })); });
    d.appendChild(h('div', { class: 'navrow' }, h('button', { class: 'btn', type: 'button', onclick: function () { d.close(); } }, 'Close'),
      h('button', { class: 'btn primary', type: 'button', onclick: function () { d.close(); var cf = document.getElementById('coachFile'); cf.value = ''; cf.click(); } }, 'Open a learner file')));
    d.showModal();
  }

  /* ---- Accessibility statement dialog (text lives in KC.A11Y in data.js) ---- */
  function openA11y() {
    var d = document.getElementById('dlg'); clear(d);
    d.appendChild(h('h2', { id: 'dlgTitle', text: 'Accessibility statement' }));
    KC.A11Y.forEach(function (x) { d.appendChild(h('h3', { text: x.h })); d.appendChild(h('p', { text: x.p })); });
    d.appendChild(h('div', { class: 'navrow' }, h('span'), h('button', { class: 'btn primary', type: 'button', onclick: function () { d.close(); } }, 'Close')));
    d.showModal();
  }

  /* ======================================================== downloads */
  function saveBlob(name, blob) {
    try { var url = URL.createObjectURL(blob), a = h('a', { href: url, download: name }); document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function () { URL.revokeObjectURL(url); }, 4000); return true; }
    catch (e) { return false; }
  }
  /* Calendar file (.ics). kind 'return' = one reminder to come back; otherwise the 30-day steps.
     Steps with no date are spread over the next 30 days. */
  function icsEsc(t) { return String(t).replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  function ymd(d) { return d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2); }
  function downloadICS(kind) {
    var ev = [], now = new Date();
    if (kind === 'return') ev.push({ t: 'Return to my Career Change Explorer', d: S.plan.returnDate, n: 'Pick up where I left off in the learning system. My progress is saved there.' });
    else S.plan.steps.forEach(function (x, i) { var d = x.date; if (!d) { var t = new Date(now.getTime() + [7, 14, 28][i] * 86400000); d = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); } ev.push({ t: x.text, d: d, n: 'A step from my Career Change Explorer map.' }); });
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Career Change Explorer//EN', 'CALSCALE:GREGORIAN'];
    ev.forEach(function (e, i) {
      var p = e.d.split('-'), s0 = new Date(+p[0], +p[1] - 1, +p[2]), s1 = new Date(+p[0], +p[1] - 1, +p[2] + 1);
      L.push('BEGIN:VEVENT', 'UID:cce-' + now.getTime() + '-' + i + '@career-change-explorer', 'DTSTAMP:' + now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART;VALUE=DATE:' + ymd(s0), 'DTEND;VALUE=DATE:' + ymd(s1), 'SUMMARY:' + icsEsc(e.t), 'DESCRIPTION:' + icsEsc(e.n), 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    saveBlob(kind === 'return' ? 'career-explorer-reminder.ics' : 'career-explorer-next-steps.ics', new Blob([L.join('\r\n')], { type: 'text/calendar' }));
  }
  function downloadJSON() {
    var m = model(), out = { app: KC.APP.title, version: KC.APP.version, exportedAt: new Date().toISOString(), level: S.level, data: S, results: { happiness: m.hs, strengths: m.cl, personality: m.p, leaderboard: m.lb } };
    var txt = JSON.stringify(out, null, 2);
    if (!saveBlob('career-explorer-profile.json', new Blob([txt], { type: 'application/json' }))) {
      var d = document.getElementById('dlg'); clear(d); d.appendChild(h('h2', { id: 'dlgTitle', text: 'Copy your JSON' }));
      var ta = h('textarea', { rows: 10, 'aria-label': 'JSON export' }); ta.value = txt; d.appendChild(ta);
      d.appendChild(h('div', { class: 'navrow' }, h('span'), h('button', { class: 'btn primary', type: 'button', onclick: function () { d.close(); } }, 'Close'))); d.showModal();
    }
  }
  function downloadPDF() {
    var m = model(), D = new KC.PDF.Doc({ footer: KC.APP.title + ': a reflection tool, not therapy or professional advice' });
    D.banner('Your career exploration map', KC.LEVELS[S.level - 1].name + ', ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }));
    D.heading('Starting point');
    D.para('Brings me here: ' + (lab(KC.START.purposes, S.start.purpose) || 'not said') + '. Where I am now: ' + (lab(KC.START.situations, S.start.situation) || 'not said') + '. Time horizon: ' + (lab(KC.START.horizons, S.start.horizon) || 'not said') + '.');
    D.para('Clarity at the start: ' + (S.start.clarity || 'not said') + ' out of 5. Clarity now: ' + (S.start.clarityEnd || 'not said') + ' out of 5.');
    D.heading('Happiness score'); D.para(m.hs.score === null ? 'Not calculated' : Sc.show(m.hs.score) + ' out of 10 (' + Sc.band(m.hs.score).toLowerCase() + ')', { size: 20, bold: true, color: '#004D8A' });
    D.para('Worked out from your own answers about how fully your essential and important values are met today.');
    if (m.goal.moved) D.para('Your own what-if: ' + Sc.show(m.goal.score) + ' out of 10 if the values you chose to move did move.');
    D.heading('Essential values'); D.bullets(m.essential.map(function (x) { return x.name + (x.met ? ' (currently met: ' + x.met.toLowerCase() + ')' : ''); }));
    if (m.avoid.length) { D.heading('Things I would rather avoid'); D.bullets(m.avoid.map(function (x) { return x.name; })); }
    D.heading('Transformation goal'); D.label('From'); D.para(S.trans.from || '-'); D.label('To'); D.para(S.trans.to || '-'); D.label('In my words'); D.para(S.trans.goal || '-');
    D.heading('Achievement'); D.para(S.trans.achievement || '-');
    D.heading('Self realisation'); D.para(S.trans.selfReal || '-');
    D.heading('Key strengths'); D.bullets(m.cl.key.map(function (a) { return a.title; }));
    D.heading('Learning areas'); D.bullets(m.cl.cpd.map(function (a) { return a.title; }));
    D.heading('What I need from the work'); D.bullets(m.ctx.map(function (c) { return c.text + ' (' + impLabel(c.imp) + ')'; }));
    var lim = limitLines(S); if (lim.length) { D.heading('Practical limits'); D.bullets(lim); }
    D.heading('Working style');
    if (m.p.complete) m.p.dims.forEach(function (d) { D.label(d.name + ': ' + d.label); D.para(d.text); }); else D.para('Not completed');
    D.heading('My ranking');
    if (m.lb.length) m.lb.slice(0, 10).forEach(function (r) { D.bar(r.rank + '. ' + r.name, r.pct, r.pct + '%'); }); else D.para('No options added');
    var steps = stepLines(S); if (steps.length) { D.heading('My next 30 days'); D.bullets(steps); }
    D.heading('Kelle’s closing reflection'); Voice.closing().forEach(function (p) { D.para(p); });
    if (!saveBlob('career-explorer-map.pdf', new Blob([D.build()], { type: 'application/pdf' }))) alert('Your browser blocked the download.');
  }

  /* ===================================================== level switch */
  function askLevel() {
    var d = document.getElementById('dlg'); clear(d);
    d.appendChild(h('h2', { id: 'dlgTitle', text: 'Switch level?' }));
    d.appendChild(h('p', { text: 'You can change level at any time. Your answers are kept, and you stay on this screen. Questions and options will change to suit the level you pick.' }));
    var grid = h('div', { class: 'stack' });
    KC.LEVELS.forEach(function (L) {
      grid.appendChild(h('button', { class: 'btn' + (S.level === L.id ? ' primary' : ''), type: 'button', style: 'width:100%', 'aria-pressed': String(S.level === L.id),
        onclick: function () { d.close(); if (L.id !== S.level) { S.level = L.id; go(S.step === 'welcome' ? 'val-sort' : S.step); } } }, 'Level ' + L.id + ': ' + L.name + ' (' + L.time + ')'));
    });
    d.appendChild(grid);
    d.appendChild(h('div', { class: 'navrow' }, h('span'), h('button', { class: 'linkbtn', type: 'button', onclick: function () { d.close(); } }, 'Keep my current level')));
    d.showModal();
  }

  /* ============================================================= render */
  var VIEWS = { welcome: viewWelcome, 'start-1': viewStart1, 'start-2': viewStart2, 'start-3': viewStart3, level: viewLevel,
    'val-sort': viewValSort, 'val-A': viewValAvoid, 'val-duel': viewDuel, 'val-met': viewValMet, 'val-check': viewValCheck,
    'dir-1': viewDir1, 'dir-2': viewDir2, 'dir-check': viewDirCheck, 'str-deck': viewGrid, 'str-check': viewStrCheck, ctx: viewCtx, limits: viewLimits, 'ctx-check': viewCtxCheck,
    'sty-q': viewStyle, 'sty-check': viewStyCheck, 'paths-pick': viewPathsPick, 'paths-rate': viewPathsRate, 'paths-check': viewPathsCheck, plan: viewPlan, summary: viewSummary, coach: viewCoach };

  function render() {
    scoreEl = null;
    if (!VIEWS[S.step] || S.step === 'coach') S.step = 'welcome';
    var coach = !!coachState, view = coach ? 'coach' : S.step;
    var welcome = S.step === 'welcome' && !coach;
    var noRail = welcome || coach;
    journey.classList.toggle('is-welcome', noRail);
    routebar.hidden = noRail; if (noRail) { document.getElementById('stoppill').hidden = true; document.getElementById('topbar').hidden = true; }
    clear(app);
    if (!welcome && !coach) {
      Kelle.bind(railRefs.typed, railRefs.live, railRefs.ghost);
      updateRail();
    }
    app.appendChild(VIEWS[view]());
    if (!welcome && !coach) {
      updateRail();
      var scr = SCR[scrIndex(S.step)];
      kelleSpeak(S.step);
      Kelle.play(scr.check ? 'celebrate' : 'transition', 0);
      setTimeout(function () { if (S.step === scr.id) Kelle.play('breathe', 0); }, scr.check ? 2400 : 1500);
    } else { journey.setAttribute('data-stage', 'start'); }
    var lb = document.getElementById('levelBtn');
    lb.hidden = !S.level || coach; document.getElementById('saveBtn').hidden = !S.level || coach || welcome; clear(lb); if (S.level) lb.appendChild(h('span', null, 'Level ' + S.level, h('span', { class: 'ln', text: ': ' + KC.LEVELS[S.level - 1].name })));
    updateMapBtn();
    document.title = (coach ? 'Coach view | ' : (welcome ? '' : SCR[scrIndex(S.step)].t + ' | ')) + KC.APP.title;
  }

  /* ============================================================== start */
  function start() {
    document.getElementById('brand').innerHTML = Kelle.markup(40, false) + '<span class="t">' + KC.APP.title + '</span>';
    document.getElementById('levelBtn').addEventListener('click', askLevel);
    document.getElementById('a11yBtn').addEventListener('click', openA11y);
    document.getElementById('stoppill').addEventListener('click', openJump);
    document.getElementById('saveBtn').addEventListener('click', openSave);
    document.getElementById('mapBtn').addEventListener('click', openMap);
    installDrag();
    document.getElementById('coachBtn').addEventListener('click', openCoachInfo);
    var rf = document.getElementById('restoreFile');
    document.getElementById('restoreBtn').addEventListener('click', function () { rf.value = ''; rf.click(); });
    rf.addEventListener('change', function () { if (rf.files && rf.files[0]) restoreFile(rf.files[0]); });
    var cf = document.getElementById('coachFile');
    cf.addEventListener('change', function () { if (cf.files && cf.files[0]) loadCoachFile(cf.files[0]); });
    KCScorm.init();                                    // SCORM INIT
    S = merge(KCScorm.load());                         // resume from cmi.suspend_data
    var E = window.KC_EMBED;
    if (E) {                                           /* opened from the growth journey */
      if (!S.level && E.lv) S.level = E.lv;
      var anyPlaced = Object.keys(S.values).some(function (g) { return S.values[g].length; }), st0 = sortSt('val'); st0.short = st0.short || [];
      if (E.v.length && !anyPlaced && !st0.short.length) st0.short = E.v.filter(function (n) { return KC.VALUES.indexOf(n) >= 0; });
      if (S.step === 'welcome') S.step = 'start-1';
      var bj = document.getElementById('backJourney'); bj.hidden = false; bj.addEventListener('click', backToJourney);
    }
    var loc = KCScorm.location();
    if (S.level && loc && VIEWS[loc]) S.step = loc;
    if (!S.level && scrIndex(S.step) > scrIndex('level')) S.step = 'welcome';
    buildRail();
    if (E) { render(); return; }
    var resume = S.step; if (resume !== 'welcome' && S.level) { S.step = 'welcome'; render(); S.step = resume; flushQuiet(); } else render();
  }
  function flushQuiet() { /* keep the saved location; the welcome screen offers "Pick up where I left off" */ }
  function backToJourney() { flush(); try { window.parent.KelleCareer.close(); } catch (e) { history.back(); } }
  /* What the growth map shows from this path. Read by the growth tool when you go back. */
  /* Values chosen in the growth journey after this path was first opened. Only used if nothing is picked here yet. */
  window.KCareerSeed = function (v) {
    var anyPlaced = Object.keys(S.values).some(function (g) { return S.values[g].length; }), st = sortSt('val'); st.short = st.short || [];
    if (anyPlaced || st.short.length || !v || !v.length) return false;
    st.short = v.filter(function (n) { return KC.VALUES.indexOf(n) >= 0; }); if (window.KC_EMBED) KC_EMBED.v = st.short.slice(); queueSave();
    if (S.step === 'val-sort') render(); return true;
  };
  window.KCareerResult = function () {
    var m = model();
    return { level: S.level, step: S.step, completed: !!S.completed, essential: m.essential.map(function (x) { return x.name; }),
      top: m.lb.slice(0, 3).map(function (r) { return r.name; }), steps: S.plan.steps.map(function (x) { return x.text; }).filter(Boolean) };
  };
  window.KC.__debug = { state: function () { return S; }, go: function (id) { go(id); } };
  start();
})();

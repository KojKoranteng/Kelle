/* ==========================================================================
   SCORING LOGIC  -  WHERE TO ADJUST SCORING
   --------------------------------------------------------------------------
   Reproduces the Excel prototype:
   • Happiness score  (sheet "1. Values", cell B9 = SUM of HS calc)
   • Strengths quadrant classification (sheet "2. Key strengths")
   • Role score = Σ criterion weight × fit points  (sheet "5. Analysis")
   All weights live in KC.WEIGHTS below.
   ========================================================================== */
window.KC = window.KC || {};

KC.WEIGHTS = {
  /* Importance weights. NOTE: the sheet legend says Avoid = -3 but the sheet
     formulas actually use -4, so -4 is used here. Change to -3 if you prefer. */
  importance: { E: 4, I: 3, N: 2, A: -4 },
  /* Fit points per role/criterion rating (S/M/W/none), as in the sheet */
  fit: { S: 5, M: 3, W: 1, '': 0 },
  /* Strength weights - in the sheet the learner types these; here they are
     defaulted so learners are not asked to weight 30 items by hand. */
  strength: { key: 3, cpd: 2, avoid: -3 },
  /* Weight of "this role suits my working style" (personality criterion) */
  personality: 3
};

KC.Scoring = (function () {
  'use strict';
  var W = KC.WEIGHTS;

  function metScore(id) {
    for (var i = 0; i < KC.MET.length; i++) if (KC.MET[i].id === id) return KC.MET[i].score;
    return null;
  }

  function slotsFor(state, gid) {
    var g = state.values[gid] || [];
    return g.filter(function (s) { return s && s.name; });
  }

  /* ---- HAPPINESS SCORE ------------------------------------------------
     Sheet: SUM of met-scores of the 5 Essential + 5 Important values (max 10).
     Here: sum ÷ number of Essential/Important values answered × 10, so every
     level (3 + 3 values at Quick Scan, 5 + 5 otherwise) is out of 10.      */
  function happiness(state) {
    var rows = slotsFor(state, 'E').concat(slotsFor(state, 'I'));
    var total = 0, n = 0;
    rows.forEach(function (s) {
      var m = metScore(s.met);
      if (m !== null) { total += m; n++; }
    });
    if (!n) return { score: null, answered: 0, unmetEssential: [], unmetImportant: [] };
    var unmetE = slotsFor(state, 'E').filter(function (s) { return s.met === 'No' || s.met === 'Seldom'; }).map(function (s) { return s.name; });
    var unmetI = slotsFor(state, 'I').filter(function (s) { return s.met === 'No' || s.met === 'Seldom'; }).map(function (s) { return s.name; });
    return { score: Math.round((total / n) * 100) / 10, answered: n, unmetEssential: unmetE, unmetImportant: unmetI };
  }

  /* ---- "IF IT WENT TO PLAN" SCORE ----------------------------------------
     The learner can say where they would like each Essential/Important value to
     be (slot.goal = a KC.MET id). This reruns the same sum using those goals for
     the values they chose to move. It is their own what-if, not a prediction.   */
  function happinessGoal(state) {
    var rows = slotsFor(state, 'E').concat(slotsFor(state, 'I'));
    var total = 0, n = 0, moved = 0;
    rows.forEach(function (s) {
      var m = metScore(s.met); if (m === null) return;
      var g = s.goal ? metScore(s.goal) : null;
      if (g !== null && g > m) { total += g; moved++; } else total += m;
      n++;
    });
    if (!n) return { score: null, moved: 0 };
    return { score: Math.round((total / n) * 100) / 10, moved: moved };
  }
  /* Whole number and plain words for the learner (decimals mean little) */
  function band(score) {
    if (score === null) return '';
    if (score >= 9) return 'Very well met';
    if (score >= 7) return 'Mostly in place';
    if (score >= 4) return 'A mixed picture';
    return 'Plenty of room';
  }
  function show(score) { return score === null ? '-' : String(Math.round(score)); }

  /* ---- STRENGTHS CLASSIFICATION (interest × skill, 1-3) ---------------
     Key strengths : interest 3 & skill 3
     CPD areas     : interest 3 & skill 1-2
     Minimise      : interest 1-2 & skill 3 ("easy but can be mundane")
     Avoid         : interest 1 & skill 1
     Anything else is left unclassified, as in the sheet.                    */
  function classify(state) {
    var out = { key: [], cpd: [], minimise: [], avoid: [], rated: 0 };
    (window.KC_ACTIVITIES || []).forEach(function (cat) {
      cat.items.forEach(function (a) {
        var r = state.strengths[a.id];
        if (!r || !r.i || !r.s) return;
        out.rated++;
        var item = { id: a.id, title: a.title, cat: cat.name };
        if (r.i === 3 && r.s === 3) out.key.push(item);
        else if (r.i === 3 && r.s < 3) out.cpd.push(item);
        else if (r.i < 3 && r.s === 3) out.minimise.push(item);
        else if (r.i === 1 && r.s === 1) out.avoid.push(item);
      });
    });
    return out;
  }

  /* ---- PERSONALITY ---------------------------------------------------- */
  function activeQuestions(level) {
    return KC.PERS_QS.filter(function (q) { return q.lv <= level; });
  }
  function personality(state) {
    var qs = activeQuestions(state.level);
    var dims = KC.PERS_DIMS.map(function (d) {
      var sum = 0, n = 0;
      qs.forEach(function (q) {
        var a = state.pers[q.id];
        if (q.dim === d.id && a) { sum += (a - 3) * q.pole; n++; }
      });
      var val = n ? sum / (n * 2) : null;            // -1 … +1
      var label = null, text = null, strength = null;
      if (val !== null) {
        var abs = Math.abs(val);
        strength = abs < 0.25 ? 'balanced' : (abs < 0.6 ? 'leans' : 'clear');
        if (strength === 'balanced') { label = 'Balanced'; text = d.midText; }
        else if (val > 0) { label = d.hi; text = d.hiText; }
        else { label = d.lo; text = d.loText; }
      }
      return { id: d.id, name: d.name, hi: d.hi, lo: d.lo, value: val, label: label, text: text, strength: strength, answered: n };
    });
    var complete = dims.every(function (d) { return d.value !== null; });
    return { dims: dims, complete: complete, answered: qs.filter(function (q) { return state.pers[q.id]; }).length, total: qs.length };
  }

  /* ---- CRITERIA used when scoring a path (role or course) -------------
     What gets scored depends on the level (KC.LEVELS[n].crit in data.js):
     values groups, contextual requirements, key / CPD / avoid strengths, and
     personality fit. Quick Scan scores fewer items so it stays quick.        */
  function criteria(state) {
    var cfg = KC.LEVELS[Math.max(1, state.level) - 1].crit, list = [];
    KC.GROUPS.forEach(function (g) {
      if (g.id === 'NI' || cfg.groups.indexOf(g.id) < 0) return;
      slotsFor(state, g.id).forEach(function (s) {
        list.push({ key: 'v:' + g.id + ':' + s.name, kind: 'Values', group: g.name, label: s.name, weight: W.importance[g.id] });
      });
    });
    state.ctx.forEach(function (c, i) {
      if (c.text && c.imp && cfg.ctx.indexOf(c.imp) >= 0) list.push({ key: 'c:' + i, kind: 'Needs', group: 'What you need', label: c.text, weight: W.importance[c.imp] });
    });
    var cl = classify(state);
    cl.key.slice(0, cfg.key).forEach(function (a) { list.push({ key: 's:' + a.id, kind: 'Strengths', group: 'Key strengths', label: a.title, cat: a.cat, weight: W.strength.key }); });
    cl.cpd.slice(0, cfg.cpd).forEach(function (a) { list.push({ key: 's:' + a.id, kind: 'Strengths', group: 'Learning areas', label: a.title, cat: a.cat, weight: W.strength.cpd }); });
    cl.avoid.slice(0, cfg.avoid).forEach(function (a) { list.push({ key: 's:' + a.id, kind: 'Strengths', group: 'Things to avoid', label: a.title, cat: a.cat, weight: W.strength.avoid }); });
    if (personality(state).complete) list.push({ key: 'p', kind: 'Working style', group: 'Working style', label: 'Suits my working style', weight: W.personality });
    return list;
  }

  /* ---- PATH SCORE: sum of weight x fit points (S 5, M 3, W 1, none 0) --- */
  function roleScore(role, crit) {
    var score = 0, max = 0, rated = 0;
    crit.forEach(function (c) {
      var f = (role.ratings && role.ratings[c.key]) || '';
      if (f) rated++;
      score += c.weight * W.fit[f];
      if (c.weight > 0) max += c.weight * W.fit.S;
    });
    var pct = max > 0 ? Math.max(0, Math.round((score / max) * 100)) : 0;
    return { score: score, pct: pct, rated: rated, total: crit.length };
  }

  function leaderboard(state) {
    var crit = criteria(state);
    var rows = state.paths.filter(function (r) { return r.name && r.name.trim(); }).map(function (r, idx) {
      var s = roleScore(r, crit);
      return { name: r.name.trim(), kind: r.kind || 'role', idx: idx, score: s.score, pct: s.pct, rated: s.rated, total: s.total };
    });
    rows.sort(function (a, b) { return b.score - a.score || a.idx - b.idx; });
    rows.forEach(function (r, i) { r.rank = i + 1; });
    return rows;
  }

  return { happiness: happiness, happinessGoal: happinessGoal, band: band, show: show, classify: classify, personality: personality, activeQuestions: activeQuestions,
           criteria: criteria, roleScore: roleScore, leaderboard: leaderboard, metScore: metScore };
})();

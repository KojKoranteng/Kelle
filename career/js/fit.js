/* ==========================================================================
   SUGGESTED FITS  -  WHERE TO ADJUST HOW "GIVE ME A STARTING POINT" WORKS
   --------------------------------------------------------------------------
   For a role or course picked from the starter list, this compares each thing
   being rated (a value, a need, a strength area) with the general pattern for
   that area of work in KC.FAMILY_TAGS (data.js). It only ever fills in boxes the
   learner has left empty, and everything it fills in is marked "suggested" so
   the learner can see it and change it. Options the learner typed themselves
   get no suggestions. Courses are capped at Medium because a course is a route,
   not the work itself.
   ========================================================================== */
window.KC = window.KC || {};
KC.Fit = (function () {
  'use strict';
  function famOf(path) {
    var f = String(path.id || '').split(':')[0];
    return KC.FAMILY_TAGS[f] ? f : '';
  }
  function has(list, x) { return list && list.indexOf(x) >= 0; }

  /* Returns {criterionKey: 'S' | 'M' | 'W'} for the empty boxes it can suggest */
  function suggest(path, crit) {
    var fam = famOf(path), out = {};
    if (!fam) return out;
    var T = KC.FAMILY_TAGS[fam], course = path.kind === 'course';
    crit.forEach(function (c) {
      if (path.ratings && path.ratings[c.key]) return;       // never overwrite the learner
      var v = '';
      if (c.kind === 'Values') {
        if (c.group === 'Important to avoid') { if (has(T.cons, c.label)) v = 'M'; }
        else if (has(T.values, c.label)) v = (c.group === 'Nice to have') ? 'M' : 'S';
      } else if (c.kind === 'Needs') {
        if (c.weight > 0 && has(T.needs, c.label)) v = 'S';
      } else if (c.kind === 'Strengths' && c.cat) {
        if (has(T.p, c.cat)) v = 'S'; else if (has(T.s, c.cat)) v = 'M';
      }
      if (course && v === 'S') v = 'M';
      if (v) out[c.key] = v;
    });
    return out;
  }
  return { suggest: suggest, family: famOf };
})();

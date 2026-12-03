/* ==========================================================================
   KELLE: avatar control and voice
   --------------------------------------------------------------------------
   WHERE KELLE'S AVATAR ANIMATIONS ARE DEFINED
     Shapes and keyframes : css/styles.css, section "KELLE AVATAR"
     State switching      : KC.Kelle.play(state) below
   States (set as data-state on every avatar that has the class "live"):
     breathe   : the resting state, a slow soft swell
     speak     : shapes bob in turn and the scribble line wiggles while Kelle types
     nod       : a quick acknowledgement when the learner picks or answers something
     transition: a shape-shift when moving between stops
     celebrate : a burst when a stop is finished
     pause     : a slow fade when the learner takes a moment
   Reduced motion: all animation is switched off in CSS and text appears at once.

   WHERE KELLE'S WORDS LIVE: KC.Voice, below.
     Reflect, not interpret. Invite, not push. Guide, not direct.
     Encourage, not soothe. Stay future focused.
     Kelle never diagnoses, promises emotional outcomes, implies therapeutic
     support or creates dependency.
   ========================================================================== */
window.KC = window.KC || {};

KC.Kelle = (function () {
  'use strict';
  var timer = null, typeTimer = null, lineEl = null, liveEl = null, ghostEl = null, lastText = '';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Avatar markup: three soft shapes, a scribble line and two sparks.
     Pass live = true for avatars that should animate. */
  function markup(size, live) {
    return '<span class="kelle' + (live ? ' live' : '') + '" data-state="breathe" style="--k-size:' + (size || 64) + 'px" aria-hidden="true">' +
      '<span class="k-shape k-s1"></span><span class="k-shape k-s2"></span><span class="k-shape k-s3"></span>' +
      '<svg class="k-line" viewBox="0 0 64 64" focusable="false"><path d="M12 40 C 19 18, 26 18, 28 34 C 30 21, 39 19, 43 30 C 45 36, 49 38, 53 31" /></svg>' +
      '<i class="k-spark k-p1"></i><i class="k-spark k-p2"></i><i class="k-spark k-p3"></i></span>';
  }

  /* Play an animation state on the live avatars; fall back to breathe after `ms` (0 = stay) */
  function play(state, ms) {
    var els = document.querySelectorAll('.kelle.live');
    clearTimeout(timer);
    for (var i = 0; i < els.length; i++) els[i].setAttribute('data-state', state);
    if (ms) timer = setTimeout(function () { play('breathe', 0); }, ms);
  }

  function bind(visibleLine, liveRegion, ghost) { lineEl = visibleLine; liveEl = liveRegion; ghostEl = ghost; lastText = ''; }

  /* Kelle speaks: types the line word by word (visible, hidden from screen readers)
     while the full line goes into a polite live region for assistive technology. */
  function say(text) {
    if (!lineEl || text === lastText) return;
    lastText = text;
    clearInterval(typeTimer);
    if (liveEl) liveEl.textContent = text;
    if (ghostEl) ghostEl.textContent = text;   // invisible copy that reserves the bubble's height
    var words = text.split(' ');
    if (reduce || words.length < 2) { lineEl.textContent = text; return; }
    var i = 0; lineEl.textContent = '';
    play('speak', 0);
    typeTimer = setInterval(function () {
      i++;
      lineEl.textContent = words.slice(0, i).join(' ');
      if (i >= words.length) { clearInterval(typeTimer); play('breathe', 0); }
    }, 38);
  }

  return { markup: markup, play: play, bind: bind, say: say };
})();

/* ==========================================================================
   Kelle's words. `line` is what Kelle says out loud on arrival. `more` opens
   under "Tell me more". Functions receive the learner state.
   Style: write like a warm, plain-speaking guide. Reflect what the learner chose
   in flowing sentences ("your strengths appear to gather around..."), never in
   numbered lists. Stay future focused and never diagnose or promise outcomes.
   ========================================================================== */
KC.Voice = {
  disclaimer: 'Kelle is a guide for exploring your career options. Kelle is not a therapist or counsellor and cannot offer diagnosis, treatment or emotional support. If something here brings up difficult feelings, a qualified professional or someone you trust is the right person to talk to.',

  welcome: 'Hello, I am Kelle. I will walk the route with you: what matters to you, what you are good at, and where that could lead.',

  stopIntro: function () { return ''; },

  screens: {
    'start-1': { line: 'First, what brings you here? There is no wrong answer. It shapes the examples I show you later.',
                 more: 'Whether you are starting out, changing direction or building something of your own, the journey has the same eight stops. Your answer changes my suggestions, not the questions.' },
    'start-2': { line: 'Tell me a little about where you are now, and what is nudging you. Choose up to three nudges.',
                 more: 'Knowing what is nudging you helps when we compare options later. Nothing here is a test.' },
    'start-3': { line: 'Last of the starting questions: how clear do you feel about your direction, and when would you like to move?',
                 more: 'We will look at clarity again at the end, so you can see whether anything has shifted.' },
    'level':   { line: 'Every level walks the whole route. A deeper level just asks more at each stop. You can change level at any time.',
                 more: 'Quick Scan is a good first lap. You can come back for a deeper one, and your answers stay with you.' },
    'val-sort':{ line: 'Values are the things we hold dear. First, look at the whole spread and tap every one that speaks to you. Then you will sort them into boxes.',
                 more: 'Choose a few more than the boxes can hold, then narrow down in the sorting step. If you are torn, ask which one you would keep if you could only keep one. Boxes have room for a set number at this level, so you will naturally weigh them up. You can move any card later.' },
    'val-A':   { line: 'This one is different: what would you most like to steer clear of? Look through them all, tap the ones you would avoid, then narrow to your top few.',
                 more: 'A few cards, like Competition or Authority, are things some people want and others would rather avoid. Your avoid list is just as useful as your essentials when you compare options.' },
    'val-duel':{ line: 'Now a different way of looking at your values. Two at a time, which matters more right now? Go with your gut.',
                 more: 'This puts your essential and important values in an order. The order shows up as the size of the stones on your map. It can change from one week to the next, and that is fine.' },
    'val-met': { line: 'Now, for each value: is it being met in your life at the moment? Rough answers are fine.',
                 more: 'The score at the top is worked out from your answers. It shows how fully the values you called essential and important are showing up today. It is a snapshot, not a verdict on you.' },
    'dir-1':   { line: 'Your values give us a starting point. Now let us look ahead. Have a read of what you have told me, then say what you want to move from and to.', more: 'Plain words work best. You can come back and sharpen them later.' },
    'dir-2':   { line: 'Two more questions about what success looks like for you. A few words is plenty.', more: 'These definitions are yours. They become part of your map at the end.' },
    'str-deck':{ line: 'Here come the activity cards, one at a time. Place each on the grid: how much you enjoy it, and how good you feel at it. The next card appears by itself.',
                 more: 'Your sweet spot is the top right: you love it and you are strong at it. If a card does not apply to you, skip it. You can move any card afterwards from the list under the grid.' },
    'ctx':     { line: 'Beyond the work itself, what does a role need to be like to suit your life? Look through them all and tap the ones that matter, then place each by how much it matters.',
                 more: 'Think about where, when and how you work, and the money you need. You can add your own too, and change your shortlist at any point.' },
    'limits':  { line: 'A little reality, which helps more than it hurts: what are your practical limits right now?',
                 more: 'These do not change your scores. They show up on your map and in your next steps so the plan fits your life.' },
    'sty-q':   { line: 'These statements are about working preferences. Choose the answer that feels closest today. First instincts are usually fine.',
                 more: 'This is not a test and does not measure ability. It describes how you like to work, so we can see which options suit that.' },
    'paths-rate': { line: 'One option at a time. Say how strongly each one connects with what you told me. Not sure? Ask me for a starting point, then change anything.',
                    more: 'Strong counts most. Leave anything that does not apply on None. When you finish the last card, I will reveal your ranking, and you can come back to any card.' },
    'plan':    { line: 'Ideas are good. Small steps are better. Pick up to three things you could do in the next 30 days.',
                 more: 'Talking to someone who already does the work is often the most useful step. Their week will tell you more than any job description.' }
  },

  pickProgress: function (n, cap) {
    if (n === 0) return null;
    if (n < cap) return n + ' of ' + cap + ' chosen. ' + (cap - n) + ' to go.';
    return 'That is your set of ' + cap + '. Swap any time, or carry on when you are ready.';
  },

  pathsPick: function (purpose) {
    var base = 'Time to look at where this could lead. Tap anything that makes you curious and it joins your shortlist. You can also search.';
    if (purpose === 'self') return base + ' Business ideas are in there too.';
    if (purpose === 'retrain') return base + ' Courses count as much as roles.';
    if (purpose === 'find') return base + ' Apprenticeships and entry routes are in the mix.';
    return base;
  },

  /* A friendly recap of what the learner has said so far, to help them write their own insights */
  blurb: function (S) {
    var who = { find: 'looking for a career', retrain: 'thinking about changing or retraining', self: 'thinking about working for yourself', unsure: 'not sure yet where this is heading' }[S.start.purpose] || 'exploring';
    var nm = {}; KC.START.nudges.forEach(function (n) { nm[n.id] = n.label.toLowerCase(); });
    var out = [], nudges = (S.start.nudges || []).map(function (n) { return nm[n]; }).filter(Boolean);
    out.push('You are ' + who + (nudges.length ? ', and what is nudging you is ' + list(nudges) + '.' : '.'));
    function names(g) { return (S.values[g] || []).map(function (s) { return s.name; }); }
    var E = names('E'), I = names('I'), A = names('A');
    if (E.length) out.push('Your essentials are ' + list(E) + (I.length ? ', with ' + list(I.slice(0, 4)) + ' close behind.' : '.'));
    var un = (S.values.E || []).concat(S.values.I || []).filter(function (s) { return s.met === 'No' || s.met === 'Seldom'; }).map(function (s) { return s.name; });
    if (un.length) out.push('Right now, ' + list(un.slice(0, 4)) + (un.length === 1 ? ' is' : ' are') + ' not showing up much in your day to day.');
    if (A.length) out.push('You would rather steer clear of ' + list(A.slice(0, 4).map(function (x) { return x.charAt(0).toLowerCase() + x.slice(1); })) + '.');
    out.push('As you write, you might ask yourself: what do you want more of, what do you want less of, and what would feel different in a year?');
    return out;
  },

  checkpoint: {
    values: function (hs, goal) {
      if (hs.score === null) return ['Whenever you are ready, add a few values and whether they feel met, and I will reflect what I see.'];
      var out = [], a;
      if (hs.score >= 8) a = 'Most of what you named as essential and important seems to be in place right now.';
      else if (hs.score >= 5) a = 'You have described a mix: some of what matters most seems to be in place, and some has room to grow.';
      else a = 'Several of the values you named as most important are not yet showing up much in your day to day.';
      if (hs.unmetEssential.length) a += ' The ones that seem furthest away are ' + list(hs.unmetEssential) + '.';
      out.push(a);
      out.push('That is useful for choosing what comes next. Below, you can try out where you would like things to be, and see what that would mean for your score.');
      return out;
    },
    direction: function (t) {
      var out = [];
      if (t.from && t.to) out.push('You have described a move from "' + trim(t.from, 80) + '" towards "' + trim(t.to, 80) + '".');
      else out.push('When you are ready, naming a "from" and a "to" gives your next steps a direction.');
      var more = [];
      if (t.achievement) more.push('you describe achievement as "' + trim(t.achievement, 140) + '"');
      if (t.selfReal) more.push('self realisation as "' + trim(t.selfReal, 140) + '"');
      if (more.length) out.push('And ' + list(more) + '.');
      out.push('As you move on, notice which activities connect with that direction.');
      return out;
    },
    strengths: function (cl) {
      if (!cl.rated) return ['Rate some activity cards and I will reflect your pattern back to you.'];
      var out = [], top = topCats(cl.key), keys = pick(cl.key, 4);
      if (cl.key.length) {
        out.push('Your strengths appear to gather around ' + (top || 'a mix of areas') + '. Things like ' + list(keys) + ' sit where your interest and your skill are both high, which is often where work feels most natural.');
      } else {
        out.push('Nothing landed high on both interest and skill yet, which is fine. Strengths can take time to spot, and you can come back to the cards at any point.');
      }
      if (cl.cpd.length) out.push('You also showed real interest in ' + list(pick(cl.cpd, 3)) + ', where your skill has room to grow. Those could be good places to build.');
      var tail = [];
      if (cl.minimise.length) tail.push(list(pick(cl.minimise, 3)) + (cl.minimise.length === 1 ? ' comes' : ' come') + ' easily to you but ' + (cl.minimise.length === 1 ? 'does' : 'do') + ' not light you up as much, so you might want to keep ' + (cl.minimise.length === 1 ? 'that' : 'those') + ' to a minimum');
      if (cl.avoid.length) tail.push(list(pick(cl.avoid, 3)) + (cl.avoid.length === 1 ? ' looks like one' : ' look like ones') + ' to steer around');
      if (tail.length) out.push('On the other side, ' + tail.join(', and ') + '.');
      out.push('Which of these would you like more of in your working week?');
      return out;
    },
    needs: function (ctx) {
      var e = ctx.filter(function (c) { return c.imp === 'E'; }).map(function (c) { return c.text.charAt(0).toLowerCase() + c.text.slice(1); });
      var im = ctx.filter(function (c) { return c.imp === 'I'; }).map(function (c) { return c.text.charAt(0).toLowerCase() + c.text.slice(1); });
      if (!ctx.length) return ['Pick a few needs and I will line them up here. They help when we compare options.'];
      var out = [];
      if (e.length) out.push('For you, the work needs to include ' + list(e) + (im.length ? ', and it would help a lot to have ' + list(im.slice(0, 4)) + '.' : '.'));
      else if (im.length) out.push('Nothing is a must-have for you so far, though it would help a lot to have ' + list(im.slice(0, 4)) + '.');
      out.push('We will use these to compare options in a moment. Is anything missing that you would be sorry to leave out?');
      return out;
    },
    style: function (p) {
      if (!p.complete) return ['Answer at least one statement in each area and I will share a short summary of your working-style preferences.'];
      var bits = p.dims.filter(function (d) { return d.strength !== 'balanced'; }).map(function (d) { return d.label.toLowerCase(); });
      return ['Here is a short summary of the preferences you reported today' + (bits.length ? ': you lean towards being ' + list(bits) + '.' : ', and they sit fairly evenly in the middle.') + ' Preferences shift with context, so hold them lightly.', 'You can use this when you rate your options next.'];
    },
    paths: function (lb) {
      if (!lb.length) return ['Add a few options and rate them, and your ranking will appear here.'];
      var top = lb.slice(0, 3).map(function (r) { return r.name; });
      var out = ['Right now, the options that connect most with what you have shared are ' + list(top) + '.'];
      if (lb.length > 1 && lb[0].score === lb[1].score) out.push('Some are very close, so it may be worth exploring more than one.');
      out.push('This ranking is only as good as the ratings behind it. If one surprises you, open its card and see whether you would change anything.');
      return out;
    }
  },

  closing: function () {
    return ['You have taken time to look closely at what matters to you and where it could lead. That clarity is yours to carry forward.',
      'Choose one next step from your map and put a date on it. The decisions, and the direction, stay with you.'];
  }
};

function list(arr) {
  if (arr.length <= 1) return arr.join('');
  return arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1];
}
function pick(items, n) { return items.slice(0, n).map(function (i) { return i.title; }); }
function trim(s, n) { s = String(s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '...' : s; }
function topCats(items) {
  var c = {}; items.forEach(function (i) { c[i.cat] = (c[i.cat] || 0) + 1; });
  var arr = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; });
  return arr.length ? list(arr.slice(0, 2).map(function (x) { return x.toLowerCase(); })) : '';
}

/* ==========================================================================
   KELLE GROWTH GATEWAY, prototype v2
   Journey: arrive (breath) > why you are here > what pulls at you (12 themes, head to head)
   > what matters (values, head to head) > one moment > a way in (body / feelings / thoughts / not the body)
   > feelings journey > thoughts journey > urges > what keeps it going (duels) > one small step > your map
   > optional deeper door (the quiet question, with a readiness check).
   The theory stays in the background. Hidden lenses live in the data blocks (FUEL, RESP, THEMES).
   To change wording, edit the data blocks. Nothing is pre-filled. Nothing is diagnosed.
   Privacy: free text is optional, short, kept in memory only, never parsed, and only leaves the
   device if the person downloads their summary. Nothing is sent anywhere.
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function h(tag, attrs) {
    var e = document.createElement(tag), a = attrs || {};
    Object.keys(a).forEach(function (k) {
      if (a[k] == null || a[k] === false) return;
      if (k === 'class') e.className = a[k]; else if (k === 'text') e.textContent = a[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]); else e.setAttribute(k, a[k] === true ? '' : a[k]);
    });
    for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c == null) continue; if (Array.isArray(c)) c.forEach(function (x) { if (x) e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); }); else e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }
    return e;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
  var reduce = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var buzz = function () { try { if (navigator.vibrate && !reduce()) navigator.vibrate(12); } catch (e) {} };
  /* lower-case the first letter when quoting a phrase mid-sentence, but never the word I */
  function lc(s) { return /^I\b/.test(s) ? s : s.replace(/^./, function (c) { return c.toLowerCase(); }); }

  /* ---------------------------------------------------------------- links
     Where people go next. Change these two addresses here if they ever move. Both open in a new tab. */
  var LINKS = { book: 'https://www.askam.co/book-online', askam: 'https://www.askam.co' };
  function outLink(href, label, cls) { return h('a', { class: 'btn ' + (cls || ''), href: href, target: '_blank', rel: 'noopener' }, label, h('span', { class: 'sr-only', text: ' (opens in a new tab)' })); }

  /* ---------------------------------------------------------------- content */
  var REASONS = ['I want to understand myself better', 'I feel stuck and want a way forward', 'Things have changed and I am finding my feet', 'I want to feel steadier day to day', 'I am curious and want to explore', 'I am not sure yet'];
  var POS = [['Steady', 'Mostly okay, wanting more'], ['Stretched', 'Coping, but running thin'], ['Flat', 'Low energy, a bit dull'], ['Stormy', 'A lot going on inside'], ['Not sure', 'Hard to say']];
  /* THEMES: the twelve ASKAM themes. p = how it sounds to a person. m = moments. */
  var THEMES = [
    { id: 'emo', n: 'Emotional insight', p: 'I want to understand what I feel', m: ['I felt something strong and could not name it', 'I reacted and only later saw why', 'I felt nothing when I expected to feel something'] },
    { id: 'stress', n: 'Stress regulation', p: 'My body and mind feel wound up', m: ['I was wound up and could not settle', 'I took on too much and felt it in my body', 'I could not switch off at night'] },
    { id: 'res', n: 'Resilience', p: 'I want to bounce back better', m: ['Something knocked me back and I am still recovering', 'I got through it but feel worn down', 'I felt like giving up'] },
    { id: 'rel', n: 'Relationships', p: 'Closeness with others feels strained', m: ['I felt distant from someone close', 'There was tension or a row', 'I felt left out or unseen'] },
    { id: 'conf', n: 'Confidence', p: 'I doubt myself more than I want to', m: ['I held back from speaking up', 'I compared myself and felt less than', 'I doubted a decision I made'] },
    { id: 'bound', n: 'Healthy boundaries', p: 'I say yes when I mean no', m: ['I said yes when I meant no', 'Someone asked too much of me', 'I felt guilty for saying no'] },
    { id: 'create', n: 'Creativity', p: 'I feel stuck or switched off creatively', m: ['I sat down to make something and froze', 'I judged my idea before it began', 'I have not made anything in a long while'] },
    { id: 'habit', n: 'Habits', p: 'I keep doing things I want to change', m: ['I did the thing I wanted to stop', 'I planned to start and did not', 'I fell back into an old routine'] },
    { id: 'motiv', n: 'Motivation', p: 'I cannot find my get up and go', m: ['I knew what to do and could not begin', 'I started well and lost steam', 'Everything felt like too much effort'] },
    { id: 'purpose', n: 'Purpose', p: 'I want my days to mean more', m: ['I wondered what it is all for', 'My days felt on repeat', 'I felt a pull toward something, not sure what'] },
    { id: 'comm', n: 'Communication', p: 'What I mean and what lands do not match', m: ['I said it and it landed wrong', 'I could not find the words', 'I avoided a conversation I needed'] },
    { id: 'ident', n: 'Identity', p: 'I am not sure who I am any more', m: ['I did not feel like myself', 'I felt pulled between who I was and who I am becoming', 'I played a role that did not fit'] }
  ];
  var VALUES = ['Calm', 'Connection', 'Freedom', 'Honesty', 'Growth', 'Health', 'Kindness', 'Creativity', 'Security', 'Courage', 'Fun', 'Meaning', 'Independence', 'Belonging', 'Contribution', 'Balance'];
  var ZONES = [['head', 'Head and face'], ['throat', 'Jaw and throat'], ['shoulders', 'Shoulders and neck'], ['chest', 'Chest'], ['belly', 'Belly'], ['arms', 'Arms and hands'], ['legs', 'Legs and feet']];
  var DOORS = [['body', 'In my body', 'Start with what I can feel physically'], ['feel', 'With what I am feeling', 'Start with emotions'], ['think', 'With what I am thinking', 'Start with the words in my head'], ['nobody', 'I would rather not focus on my body', 'Skip the body part completely']];
  /* FEELINGS: family > branch > words. 7 x 3 x 4 = 84 words, reached in three taps. */
  var FEELINGS = [
    { n: 'On edge', d: 'Wound up, alert, braced', b: [{ n: 'Worried', w: ['Anxious', 'Uneasy', 'Nervous', 'Dread'] }, { n: 'Overwhelmed', w: ['Swamped', 'Frazzled', 'Pressured', 'Stretched thin'] }, { n: 'Unsafe', w: ['Exposed', 'Vulnerable', 'Threatened', 'Jumpy'] }] },
    { n: 'Fired up', d: 'Heat, push, an edge', b: [{ n: 'Angry', w: ['Irritated', 'Frustrated', 'Resentful', 'Furious'] }, { n: 'Impatient', w: ['Restless', 'Fed up', 'Short fused', 'Agitated'] }, { n: 'Defensive', w: ['Prickly', 'Judged', 'Cornered', 'Bitter'] }] },
    { n: 'Heavy', d: 'Low, tired, weighed down', b: [{ n: 'Sad', w: ['Sad', 'Tearful', 'Grieving', 'Lonely'] }, { n: 'Drained', w: ['Exhausted', 'Weary', 'Worn out', 'Flat'] }, { n: 'Hopeless', w: ['Discouraged', 'Defeated', 'Stuck', 'Empty'] }] },
    { n: 'Not enough', d: 'Doubting myself', b: [{ n: 'Ashamed', w: ['Embarrassed', 'Ashamed', 'Guilty', 'Regretful'] }, { n: 'Doubtful', w: ['Insecure', 'Unsure of myself', 'Like a fraud', 'Second guessing'] }, { n: 'Left behind', w: ['Envious', 'Overlooked', 'Compared', 'Behind'] }] },
    { n: 'Switched off', d: 'Numb, distant, blank', b: [{ n: 'Numb', w: ['Numb', 'Blank', 'Detached', 'Shut down'] }, { n: 'Bored', w: ['Bored', 'Uninterested', 'Apathetic', 'Aimless'] }, { n: 'Disconnected', w: ['Distant', 'Withdrawn', 'Unseen', 'Isolated'] }] },
    { n: 'Light', d: 'Warm, open, easy', b: [{ n: 'Calm', w: ['Calm', 'Peaceful', 'Relaxed', 'Settled'] }, { n: 'Joyful', w: ['Happy', 'Grateful', 'Content', 'Playful'] }, { n: 'Hopeful', w: ['Hopeful', 'Curious', 'Inspired', 'Energised'] }] },
    { n: 'Mixed up', d: 'Pulled two ways', b: [{ n: 'Torn', w: ['Conflicted', 'Ambivalent', 'Pulled both ways', 'Undecided'] }, { n: 'Confused', w: ['Confused', 'Lost', 'Unsure', 'Foggy'] }, { n: 'Shaken', w: ['Shaken', 'Caught off guard', 'Stirred up', 'Bittersweet'] }] }
  ];
  var THOUGHTS = [
    { n: 'I am not enough', s: ['I am not good enough', 'Everyone else is coping better', 'I will be found out', 'I always get it wrong'] },
    { n: 'What if', s: ['What if it goes wrong?', 'What if I let people down?', 'What if this never changes?', 'What if I make the wrong choice?'] },
    { n: 'It is not fair', s: ['Why does this always happen to me?', 'They should know better', 'I did everything right', 'Nobody sees how hard I try'] },
    { n: 'I should', s: ['I should be further along', 'I should have said something', 'I should not feel like this', 'I should be able to cope'] },
    { n: 'Nobody gets me', s: ['They do not understand me', 'I am on my own with this', 'I do not want to bother anyone', 'It is easier to say nothing'] },
    { n: 'I cannot cope', s: ['It is too much', 'I cannot do this', 'I do not know where to start', 'I just want a break'] }
  ];
  var URGES = ['Run away', 'Hide', 'Snap back', 'Fix it right now', 'Stay busy', 'Scroll or switch off', 'Reach out to someone', 'Say nothing', 'Eat or drink something', 'Lie down and rest'];
  /* FUEL: pulls that can keep a pattern going. lens is hidden from the learner. */
  var FUEL = [
    { id: 'want', t: 'Wanting things to be different', lens: 'wanting', line: 'Some of this seems to come from wanting things to be other than they are.' },
    { id: 'push', t: 'Not wanting to feel this', lens: 'pushing away', line: 'Some of this seems to come from pushing the feeling away.' },
    { id: 'rest', t: 'Running on too little rest', lens: 'rhythm', line: 'Your body may be asking for more rest and a steadier rhythm.' },
    { id: 'noise', t: 'Too much noise and input', lens: 'environment', line: 'A lot of input may be keeping your system switched on.' },
    { id: 'replay', t: 'Replaying it in my head', lens: 'attention', line: 'Your attention may keep circling back to it.' },
    { id: 'image', t: 'Needing to look okay to others', lens: 'image', line: 'Wanting to be seen a certain way may be keeping this alive.' }
  ];
  /* RESP: small steps. fit = fuel ids; th = theme ids it is suggested for. */
  var RESP = [
    { id: 'bed', t: 'Go to bed half an hour earlier tonight', s: 'Put my phone away ten minutes before bed', fit: ['rest', 'noise'], th: ['stress', 'res', 'motiv'], nd: ['rest'] },
    { id: 'restok', t: 'Rest for a while without earning it first', s: 'Rest for ten minutes and call it enough', fit: ['rest', 'push'], th: ['stress', 'res', 'motiv', 'habit'], nd: ['rest', 'comfort'] },
    { id: 'meal', t: 'Eat my next meal sitting down, without a screen', s: 'Take three slow bites with my full attention', fit: ['rest', 'replay'], th: ['habit', 'stress'], nd: ['rest', 'comfort'] },
    { id: 'breath', t: 'Breathe out longer than I breathe in, for one minute', s: 'Take three long, slow out-breaths', fit: ['push', 'noise'], th: ['stress', 'emo', 'comm'], nd: ['comfort', 'space'] },
    { id: 'walk', t: 'Take a ten minute walk without my phone', s: 'Stand at a window for two minutes', fit: ['noise', 'replay'], th: ['create', 'motiv', 'purpose'], nd: ['space', 'move'] },
    { id: 'move', t: 'Stretch or do a little yoga', s: 'Roll my shoulders and neck, slowly, three times', fit: ['push', 'rest'], th: ['stress', 'habit', 'motiv'], nd: ['move', 'rest'] },
    { id: 'sit', t: 'Sit quietly for five minutes and just notice', s: 'Sit for one minute and notice my breath', fit: ['replay', 'want'], th: ['emo', 'ident', 'purpose'], nd: ['space', 'clarity'] },
    { id: 'write', t: 'Write down what I want and what I am pushing away', s: 'Write one sentence about each', fit: ['want', 'push', 'replay'], th: ['emo', 'ident', 'purpose'], nd: ['clarity', 'heard'] },
    { id: 'make', t: 'Doodle or make something for ten minutes, with no goal', s: 'Draw one line, then another, for two minutes', fit: ['replay', 'image'], th: ['create', 'emo', 'ident'], nd: ['space', 'clarity'] },
    { id: 'space', t: 'Change one thing in my space', s: 'Open a window or clear one surface', fit: ['noise', 'rest'], th: ['create', 'habit'], nd: ['space'] },
    { id: 'kind', t: 'Say something kind to myself, as I would to a friend', s: 'Rest a hand on my chest and say "this is hard"', fit: ['push', 'image'], th: ['conf', 'res', 'ident', 'bound'], nd: ['comfort'] },
    { id: 'say', t: 'Practise one kind, clear sentence that says no', s: 'Say that sentence once, out loud, alone', fit: ['image', 'push'], th: ['bound', 'comm'], nd: ['space', 'heard'] },
    { id: 'tell', t: 'Tell someone how I really am', s: 'Send one friend a short, honest message', fit: ['image', 'want'], th: ['rel', 'comm', 'bound'], nd: ['connect', 'heard'] },
    { id: 'ask', t: 'Ask someone for a little support', s: 'Tell one person one thing I could use help with', fit: ['push', 'image'], th: ['rel', 'res', 'stress'], nd: ['connect', 'heard'] }
  ];
  /* LEVELS: how much time someone has. Same names as the career tool so the two can join up later.
     Every level walks the whole route; a deeper level asks a little more at each stop. */
  var LEVELS = [
    { id: 'quick', name: 'Quick Scan', blurb: 'The whole journey, with just a few choices at each stop, and one layer of your choosing.', themes: 3, values: 3, valDuel: true, valCap: 3, fuel: 4, full: false },
    { id: 'standard', name: 'Standard', blurb: 'More choices at each stop, and head to heads to sharpen them.', themes: 5, values: 5, valDuel: true, valCap: 8, fuel: 6, full: true },
    { id: 'deep', name: 'Deep Dive', blurb: 'Everything, with more head to heads and room for a deeper question at the end.', themes: 5, values: 6, valDuel: true, valCap: 8, fuel: 9, full: true, deep: true }
  ];
  /* Rough minutes per screen, used for "about N minutes" and the time left in the header. */
  var MIN = { kind: .8, layer: .4, arrive: .7, time: .3, why: .5, pull: 2, branch: .3, values: 1.5, moment: 1, door: .3, body: 1, feel: 2, think: 1.5, urge: .5, fuel: 1.5, resp: 2, map: 1, deep: 3, career: .5 };
  var MIN_LV = { quick: { pull: 1.2, values: 1.1, fuel: 1 }, deep: { values: 2, fuel: 2 } };
  /* KIND: why a pull might make sense, offered gently. Keyed by FUEL id. Hypotheses, never verdicts. */
  var KIND = {
    want: 'Wanting things to be different makes sense. It often means something matters to you.',
    push: 'Not wanting to feel this makes sense. Most of us move away from discomfort. It can be a way of looking after yourself.',
    rest: 'Running low makes everything harder. That is not a failing. It may be your body asking for care.',
    noise: 'A lot of input keeps anyone switched on. Needing quiet is human, not weak.',
    replay: 'Going over and over something is often the mind trying to make sense of it, or to keep you safe.',
    image: 'Caring how you come across is deeply human. Most people do.'
  };
  /* NEEDS: what might help. Optional, any number. Used only to order the next-step ideas. */
  var NEEDS = [['rest', 'Rest'], ['comfort', 'Comfort'], ['space', 'Some space'], ['connect', 'Connection'], ['heard', 'To be heard'], ['clarity', 'Clarity'], ['move', 'To move my body'], ['unsure', 'Not sure yet']];
  var SETTLE = 'Let this settle for now, without needing to act';
  var WHEN = ['At the next moment like this', 'This evening', 'Tomorrow morning'];
  var DEEP = ['Right now, a thought or a feeling is here. Can you notice it as something passing through, like weather across a sky?', 'Is there a part of you that is simply noticing, quietly, without needing to change anything?', 'What is it like to rest there for a moment? What do you notice?'];
  var KELLE = {
    kind: 'Whatever you found, it makes sense that it is there. Let us meet it kindly.',
    layer: 'One more layer, if you like. Each shows a different side of the same moment.',
    time: 'Every option walks the whole route. Choose what fits today.',
    arrive: 'Hello. No rush here. Start however you like.',
    why: 'Let us start with you. There are no wrong answers.',
    pull: 'Pick what feels true. Then we will see what pulls hardest.',
    values: 'What matters to you, underneath all that?',
    moment: 'Just one moment, not your whole life.',
    door: 'Any way in leads to the same place.',
    body: 'Notice where it lives in you. Nowhere is fine too.',
    feel: 'Follow the path that feels closest. You can always try another.',
    think: 'Thoughts can sound like facts. Here, we just notice them.',
    urge: 'A pull to act is not an order. No judging.',
    fuel: 'Go with your gut. Then check what fits. You know your life best.',
    resp: 'No pressure to fix anything. What would feel kind and doable?',
    map: 'Look at that. A few minutes inward, and here is what you found.',
    branch: 'Your choices are pointing somewhere. I am curious, not certain.',
    career: 'Exploring one thing often shows what to explore next. This is where the work path would open.',
    deep: 'This part is optional, and it is gentler to come to it when you feel steady. There is no hurry.'
  };
  var ACTS = ['Arrive', 'You', 'The moment', 'Patterns', 'Next step', 'Your map'];
  var ACT = { kind: 3, layer: 2, time: 0, arrive: 0, why: 1, pull: 1, values: 1, moment: 2, door: 2, body: 2, feel: 2, think: 2, urge: 2, fuel: 3, resp: 4, map: 5, deep: 5, branch: 1, career: 1 };

  /* ---------------------------------------------------------------- branch rule
     The one place to tune who is offered the career path. Edit these lists and weights.
     STRONG themes lean to work and direction. AMBIGUOUS themes could be work or personal, so we ask where it shows up. */
  var BR_STRONG = ['purpose', 'ident', 'motiv', 'conf'];
  var BR_AMBIG = ['rel', 'comm', 'bound', 'stress', 'res'];
  var BR_REASONS = ['I feel stuck and want a way forward', 'Things have changed and I am finding my feet'];
  var BR_NEED = 4; /* score needed to show the offer */
  /* ------------------------------------------------------------------ state */
  var G;
  function pd() { return { sel: [], pairs: [], choices: [], phase: 'pick' }; }
  function blank() { return { keep: false, fit: '', fuelOwn: [], fuelUnsure: false, needs: [], keepAsIs: false, i: 0, at: '', lv: '', pairsCap: 0, layer: '', seen: {}, pic: [], picEnd: [], picCmp: false, why: '', pos: '', T: pd(), V: pd(), moment: { kind: '', text: '' }, door: '', body: [], noBody: false, feel: { words: [] }, think: { sents: [], text: '' }, urges: [], pairs: [], choices: [], step: '', small: false, when: '', trigger: '', conf: 0, cue: false, mapTab: 'found', deep: { ready: '', a: ['', '', ''] }, br: { where: '', seen: false, dismissed: false } }; }
  G = blank();
  function seq() {
    return seqFor(lvl());
  }
  function seqFor(L) {
    var s = ['arrive', 'time', 'why', 'pull'];
    if (G.br.seen || needClarify() || offer()) s.push('branch');
    s.push('values', 'moment');
    if (!L.full) { s.push('feel', 'layer'); if (G.layer) s.push(G.layer); }
    else {
      s.push('door');
      if (G.door === 'body') s.push('body', 'feel', 'think', 'urge');
      else if (G.door === 'think') s.push('think', 'feel', 'urge', 'body');
      else if (G.door === 'nobody') s.push('feel', 'think', 'urge');
      else s.push('feel', 'think', 'urge', 'body');
    }
    s.push('fuel', 'kind', 'resp', 'map'); return s;
  }
  function lvl(id) { var k = id || G.lv || 'standard'; return LEVELS.filter(function (l) { return l.id === k; })[0]; }
  function mins(id, L) { var o = MIN_LV[L.id] || {}; return o[id] != null ? o[id] : (MIN[id] || 0); }
  function estimate(L) { var t = seqFor(L).reduce(function (a, id) { return a + mins(id, L); }, 0) + (L.deep ? MIN.deep : 0); return Math.max(5, Math.round(t / 5) * 5); }
  function minsLeft() { var s = seq(), L = lvl(), t = 0; for (var i = G.i; i < s.length; i++) t += mins(s[i], L); return Math.max(1, Math.round(t)); }
  function showsBody() { return seq().indexOf('body') >= 0 && !G.noBody; }
  function workScore() {
    var T = topThemes(), a = T[0] ? T[0].id : '', b = T[1] ? T[1].id : '', sc = 0;
    if (BR_STRONG.indexOf(a) >= 0) sc += 3; else if (BR_AMBIG.indexOf(a) >= 0) sc += 1;
    if (BR_STRONG.indexOf(b) >= 0) sc += 1;
    if (BR_REASONS.indexOf(G.why) >= 0) sc += 1;
    if (G.br.where === 'work') sc += 2;
    return sc;
  }
  function topAmbiguous() { var T = topThemes(); return !!(T[0] && BR_AMBIG.indexOf(T[0].id) >= 0); }
  function needClarify() { var T = topThemes(); return G.T.phase === 'result' && topAmbiguous() && !G.br.where && (BR_REASONS.indexOf(G.why) >= 0 || (T[1] && BR_STRONG.indexOf(T[1].id) >= 0)); }
  function offer() { return G.T.phase === 'result' && workScore() >= BR_NEED && G.br.where !== 'life'; }
  function cur() { return G.at || seq()[G.i]; }

  /* ---------------------------------------------------------------- Kelle */
  $('brand').innerHTML = KC.Kelle.markup(40, false) + '<span class="t">Kelle</span>';
  $('kelleHost').innerHTML = KC.Kelle.markup(72, true);
  KC.Kelle.bind($('kline'), $('klive'), $('kghost'));
  function say(t) { KC.Kelle.say(t); }

  /* ------------------------------------------------------------- timers + breath */
  var timers = [];
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function killTimers() { timers.forEach(clearTimeout); timers = []; }
  /* breather: a big ring with a word and a countdown number. 4 seconds in, 6 seconds out. */
  /* breather: the circle grows at an even rate while breathing in (4 counts), shrinks evenly breathing out (6),
     then holds still for the pause (2). A track around it fills one segment per count, so the eye sees the rhythm too. */
  var SVGNS = 'http://www.w3.org/2000/svg';
  function arcPath(r, a0, a1) { var p = function (a) { var t = (a - 90) * Math.PI / 180; return (50 + r * Math.cos(t)).toFixed(2) + ' ' + (50 + r * Math.sin(t)).toFixed(2); }; return 'M' + p(a0) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + p(a1); }
  function breather(cycles, onDone, big, onRound) {
    var word = h('span', { class: 'rl', text: 'Ready' }), num = h('span', { class: 'rn', 'aria-hidden': 'true', text: '' });
    var ring = h('div', { class: 'gx-bring idle' + (big ? ' big' : ''), 'aria-hidden': 'true' }, word, num);
    var track = document.createElementNS(SVGNS, 'svg'); track.setAttribute('viewBox', '0 0 100 100'); track.setAttribute('class', 'gx-track'); track.setAttribute('aria-hidden', 'true'); track.setAttribute('focusable', 'false');
    var live = h('p', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
    var running = false, local = [], segs = [];
    function lat(fn, ms) { var t = later(fn, ms); local.push(t); }
    function drawTrack(n, cls) {
      track.setAttribute('class', 'gx-track ' + cls); var gap = n > 1 ? 8 : 0, step = 360 / n, html = '';
      for (var i = 0; i < n; i++) html += '<path class="seg" d="' + arcPath(46, i * step + gap / 2, (i + 1) * step - gap / 2) + '"/>';
      track.innerHTML = html; segs = track.querySelectorAll('.seg');
    }
    function phase(label, secs, cls, then) {
      ring.classList.remove('in', 'out', 'hold'); void ring.offsetWidth; ring.style.setProperty('--dur', secs + 's'); ring.classList.add(cls);
      word.textContent = label; live.textContent = label + '.'; drawTrack(secs, cls);
      (function tick(k) { num.textContent = String(k); if (segs[k - 1]) segs[k - 1].classList.add('lit'); if (k < secs) lat(function () { tick(k + 1); }, 1000); else lat(then, 1000); })(1);
    }
    function cycle(c) {
      if (c >= cycles) { ring.classList.remove('in', 'out', 'hold'); ring.classList.add('idle'); track.innerHTML = ''; word.textContent = 'Well done'; num.textContent = ''; live.textContent = 'Done. Well done.'; running = false; if (onDone) onDone(); return; }
      if (onRound) onRound(c + 1);
      phase('Breathe in', 4, 'in', function () { phase('Slowly out', 6, 'out', function () { phase('Rest and pause', 2, 'hold', function () { cycle(c + 1); }); }); });
    }
    return { el: h('div', { class: 'gx-ring-wrap' }, h('div', { class: 'gx-bwrap' + (big ? ' big' : '') }, track, ring), live), start: function () { if (running) return; running = true; ring.classList.remove('idle'); buzz(); cycle(0); }, stop: function () { local.forEach(clearTimeout); running = false; } };
  }
  /* --------------------------------------------- keep on this device (opt-in)
     Only when the person turns it on. Saved in this browser only, never sent anywhere. One tap removes it. */
  var SAVE_KEY = 'kelle-growth-map';
  function loadSaved() { try { var x = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return x && x.G ? x : null; } catch (e) { return null; } }
  function persist() { if (!G.keep) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify({ at: new Date().toISOString(), G: G })); } catch (e) {} }
  function forget() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
  function savedDate(x) { try { return new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); } catch (e) { return 'last time'; } }

  /* Focus breathing: a full-screen, dark, quiet space with only the circle. A lighter screen is one tap away and is remembered. */
  var LIGHT_KEY = 'kelle-breath-light';
  function getLight() { try { return localStorage.getItem(LIGHT_KEY) === '1'; } catch (e) { return false; } }
  function setLight(v) { try { localStorage.setItem(LIGHT_KEY, v ? '1' : '0'); } catch (e) {} }
  /* noticing: a short, optional beat after a breath or a shape picture. Nothing is stored or scored. */
  var NOTICE = ['Softer', 'About the same', 'More aware of my body', 'A bit restless', 'Hard to say'];
  function noticeBeat(host, onDone, doneLabel, dark) {
    clear(host);
    var msg = h('p', { class: 'gx-help', role: 'status', 'aria-live': 'polite' });
    var c = h('div', { class: 'cloud gx-notice', role: 'group', 'aria-label': 'What is here now' });
    NOTICE.forEach(function (t, i) { c.appendChild(tile(t, i, false, function () { c.querySelectorAll('.tile').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); c.children[i].setAttribute('aria-pressed', 'true'); msg.textContent = 'Thank you for noticing. Nothing needs to change.'; })); });
    var go2 = h('button', { class: 'btn primary', type: 'button', onclick: onDone }, doneLabel);
    host.appendChild(h('p', { class: 'gx-round', id: 'noticeh', tabindex: '-1', text: 'Before you go on, notice what is here now.' }));
    host.appendChild(c); host.appendChild(msg); host.appendChild(go2);
    var f = $('noticeh'); if (f) f.focus();
  }
  function openBreath(after, opts) {
    opts = opts || {};
    var d = $('dlg'); clear(d); killTimers();
    var light = getLight(); d.className = 'gx-focus' + (light ? ' light' : '');
    var round = h('p', { class: 'gx-round', text: opts.note || 'Breathe in whatever way feels comfortable. You can stop at any time.' });
    var toggle = h('button', { class: 'btn small gx-lighttg', type: 'button', onclick: function () { light = !light; setLight(light); d.classList.toggle('light', light); toggle.textContent = light ? 'Darker screen' : 'Lighter screen'; } }, light ? 'Darker screen' : 'Lighter screen');
    var mid = h('div', { class: 'gx-fmid' }), foot = h('div', { class: 'gx-foot' }), mode = 'count', b = null;
    function finish() {
      clear(mid);
      noticeBeat(mid, function () { d.close(); if (after) after(); }, after ? 'Carry on' : 'Back to where I was');
      clear(foot); foot.appendChild(h('p', { class: 'gx-help', text: 'If this is bringing up more than you want to hold alone, please talk to someone you trust or a health professional. In the UK, Samaritans are free to call at any time on 116 123.' }));
    }
    var paceBtns = h('div', { class: 'gx-pace', role: 'group', 'aria-label': 'How to breathe' });
    function drawPace() {
      clear(paceBtns);
      [['count', 'Follow the count'], ['own', 'My own pace']].forEach(function (m) { paceBtns.appendChild(h('button', { class: 'btn small', type: 'button', 'aria-pressed': String(mode === m[0]), onclick: function () { if (mode !== m[0]) { mode = m[0]; drawPace(); start(); } } }, m[1])); });
    }
    function start() {
      if (b) b.stop(); killTimers(); clear(mid); clear(foot);
      if (mode === 'count') {
        b = breather(3, finish, true, function (n) { round.textContent = 'Breath ' + n + ' of 3. In for 4, out for 6, then rest.'; });
        mid.appendChild(b.el); mid.appendChild(round); b.start();
      } else {
        b = null;
        mid.appendChild(h('div', { class: 'gx-ring-wrap', 'aria-hidden': 'true' }, h('div', { class: 'gx-bwrap big' }, h('div', { class: 'gx-bring big own' }, h('span', { class: 'rl', text: 'Your pace' })))));
        round.textContent = 'No counting. Let the circle drift with you, or ignore it. Breathe however feels easy.'; mid.appendChild(round);
        foot.appendChild(h('button', { class: 'btn primary', type: 'button', onclick: finish }, 'I am done'));
      }
      foot.appendChild(h('button', { class: 'btn', type: 'button', onclick: function () { d.close(); } }, 'Stop'));
    }
    drawPace();
    d.appendChild(h('div', { class: 'gx-ftop' }, h('h2', { id: 'dlgTitle', class: 'sr-only', tabindex: '-1', text: 'Guided breath. Follow the count, or choose your own pace. You can stop at any time.' }), paceBtns, toggle));
    d.appendChild(mid); d.appendChild(foot);
    d.onclose = function () { if (b) b.stop(); killTimers(); };
    if (!d.open) d.showModal(); var t = $('dlgTitle'); if (t) t.focus(); start();
  }

  /* ------------------------------------------------------------ pause chooser */
  function openPause() {
    var d = $('dlg'); clear(d); killTimers(); d.className = 'gx-pause';
    d.appendChild(h('h2', { id: 'dlgTitle', tabindex: '-1', text: 'Take a pause' }));
    d.appendChild(h('p', { text: 'Two ways to step out of busy thinking for a minute.' }));
    d.appendChild(h('div', { class: 'gx-pad' },
      h('button', { class: 'tile big t-mint', type: 'button', onclick: function () { openBreath(); } }, h('span', { class: 'gx-lvname', text: 'Breathe' }), h('span', { class: 'sub', text: 'Three slow breaths on a quiet screen' })),
      h('button', { class: 'tile big t-sun', type: 'button', onclick: function () { openShapes('pic'); } }, h('span', { class: 'gx-lvname', text: 'Make a shape picture' }), h('span', { class: 'sub', text: 'A minute without words' }))));
    d.appendChild(h('div', { class: 'navrow' }, h('span'), h('button', { class: 'btn', type: 'button', onclick: function () { d.close(); } }, 'Back to where I was')));
    d.onclose = null;
    if (!d.open) d.showModal(); $('dlgTitle').focus();
  }

  /* ------------------------------------------------------------ shape picture
     A pattern break, not drawing: arrange abstract shapes until it feels right. Nothing is labelled, scored or read into.
     Works by touch, mouse or keyboard. The picture stays on this device. */
  var SHAPES = [
    ['circle', 'Circle', '<circle r="22"/>', 1], ['blob', 'Soft blob', '<path d="M-24 -6C-22 -26 10 -28 22 -12C34 4 18 26 -2 22C-22 20 -26 8 -24 -6Z"/>', 1],
    ['triangle', 'Triangle', '<path d="M0 -24L24 18H-24Z"/>', 1], ['square', 'Square', '<rect x="-18" y="-18" width="36" height="36" rx="4"/>', 1],
    ['dot', 'Dot', '<circle r="7"/>', 1], ['wave', 'Wave', '<path d="M-36 0q9 -14 18 0t18 0t18 0t18 0"/>', 0],
    ['zigzag', 'Zigzag', '<path d="M-36 8l12 -16l12 16l12 -16l12 16l12 -16"/>', 0], ['spiral', 'Spiral', '<path d="M0 0a4 4 0 0 1 8 0a8 8 0 0 1 -16 0a12 12 0 0 1 24 0a16 16 0 0 1 -32 0"/>', 0],
    ['line', 'Line', '<path d="M-34 0H34"/>', 0], ['arc', 'Arc', '<path d="M-26 10A26 26 0 0 1 26 10"/>', 0]
  ];
  var SCOL = ['#99C14F', '#F9BF4F', '#E74647', '#004D8A', '#03ABB6', '#1A2943', '#F4A6A0', '#8FD3D9'];
  var SCOLN = ['green', 'yellow', 'red', 'blue', 'teal', 'navy', 'pink', 'light blue'];
  function shapeDef(t) { return SHAPES.filter(function (x) { return x[0] === t; })[0]; }
  function shapeSvg(list, cls, label) {
    var svg = document.createElementNS(SVGNS, 'svg'); svg.setAttribute('viewBox', '0 0 400 300'); svg.setAttribute('class', cls);
    if (label) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label); } else svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<rect class="bg" x="0" y="0" width="400" height="300"/>' + list.map(function (o) { var d = shapeDef(o.t); return '<g transform="translate(' + o.x + ' ' + o.y + ') rotate(' + o.r + ') scale(' + o.s + ')" class="' + (d[3] ? 'fill' : 'line') + '" style="--c:' + SCOL[o.c] + '">' + d[2] + '</g>'; }).join('');
    return svg;
  }
  function picLabel(list, when) { return when + ' shape picture, ' + list.length + ' shape' + (list.length === 1 ? '' : 's') + ': ' + list.map(function (o) { return SCOLN[o.c] + ' ' + shapeDef(o.t)[1].toLowerCase(); }).join(', '); }
  function openShapes(key, after) {
    var d = $('dlg'); clear(d); killTimers(); d.className = 'gx-make';
    var L = G[key], sel = L.length ? L.length - 1 : -1, live = h('p', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
    var board = document.createElementNS(SVGNS, 'svg'); board.setAttribute('viewBox', '0 0 400 300'); board.setAttribute('class', 'gx-board'); board.setAttribute('role', 'group'); board.setAttribute('aria-label', 'Your picture. Tab to a shape, then use the arrow keys to move it.');
    var ctl = h('div', { class: 'gx-ctl', role: 'group', 'aria-label': 'Change the chosen shape' });
    function cur() { return L[sel]; }
    function draw(focus) {
      board.innerHTML = '<rect class="bg" x="0" y="0" width="400" height="300"/>' + (L.length ? '' : '<text x="200" y="155" text-anchor="middle" class="hintxt">Tap a shape below to begin</text>');
      L.forEach(function (o, i) {
        var d = shapeDef(o.t), g = document.createElementNS(SVGNS, 'g');
        g.setAttribute('transform', 'translate(' + o.x + ' ' + o.y + ') rotate(' + o.r + ') scale(' + o.s + ')'); g.setAttribute('class', 'shp ' + (d[3] ? 'fill' : 'line') + (i === sel ? ' sel' : ''));
        g.setAttribute('style', '--c:' + SCOL[o.c]); g.setAttribute('data-i', i); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
        g.setAttribute('aria-label', SCOLN[o.c] + ' ' + d[1].toLowerCase() + ', shape ' + (i + 1) + ' of ' + L.length + (i === sel ? ', chosen' : '') + '. Arrow keys move it, R turns it, plus and minus resize, C changes colour, Delete removes it.');
        g.innerHTML = '<circle class="halo" r="34"/>' + d[2]; board.appendChild(g);
      });
      clear(ctl); var on = !!cur();
      [['Turn', function () { cur().r = (cur().r + 30) % 360; }], ['Bigger', function () { cur().s = Math.min(2.6, +(cur().s + .2).toFixed(2)); }], ['Smaller', function () { cur().s = Math.max(.4, +(cur().s - .2).toFixed(2)); }], ['Colour', function () { cur().c = (cur().c + 1) % SCOL.length; }], ['Remove', function () { L.splice(sel, 1); sel = L.length - 1; }]]
        .forEach(function (x) { ctl.appendChild(h('button', { class: 'btn small', type: 'button', disabled: on ? null : true, onclick: function () { x[1](); buzz(); draw(true); } }, x[0])); });
      if (focus && cur()) { var f = board.querySelector('[data-i="' + sel + '"]'); if (f) f.focus(); }
    }
    function add(t) {
      if (L.length >= 24) { live.textContent = 'That is plenty of shapes. Move or remove one first.'; return; }
      var n = L.length; L.push({ t: t, x: 200 + ((n * 47) % 160) - 80, y: 150 + ((n * 31) % 100) - 50, r: 0, s: 1, c: n % SCOL.length }); sel = L.length - 1; buzz();
      live.textContent = shapeDef(t)[1] + ' added.'; draw(false);
    }
    board.addEventListener('keydown', function (e) {
      var g = e.target.closest && e.target.closest('[data-i]'); if (!g) return; sel = +g.getAttribute('data-i'); var o = cur(), st = e.shiftKey ? 30 : 10, k = e.key, did = true;
      if (k === 'ArrowLeft') o.x = Math.max(0, o.x - st); else if (k === 'ArrowRight') o.x = Math.min(400, o.x + st); else if (k === 'ArrowUp') o.y = Math.max(0, o.y - st); else if (k === 'ArrowDown') o.y = Math.min(300, o.y + st);
      else if (k === 'r' || k === 'R') o.r = (o.r + 30) % 360; else if (k === '+' || k === '=') o.s = Math.min(2.6, +(o.s + .2).toFixed(2)); else if (k === '-') o.s = Math.max(.4, +(o.s - .2).toFixed(2));
      else if (k === 'c' || k === 'C') o.c = (o.c + 1) % SCOL.length; else if (k === 'Delete' || k === 'Backspace') { L.splice(sel, 1); sel = L.length - 1; } else did = false;
      if (did) { e.preventDefault(); draw(true); }
    });
    board.addEventListener('focusin', function (e) { var g = e.target.closest && e.target.closest('[data-i]'); if (g && +g.getAttribute('data-i') !== sel) { sel = +g.getAttribute('data-i'); board.querySelectorAll('.shp').forEach(function (x) { x.classList.toggle('sel', x === g); }); clear(ctl); draw(true); } });
    board.addEventListener('pointerdown', function (e) {
      var g = e.target.closest && e.target.closest('[data-i]'); if (!g) return; e.preventDefault(); sel = +g.getAttribute('data-i');
      board.querySelectorAll('.shp').forEach(function (x) { x.classList.toggle('sel', x === g); }); var o = cur(), m = board.getScreenCTM().inverse(), pt = board.createSVGPoint();
      function at(ev) { pt.x = ev.clientX; pt.y = ev.clientY; return pt.matrixTransform(m); }
      var s0 = at(e), ox = o.x - s0.x, oy = o.y - s0.y; try { g.setPointerCapture(e.pointerId); } catch (x) {}
      function mv(ev) { var q = at(ev); o.x = Math.round(Math.max(0, Math.min(400, q.x + ox))); o.y = Math.round(Math.max(0, Math.min(300, q.y + oy))); g.setAttribute('transform', 'translate(' + o.x + ' ' + o.y + ') rotate(' + o.r + ') scale(' + o.s + ')'); }
      function up() { g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up); draw(false); }
      g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    });
    var tray = h('div', { class: 'gx-tray', role: 'group', 'aria-label': 'Shapes to add' });
    SHAPES.forEach(function (x, i) {
      var b = h('button', { class: 'gx-tshape', type: 'button', 'aria-label': 'Add a ' + x[1].toLowerCase(), onclick: function () { add(x[0]); } });
      b.innerHTML = '<svg viewBox="-40 -30 80 60" aria-hidden="true" focusable="false"><g class="' + (x[3] ? 'fill' : 'line') + '" style="--c:' + SCOL[i % SCOL.length] + '">' + x[2] + '</g></svg>'; tray.appendChild(b);
    });
    var done = h('button', { class: 'btn primary', type: 'button', onclick: function () {
      var keepTop = d.querySelector('.gx-mtop'); clear(d); d.className = 'gx-make settled';
      var box = h('div', { class: 'gx-msettle' }, h('h2', { id: 'dlgTitle', tabindex: '-1', text: 'Your picture' }), shapeSvg(L, 'gx-mini', picLabel(L, key === 'picEnd' ? 'Closing' : 'Opening')),
        h('p', { class: 'gx-mprompt', text: 'Take a moment with it. You do not need to know what it means.' }));
      var nb = h('div'); box.appendChild(nb); d.appendChild(box);
      noticeBeat(nb, function () { d.close(); if (after) after(); }, 'Carry on');
      nb.appendChild(h('button', { class: 'btn', type: 'button', onclick: function () { openShapes(key, after); } }, 'Keep arranging'));
    } }, 'It feels right');
    d.appendChild(h('div', { class: 'gx-mtop' }, h('div', null, h('h2', { id: 'dlgTitle', tabindex: '-1', text: key === 'picEnd' ? 'Make a closing picture' : 'Make a shape picture' }),
      h('p', { class: 'gx-mprompt', text: 'Add shapes and move them around until it feels right. You will know.' })), done));
    d.appendChild(h('div', { class: 'gx-mboard' }, board));
    d.appendChild(ctl);
    d.appendChild(h('div', { class: 'gx-mfoot' }, h('p', { class: 'gx-lab', text: 'Tap a shape to add it' }), tray, h('div', { class: 'bd-btns' }, h('button', { class: 'btn small', type: 'button', onclick: function () { L.splice(0, L.length); sel = -1; draw(false); } }, 'Clear the picture'))));
    d.appendChild(live);
    d.onclose = function () { if (!after) render(); };
    draw(false); if (!d.open) d.showModal(); $('dlgTitle').focus();
  }
  $('pauseBtn').addEventListener('click', openPause);
  var framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (framed) { var fs = h('a', { class: 'gx-link gx-fullscreen', href: location.href.split('#')[0], target: '_blank', rel: 'noopener' }, 'Open full screen', h('span', { class: 'sr-only', text: ' (opens in a new tab)' })); var pb = $('pauseBtn'); pb.parentNode.insertBefore(fs, pb); }
  function openAbout() {
    var d = $('dlg'); clear(d); killTimers(); d.className = 'gx-pause';
    d.appendChild(h('h2', { id: 'dlgTitle', tabindex: '-1', text: 'About Kelle' }));
    d.appendChild(h('p', { text: 'Kelle is a reflection guide, not a therapist or a substitute for one. Nothing here diagnoses anything.' }));
    d.appendChild(h('p', { text: 'Your answers stay in this browser unless you choose to download them, or to keep your map on this device. Nothing is sent anywhere.' }));
    d.appendChild(h('p', { class: 'small', text: 'If this is bringing up more than you want to hold alone, please talk to someone you trust or a health professional. In the UK, Samaritans are free to call at any time on 116 123.' }));
    d.appendChild(h('div', { class: 'navrow' }, h('span'), h('button', { class: 'btn primary', type: 'button', onclick: function () { d.close(); } }, 'Close')));
    d.onclose = null; if (!d.open) d.showModal(); $('dlgTitle').focus();
  }
  $('aboutBtn').addEventListener('click', openAbout);
  function nudge() {
    var p = h('p', { class: 'gx-nudge' }, 'Busy mind? Try ', h('button', { class: 'gx-link', type: 'button', onclick: function () { openShapes('pic'); } }, 'a shape picture'), ' or ', h('button', { class: 'gx-link', type: 'button', onclick: function () { openBreath(); } }, 'a breath'), ' first.');
    return p;
  }
  function breathLink() { return h('button', { class: 'btn small', type: 'button', onclick: function () { openBreath(); } }, 'Take a guided breath'); }

  /* ------------------------------------------------------------- helpers */
  var TC = ['t-mint', 't-sun', 't-blush', 't-day', 't-aqua', 't-lime', 't-glow'];
  function tile(label, i, pressed, onclick, tag) {
    var b = h('button', { class: 'tile ' + TC[i % TC.length], type: 'button', 'data-v': String(i % 4), 'aria-pressed': String(!!pressed) },
      h('span', { class: 'tick' }, h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' })), h('span', { text: label }), tag ? h('span', { class: 'tag', text: '(' + tag + ')' }) : null);
    b.querySelector('svg').innerHTML = '<path d="M5 13l4 4L19 7"/>';
    b.addEventListener('click', onclick); return b;
  }
  var HAND = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5c0 3.6-2.4 6.5-6 6.5-2.6 0-4-1.2-5.4-3.3L4.2 14a1.5 1.5 0 0 1 2.4-1.8L9 14.5"/></svg>';
  /* doit: a short, bold "what to do" line with a hand icon, for people who skim. */
  function doit(text) { var p = h('p', { class: 'gx-do' }); p.innerHTML = HAND; p.appendChild(h('span', { text: text })); return p; }
  function head(t, lede, todo) { return [h('h1', { text: t }), lede ? h('p', { class: 'lede', text: lede }) : null, todo ? doit(todo) : null]; }
  function go(i) { G.dir = i >= G.i ? 1 : -1; G.at = ''; G.i = Math.max(0, Math.min(seq().length - 1, i)); render(); window.scrollTo(0, 0); try { $('main').focus({ preventScroll: true }); } catch (e) {} }
  /* navRow: Back on the left, the next button on the right. When the next button is greyed out, a plain hint says why. */
  function navRow(nextEl, backFn, extra) {
    var right = null;
    if (nextEl) {
      var hint = h('p', { class: 'gx-hint', 'aria-live': 'polite' });
      function sync(changed) {
        var off = nextEl.disabled && !nextEl.hidden; hint.textContent = off ? (nextEl.getAttribute('data-hint') || 'Choose an option above to carry on') : '';
        hint.hidden = !off;
        if (changed && !nextEl.disabled && !nextEl.hidden) { nextEl.classList.remove('ready'); void nextEl.offsetWidth; nextEl.classList.add('ready');
          var r = nextEl.getBoundingClientRect(); if (r.bottom > window.innerHeight) nextEl.scrollIntoView({ block: 'nearest', behavior: reduce() ? 'auto' : 'smooth' }); }
      }
      sync(false); try { new MutationObserver(function () { sync(true); }).observe(nextEl, { attributes: true, attributeFilter: ['disabled', 'hidden'] }); } catch (e) {}
      right = h('div', { class: 'right' }, extra || null, hint, nextEl);
    }
    return h('div', { class: 'navrow gx-dock' }, G.i > 0 || G.at ? h('button', { class: 'btn', type: 'button', onclick: backFn || function () { go(G.i - 1); } }, 'Back') : h('span'), right);
  }
  /* dock: the action bar's main button can change job (for example, "Done choosing" then "Continue"). */
  function dockCtl(hint) {
    var act = null, cnt = h('p', { class: 'gx-count', role: 'status' });
    var n = nextBtn('Continue', true, function () { if (act) act(); else go(G.i + 1); }, hint);
    function ui(mode, label, ok, fn, status) { if (mode === 'hide') { n.hidden = true; cnt.textContent = ''; return; } act = fn || null; n.textContent = label || 'Continue'; n.disabled = !ok; n.hidden = false; cnt.textContent = status || ''; }
    return { n: n, cnt: cnt, ui: ui };
  }
  function nextBtn(label, disabled, fn, hint) { return h('button', { class: 'btn primary', type: 'button', disabled: disabled ? true : null, 'data-hint': hint || null, onclick: fn || function () { go(G.i + 1); } }, label || 'Continue'); }
  /* A short optional text box. Kept in memory only. Never read by any logic. */
  var tfN = 0;
  function textField(label, obj, key, max, rows, ph) {
    var id = 'tf' + (++tfN), ta = h('textarea', { id: id, rows: rows || 2, maxlength: String(max), placeholder: ph || 'Optional' }), cnt = h('span', { class: 'small muted', text: '' });
    ta.value = obj[key] || '';
    function upd() { cnt.textContent = ta.value.length + ' of ' + max + ' characters'; } upd();
    ta.addEventListener('input', function () { obj[key] = ta.value; upd(); });
    return h('div', { class: 'gx-tf' }, h('label', { for: id, text: label }), ta, h('p', { class: 'small muted', text: 'Stays on this device. Please leave out names and personal details. ' }, cnt));
  }
  function topThemes() { return rankOf(G.T).map(theme); }
  function theme(id) { return THEMES.filter(function (t) { return t.id === id; })[0]; }

  /* stepper: shows one question at a time. Answered questions fold into a single line with a Change button. */
  function stepper(host, steps, onChange) {
    var edit = -1;
    function draw(focus) {
      clear(host); var shown = false;
      steps.forEach(function (st, i) {
        if (shown || (st.skip && st.skip())) return;
        if (st.done() && edit !== i) {
          host.appendChild(h('div', { class: 'gx-sdone' }, h('span', { class: 'gx-sq', text: st.title }), h('span', { class: 'gx-sa', text: st.summary() }),
            h('button', { class: 'btn small', type: 'button', 'aria-label': 'Change: ' + st.title, onclick: function () { edit = i; draw(true); } }, 'Change')));
          return;
        }
        shown = true;
        var sec = h('section', { class: 'gx-step' }, h('h2', { class: 'gx-h2', tabindex: '-1', text: st.title }));
        if (st.todo) sec.appendChild(doit(st.todo));
        sec.appendChild(st.body(function () { edit = -1; draw(true); }, function () { if (onChange) onChange(); }));
        host.appendChild(sec);
        if (focus) sec.querySelector('h2').focus({ preventScroll: true });
      });
      if (onChange) onChange(!shown);
    }
    draw(false); return { draw: draw };
  }

  /* ---------------------------------------------------- generic duels */
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function pairsFor(ids, cap) {
    var n = ids.length, seen = {}, ps = [];
    function add(a, b) { var k = Math.min(a, b) + '-' + Math.max(a, b); if (a === b || seen[k]) return; seen[k] = 1; ps.push([ids[a], ids[b]]); }
    if (n <= 3) { for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) add(i, j); }
    else { for (var a = 0; a < n; a++) add(a, (a + 1) % n); for (var b = 0; b < Math.floor(n / 2); b++) add(b, b + Math.floor(n / 2)); }
    ps = ps.slice(0, cap || 8);
    var st = [3, 5, 7].filter(function (s) { return gcd(s, ps.length) === 1; })[0] || 1, out = []; for (var k = 0; k < ps.length; k++) out.push(ps[(k * st) % ps.length]); return out;
  }
  function rankIds(ids, pairs, choices) {
    var w = {}; pairs.forEach(function (p, i) { var c = choices[i]; if (c === undefined) return; if (c === 2) { w[p[0]] = (w[p[0]] || 0) + .5; w[p[1]] = (w[p[1]] || 0) + .5; } else w[p[c]] = (w[p[c]] || 0) + 1; });
    return ids.slice().sort(function (a, b) { return (w[b] || 0) - (w[a] || 0) || ids.indexOf(a) - ids.indexOf(b); });
  }
  function rankOf(P) { return rankIds(P.sel, P.pairs, P.choices); }
  /* pickDuel: pick up to max, then head to heads, then a ranked result. cfg: items [{id,label,tag}], max, noun, topN, onState(done) */
  function pickDuel(P, cfg) {
    var host = h('div'), byId = {}, page = 0; cfg.items.forEach(function (it) { byId[it.id] = it; });
    function lab(id) { return byId[id].label; }
    function draw(focus) {
      clear(host);
      if (P.phase === 'pick') {
        if (cfg.pickDo) host.appendChild(doit(cfg.pickDo));
        var cloud = h('div', { class: 'cloud' + (cfg.grid ? ' gx-g3' : ''), role: 'group', 'aria-label': cfg.noun });
        var paged = cfg.grid && cfg.items.length > 6 && window.matchMedia && matchMedia('(max-width: 560px)').matches, from = paged ? page * 6 : 0, to = paged ? from + 6 : cfg.items.length;
        cfg.items.forEach(function (it, i) { if (i < from || i >= to) return; cloud.appendChild(tile(it.label, i, P.sel.indexOf(it.id) >= 0, function () {
          var ix = P.sel.indexOf(it.id); if (ix >= 0) P.sel.splice(ix, 1); else if (P.sel.length < cfg.max) P.sel.push(it.id); else { say('That is ' + cfg.max + '. Tap one you chose to put it back, then choose another.'); return; }
          buzz(); draw(false); var f = host.querySelectorAll('.cloud .tile')[i - from]; if (f) f.focus({ preventScroll: true }); }, it.tag)); });
        host.appendChild(cloud);
        if (paged) host.appendChild(h('div', { class: 'bd-btns gx-pager' }, h('p', { class: 'small muted', text: 'Showing ' + (from + 1) + ' to ' + Math.min(to, cfg.items.length) + ' of ' + cfg.items.length }),
          h('button', { class: 'btn small', type: 'button', onclick: function () { page = page ? 0 : 1; draw(false); var f = host.querySelector('.cloud .tile'); if (f) f.focus(); } }, page ? 'See the first ' + 6 : 'See ' + (cfg.items.length - 6) + ' more')));
        var n = P.sel.length;
        var duel = !cfg.noDuel && n >= 2;
        cfg.ui('pick', duel ? 'Done, now compare them' : 'Done choosing', n > 0, function () {
          if (!duel) { P.phase = 'result'; } else { P.pairs = pairsFor(P.sel, cfg.cap || 8); P.choices = []; P.phase = 'duel'; } draw(true); }, n + ' of ' + cfg.max + ' chosen');
        return;
      }
      if (P.phase === 'duel') {
        cfg.ui('hide');
        var i = P.choices.length, total = P.pairs.length;
        if (i >= total) { P.phase = 'result'; draw(true); return; }
        host.appendChild(h('div', { class: 'bd-prog', role: 'progressbar', 'aria-label': 'Head to heads completed', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': i }, h('i', { style: 'width:' + (i / total * 100) + '%' })));
        host.appendChild(h('p', { class: 'small muted gx-of', text: 'Head to head ' + (i + 1) + ' of ' + total }));
        host.appendChild(doit(cfg.ask));
        var p = P.pairs[i];
        function ch(c) { P.choices.push(c); buzz(); draw(true); }
        var a = h('button', { class: 'bd-duel a', type: 'button', onclick: function () { ch(0); } }, h('span', { text: lab(p[0]) }), h('small', { text: cfg.pickWord || 'matters more' }));
        var b = h('button', { class: 'bd-duel b', type: 'button', onclick: function () { ch(1); } }, h('span', { text: lab(p[1]) }), h('small', { text: cfg.pickWord || 'matters more' }));
        host.appendChild(h('div', { class: 'bd-arena' }, a, h('span', { class: 'vs', text: 'or' }), b));
        host.appendChild(h('div', { class: 'bd-btns' }, h('button', { class: 'btn small', type: 'button', onclick: function () { ch(2); } }, 'Both feel the same'),
          i ? h('button', { class: 'btn small', type: 'button', onclick: function () { P.choices.pop(); draw(true); } }, 'Undo the last one') : null));
        if (focus) a.focus(); return;
      }
      /* result */
      var rk = rankOf(P); cfg.ui('done', 'Continue', true, null, '');
      host.appendChild(h('p', { class: 'lede', id: 'reslab', tabindex: '-1', text: cfg.resultLede(rk.map(lab)) }));
      var ul = h('ul', { class: 'stones', 'aria-label': cfg.noun + ', strongest first' });
      rk.forEach(function (id, r) { ul.appendChild(h('li', { class: 'stone ' + (r === 0 ? 's3' : (r === 1 ? 's2' : 's1')) }, h('span', { text: lab(id) }), h('span', { class: 'sr-only', text: ', number ' + (r + 1) }))); });
      host.appendChild(ul);
      host.appendChild(h('div', { class: 'bd-btns' }, h('button', { class: 'btn small', type: 'button', onclick: function () { P.phase = 'pick'; P.pairs = []; P.choices = []; draw(true); } }, 'Change my ' + cfg.noun), !cfg.noDuel && P.sel.length > 1 ? h('button', { class: 'btn small', type: 'button', onclick: function () { P.pairs = pairsFor(P.sel, cfg.cap || 8); P.choices = []; P.phase = 'duel'; draw(true); } }, 'Do the head to heads again') : null));
      if (focus) { var r = $('reslab'); if (r) r.focus({ preventScroll: true }); }
    }
    draw(false); return host;
  }

  /* ------------------------------------------------------------ 0. arrive */
  var TORCH = '<svg viewBox="0 0 120 80" aria-hidden="true" focusable="false"><g class="beam"><path d="M70 40 L118 12 L118 68 Z"/></g><g class="body"><rect x="10" y="30" width="44" height="20" rx="6"/><path d="M54 28 L70 22 L70 58 L54 52 Z"/><rect x="22" y="34" width="10" height="5" rx="2" class="btn-s"/></g></svg>';
  function viewArrive() {
    var torch = h('div', { class: 'gx-torch' }); torch.innerHTML = TORCH;
    var w = h('div', { class: 'gx-fade gx-arrive' },
      h('div', { class: 'gx-hero' }, torch, h('h1', { text: 'Welcome. Let us turn the torch around.' })),
      h('p', { class: 'lede', text: 'Most of the day, our attention points outwards: at screens, people and lists. This is a short walk the other way, to see what is here.' }),
      h('ul', { class: 'gx-rules rv1', 'aria-label': 'Three house rules' }, h('li', { class: 't-mint' }, 'No wrong answers'), h('li', { class: 't-sun' }, 'Curious, not judging'), h('li', { class: 't-aqua' }, 'You choose how deep')));
    var sv = loadSaved();
    if (sv) {
      var sg = sv.G, st = (sg.T && sg.T.sel && sg.T.sel.length) ? rankIds(sg.T.sel, sg.T.pairs || [], sg.T.choices || []).map(theme)[0] : null;
      var back = h('section', { class: 'gx-back rv1', 'aria-labelledby': 'backh' }, h('h2', { class: 'gx-h2', id: 'backh', text: 'Welcome back' }),
        h('p', { text: 'On ' + savedDate(sv) + ' you looked at ' + (st ? '"' + lc(st.p) + '"' : 'what was here') + '. Your map is still on this device.' }),
        h('div', { class: 'bd-btns' },
          h('button', { class: 'btn', type: 'button', onclick: function () { G = sv.G; G.at = ''; G.mapTab = 'found'; G.i = seq().length - 1; render(); window.scrollTo(0, 0); } }, 'See my last map'),
          h('button', { class: 'btn small', type: 'button', onclick: function () { forget(); dropCareer(); render(); } }, 'Forget it')),
        h('p', { class: 'small muted', text: 'Or begin a fresh look below. Your last map stays until you start keeping a new one.' }));
      w.appendChild(back);
      var rl = w.querySelector('.gx-rules'); if (rl) rl.remove();   /* returning: the house rules are already known */
    }
    w.appendChild(h('h2', { class: 'gx-h2 rv2', text: 'First, step out of busy thinking' }));
    w.appendChild(h('div', { class: 'gx-doors2 rv2' },
      h('button', { class: 'tile big t-mint', type: 'button', onclick: function () { openBreath(function () { go(1); }); } }, h('span', { class: 'gx-lvname', text: 'Begin with a breath' }), h('span', { class: 'sub', text: 'Three slow breaths on a quiet screen. About forty seconds.' })),
      h('button', { class: 'tile big t-sun', type: 'button', onclick: function () { openShapes('pic', function () { go(1); }); } }, h('span', { class: 'gx-lvname', text: 'Begin with shapes' }), h('span', { class: 'sub', text: 'Arrange a few shapes until it feels right. No words needed.' }))));
    w.appendChild(h('p', { class: 'gx-skip rv3' }, h('button', { class: 'gx-link', type: 'button', onclick: function () { go(1); } }, 'Skip and start')));
    return w;
  }

  /* ---------------------------------------------------------- 0b. time */
  function viewTime() {
    var w = h('div', { class: 'gx-fade' }, head('How much time do you have?', null, 'Tap one, then press Continue'));
    var n = nextBtn('Continue', !G.lv, null, 'Choose how much time you have first'), list = h('div', { class: 'gx-levels', role: 'group', 'aria-label': 'How much time you have' });
    function draw() {
      clear(list);
      LEVELS.forEach(function (L, i) {
        var on = G.lv === L.id;
        list.appendChild(h('button', { class: 'tile big ' + TC[i * 2 % TC.length], type: 'button', 'data-v': '0', 'aria-pressed': String(on), onclick: function () {
          G.lv = L.id; buzz(); if (G.T.sel.length > L.themes) { G.T.sel = G.T.sel.slice(0, L.themes); G.T.phase = 'pick'; } if (G.V.sel.length > L.values) { G.V.sel = G.V.sel.slice(0, L.values); G.V.phase = 'pick'; } draw(); n.disabled = false; } },
          h('span', { class: 'gx-lvname', text: L.name }), h('span', { class: 'gx-lvtime', text: 'About ' + estimate(L) + ' minutes' }), h('span', { class: 'sub', text: L.blurb })));
      });
    }
    draw(); w.appendChild(list);
    w.appendChild(h('p', { class: 'small muted gx-gap', text: 'Not sure? Quick Scan is a good first go. You can come back for a deeper one.' }));
    w.appendChild(navRow(n)); return w;
  }

  /* --------------------------------------------------------------- 1. why */
  function viewWhy() {
    var w = h('div', { class: 'gx-fade' }, head('Let us start with you'));
    var n = nextBtn('Continue', !(G.why && G.pos), null, 'Answer both questions to carry on'), host = h('div'), calm = h('div');
    stepper(host, [
      { title: 'What brings you here?', todo: 'Tap the one that is closest', done: function () { return !!G.why; }, summary: function () { return G.why; },
        body: function (next) { var c = h('div', { class: 'cloud', role: 'group', 'aria-label': 'What brings you here' }); REASONS.forEach(function (r, i) { c.appendChild(tile(r, i, G.why === r, function () { G.why = r; buzz(); next(); })); }); return c; } },
      { title: 'How do things feel right now?', todo: 'Tap the one that is closest', done: function () { return !!G.pos; }, summary: function () { return G.pos; },
        body: function (next) { var c = h('div', { class: 'cloud', role: 'group', 'aria-label': 'How things feel right now' }); POS.forEach(function (p, i) { c.appendChild(tile(p[0], i + 2, G.pos === p[0], function () { G.pos = p[0]; buzz(); if (p[0] === 'Stormy') say('Thank you for telling me. We will go gently, and you can pause whenever you like.'); next(); }, p[1])); }); return c; } }
    ], function () { n.disabled = !(G.why && G.pos); clear(calm); if (G.pos === 'Stormy') calm.appendChild(h('p', { class: 'gx-nudge gx-gap' }, 'Things feel stormy. If it helps, ', h('button', { class: 'gx-link', type: 'button', onclick: function () { openBreath(); } }, 'take a breath first'), '. There is no rush.')); });
    w.appendChild(host); w.appendChild(calm); w.appendChild(navRow(n)); return w;
  }

  /* --------------------------------------------------------------- 2. pull */
  function viewPull() {
    var L = lvl(), w = h('div', { class: 'gx-fade' }, head('What pulls at you most?')), D = dockCtl('Tap at least one to carry on');
    if (G.T.phase === 'pick' && !G.T.sel.length) w.appendChild(nudge());
    w.appendChild(pickDuel(G.T, { items: THEMES.map(function (t) { return { id: t.id, label: t.p, tag: t.n }; }), max: L.themes, cap: 8, grid: true, pickDo: 'Tap up to ' + L.themes + ' that sound like you', noun: 'themes', ask: 'Tap the one that pulls harder right now', pickWord: 'pulls harder',
      resultLede: function (l) { return l.length > 1 ? 'The one pulling hardest: "' + l[0] + '". Close behind: "' + l[1] + '".' : 'The one pulling hardest: "' + l[0] + '".'; }, ui: D.ui }));
    w.appendChild(navRow(D.n, null, D.cnt)); return w;
  }

  /* ------------------------------------------------------------ the work path
     The career journey opens full screen inside this page, so nothing here is lost.
     It starts at the time level chosen here, with any values chosen here already picked (matched to the career values). */
  var VMAP = { Calm: 'Peace', Connection: 'Friendship', Freedom: 'Freedom and independence', Honesty: 'Integrity', Growth: 'Learning and growth', Health: 'Physical health', Kindness: 'Helping others', Creativity: 'Artistic creativity', Security: 'Safety and security', Fun: 'Fun', Meaning: 'Self realisation', Independence: 'Autonomy', Belonging: 'Belonging', Contribution: 'Impact on society', Balance: 'Life balance' };
  var CAREER_KEY = 'kc_career_scorm_standalone_v1', careerLayer = null, careerFrom = null;
  function openCareer() {
    careerFrom = document.activeElement;
    if (!careerLayer) {
      var vals = G.V.sel.map(function (v) { return VMAP[v]; }).filter(Boolean);
      var hash = 'embed=1&lv=' + ({ quick: 1, standard: 2, deep: 3 }[G.lv] || 2) + '&keep=' + (G.keep ? 1 : 0) + '&v=' + encodeURIComponent(vals.join('|'));
      careerLayer = h('div', { class: 'gx-career', id: 'careerLayer' }, h('iframe', { src: 'career/index.html#' + hash, title: 'Work and direction path' }));
      document.body.appendChild(careerLayer);
    }
    else { try { careerLayer.querySelector('iframe').contentWindow.KCareerSeed(G.V.sel.map(function (v) { return VMAP[v]; }).filter(Boolean)); } catch (e) {} }
    careerLayer.hidden = false; document.documentElement.classList.add('gx-career-open');
    document.querySelector('header.top').inert = true; $('main').inert = true;
    G.career = G.career || { opened: true, essential: [], top: [], steps: [] };
    var fr = careerLayer.querySelector('iframe'); setTimeout(function () { try { fr.focus(); } catch (e) {} }, 60);
  }
  function closeCareer() {
    if (!careerLayer) return;
    try { var r = careerLayer.querySelector('iframe').contentWindow.KCareerResult(); if (r) G.career = r; } catch (e) {}
    careerLayer.hidden = true; document.documentElement.classList.remove('gx-career-open');
    document.querySelector('header.top').inert = false; $('main').inert = false;
    render(); say('Welcome back. Everything here is as you left it.');
    var f = careerFrom && document.body.contains(careerFrom) ? careerFrom : $('main'); try { f.focus({ preventScroll: true }); } catch (e) {}
  }
  function dropCareer() { if (careerLayer) { careerLayer.remove(); careerLayer = null; } try { localStorage.removeItem(CAREER_KEY); } catch (e) {} }
  window.KelleCareer = { close: closeCareer };
  function careerBits() {
    var c = G.career; if (!c) return [];
    var out = [];
    if (c.top && c.top.length) out.push(['Top matches', c.top.join(', ')]);
    if (c.essential && c.essential.length) out.push(['Essential at work', c.essential.join(', ')]);
    if (c.steps && c.steps.length) out.push(['First steps', c.steps.slice(0, 3).join('; ')]);
    return out;
  }

  /* ------------------------------------------------------------ branch point */
  function viewBranch() {
    var w = h('div', { class: 'gx-fade' }), host = h('div');
    if (needClarify()) {
      var t = topThemes()[0];
      w.appendChild(h('h1', { text: 'Where do you notice this most?' }));
      w.appendChild(h('p', { class: 'lede', text: 'You chose "' + lc(t.p) + '". There is no right answer. Your reply just helps me suggest where we might explore next.' })); w.appendChild(doit('Tap one'));
      var c = h('div', { class: 'cloud', role: 'group', 'aria-label': 'Where it shows up' });
      [['work', 'At work'], ['life', 'In my personal life'], ['both', 'Pretty much everywhere']].forEach(function (o, i) { c.appendChild(tile(o[1], i, false, function () { G.br.where = o[0]; buzz(); G.dir = 1; render(); try { var f = document.querySelector('#app h1, #app .lede'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); } } catch (e) {} })); });
      w.appendChild(c); w.appendChild(navRow(null)); return w;
    }
    w.appendChild(h('h1', { id: 'brh', tabindex: '-1', text: 'Something here may be worth exploring' }));
    w.appendChild(h('p', { class: 'lede', text: 'Some of what you chose seems to touch on work and direction. I may be wrong, so see what you think. If you are curious, there is a path that explores it in depth: your values at work, your strengths, what you need, and where it could lead. You can take it now, or carry on and come back to it from your map.' }));
    w.appendChild(h('div', { class: 'bd-btns' },
      h('button', { class: 'btn primary', type: 'button', onclick: function () { G.br.dismissed = true; go(G.i + 1); openCareer(); } }, 'Yes, let us explore it'),
      h('button', { class: 'btn', type: 'button', onclick: function () { G.br.dismissed = true; go(G.i + 1); } }, 'Not now, carry on')));
    w.appendChild(navRow(null)); return w;
  }
  function viewCareer() {
    var w = h('div', { class: 'gx-fade' }, head('The work and direction path', 'Placeholder. This is where the career explorer will open.'));
    w.appendChild(h('section', { class: 'panel stack' }, h('h2', { text: 'What would happen here' }),
      h('p', { text: 'You would move into the career path at ' + lvl().name + ', with your values carried across, so you are not asked twice. When you finish, your results would join this map.' }),
      h('p', { class: 'small muted', text: 'For now, nothing is wired in. Test how the offer felt, then carry on.' }),
      h('div', { class: 'bd-btns' }, h('button', { class: 'btn primary', type: 'button', onclick: function () { G.br.dismissed = true; go(G.i + 1); } }, 'Carry on with this journey'), h('button', { class: 'btn', type: 'button', onclick: function () { G.at = ''; render(); window.scrollTo(0, 0); } }, 'Back'))));
    return w;
  }

  /* ------------------------------------------------------------- 3. values */
  function viewValues() {
    var L = lvl(), w = h('div', { class: 'gx-fade' }, head('What matters to you?')), D = dockCtl('Tap at least one to carry on');
    w.appendChild(pickDuel(G.V, { items: VALUES.map(function (v) { return { id: v, label: v }; }), max: L.values, noDuel: !L.valDuel, cap: L.valCap || 8, pickDo: 'Tap up to ' + L.values + ' that feel like yours', noun: 'values', ask: 'Tap the one that matters more to you', pickWord: 'matters more',
      resultLede: function (l) { return (l.length > 3 ? 'Your top three: ' : 'What matters to you: ') + l.slice(0, 3).join(', ') + '.'; }, ui: D.ui }));
    w.appendChild(navRow(D.n, null, D.cnt)); return w;
  }
  function topValues() { return rankOf(G.V).slice(0, 3); }

  /* ------------------------------------------------------------ 4. moment */
  function viewMoment() {
    var t = topThemes()[0], w = h('div', { class: 'gx-fade' }, head('Let us look at one moment.', t ? 'Something to do with "' + lc(t.p) + '".' : null, 'Tap the moment that is closest. Writing is optional.'));
    var cloud = h('div', { class: 'cloud', role: 'group', 'aria-label': 'Kinds of moment' }), opts = (t ? t.m : []).concat(['Something else']);
    var n = nextBtn('Continue', !G.moment.kind, null, 'Tap a moment above to carry on');
    function draw() { clear(cloud); opts.forEach(function (m, i) { cloud.appendChild(tile(m, i, G.moment.kind === m, function () { G.moment.kind = m; draw(); n.disabled = false; buzz(); })); }); } draw();
    w.appendChild(cloud); w.appendChild(h('div', { style: 'margin-top:24px' }, textField('In a few words, what happened? (optional)', G.moment, 'text', 200, 3, 'e.g. a sentence or two')));
    w.appendChild(navRow(n)); return w;
  }

  /* ---------------------------------------------------------------- 5. door */
  function viewDoor() {
    var w = h('div', { class: 'gx-fade' }, head('Where would you like to start?', null, 'Tap the one that feels most comfortable'));
    var cloud = h('div', { class: 'cloud gx-doors', role: 'group', 'aria-label': 'Ways in' }), n = nextBtn('Continue', !G.door, null, 'Tap a way in to carry on');
    function draw() { clear(cloud); DOORS.forEach(function (d, i) { cloud.appendChild(tile(d[1], i, G.door === d[0], function () { G.door = d[0]; G.noBody = d[0] === 'nobody'; if (G.noBody) G.body = []; draw(); n.disabled = false; buzz(); if (d[0] === 'nobody') say('That is completely fine. We will work with feelings and thoughts, and leave the body out.'); }, d[2])); }); } draw();
    w.appendChild(cloud); w.appendChild(navRow(n)); return w;
  }

  /* ----------------------------------------------------------------- body */
  var NS = 'http://www.w3.org/2000/svg';
  function figure(interactive) {
    var fig = document.createElementNS(NS, 'svg'); fig.setAttribute('viewBox', '0 0 200 360'); fig.setAttribute('class', 'gx-fig'); fig.setAttribute('aria-hidden', 'true'); fig.setAttribute('focusable', 'false');
    var parts = { head: '<circle cx="100" cy="45" r="28" data-zone="head"/>', throat: '<rect x="86" y="74" width="28" height="24" rx="10" data-zone="throat"/>', shoulders: '<path d="M50 112 Q100 88 150 112 L142 130 Q100 116 58 130 Z" data-zone="shoulders"/>', chest: '<rect x="68" y="128" width="64" height="50" rx="22" data-zone="chest"/>', belly: '<rect x="70" y="182" width="60" height="54" rx="24" data-zone="belly"/>', arms: '<path d="M52 134 Q34 196 40 252 L58 252 Q60 196 66 144 Z M148 134 Q166 196 160 252 L142 252 Q140 196 134 144 Z" data-zone="arms"/>', legs: '<path d="M74 240 L70 342 L94 342 L98 240 Z M126 240 L130 342 L106 342 L102 240 Z" data-zone="legs"/>' };
    fig.innerHTML = Object.keys(parts).map(function (k) { return parts[k]; }).join('');
    if (!interactive) fig.classList.add('static');
    return fig;
  }
  function viewBody() {
    var w = h('div', { class: 'gx-fade' }, head('Where do you notice it?', null, 'Tap the body or the list. Tap again to undo.'));
    var wrap = h('div', { class: 'gx-body' }), fig = figure(true), list = h('div', { class: 'gx-pad', role: 'group', 'aria-label': 'Places in the body' }), go2 = nextBtn('Continue', true, null, 'Tap at least one place, or "Nowhere"');
    function toggle(z) { var ix = G.body.indexOf(z); if (ix >= 0) G.body.splice(ix, 1); else { G.body.push(z); G.noBody = false; } buzz(); paint(); }
    fig.addEventListener('click', function (e) { var z = e.target.getAttribute && e.target.getAttribute('data-zone'); if (z) toggle(z); });
    function paint() {
      fig.querySelectorAll('[data-zone]').forEach(function (el) { el.classList.toggle('on', G.body.indexOf(el.getAttribute('data-zone')) >= 0); });
      clear(list); ZONES.forEach(function (z, i) { list.appendChild(tile(z[1], i, G.body.indexOf(z[0]) >= 0, function () { toggle(z[0]); })); });
      list.appendChild(tile('Nowhere, or I am not sure', 5, G.noBody, function () { G.noBody = !G.noBody; if (G.noBody) G.body = []; buzz(); paint(); }));
      go2.disabled = !(G.body.length || G.noBody);
      if (G.body.length) say(G.body.length === 1 ? 'Thank you. Just notice it there for a breath.' : 'Thank you. Let your attention rest on those places for a breath.');
    }
    paint(); wrap.appendChild(fig); wrap.appendChild(list); w.appendChild(wrap);
    w.appendChild(h('p', { class: 'gx-nudge gx-gap' }, 'Want to stay with it? ', h('button', { class: 'gx-link', type: 'button', onclick: function () { var z = zoneNames(); openBreath(null, { note: z.length ? 'Let your attention rest on your ' + z.join(', ').toLowerCase() + '. Let the breath be easy. Nothing needs to change.' : 'Let the breath be easy. Nothing needs to change.' }); } }, 'Breathe with it for a moment'), '.'));
    w.appendChild(h('div', { class: 'gx-center' }, h('button', { class: 'btn small', type: 'button', onclick: function () { G.door = 'nobody'; G.noBody = true; G.body = []; var s = seq(); G.i = Math.min(G.i, s.length - 1); if (s[G.i] === 'body') G.i = s.indexOf('fuel'); go(G.i); } }, 'I would rather skip the body part')));
    w.appendChild(navRow(go2)); return w;
  }

  /* -------------------------------------------------------------- feelings */
  function chips(list, onRemove, label) {
    return h('ul', { class: 'mp-chips gx-mine', 'aria-label': label }, list.map(function (t) { return h('li', null, h('span', { text: t }), h('button', { class: 'x', type: 'button', 'aria-label': 'Remove ' + t, onclick: function () { onRemove(t); } }, '×')); }));
  }
  /* crumbs: where you are in a short journey, e.g. 1 Choose a path > 2 Get closer > 3 Pick words */
  function crumbs(steps, at) {
    return h('ol', { class: 'gx-crumbs', 'aria-label': 'Steps' }, steps.map(function (t, i) { return h('li', { class: i < at ? 'done' : (i === at ? 'now' : ''), 'aria-current': i === at ? 'step' : null }, h('span', { class: 'n', 'aria-hidden': 'true', text: String(i + 1) }), h('span', { text: t })); }));
  }
  function jdo(t) { var p = doit(t); p.id = 'jh'; p.setAttribute('tabindex', '-1'); return p; }
  function viewFeel() {
    var w = h('div', { class: 'gx-fade' }, head('What are you feeling?')), host = h('div'), ui = { s: 'fam', f: null, b: null };
    if (!G.feel.words.length) w.appendChild(nudge());
    var W = G.feel.words, MAX = 5, n = nextBtn(W.length ? 'Continue' : 'Skip this part');
    function sync() { n.textContent = W.length ? 'Continue' : 'Skip this part'; }
    function toggleWord(x) { var ix = W.indexOf(x); if (ix >= 0) W.splice(ix, 1); else if (W.length < MAX) W.push(x); else { say('That is five. Put one back to choose another.'); return false; } buzz(); sync(); return true; }
    function draw(focus) {
      clear(host);
      if (W.length) host.appendChild(h('div', { class: 'gx-mineRow' }, h('p', { class: 'gx-lab', text: 'Your words (' + W.length + ' of ' + MAX + ')' }), chips(W, function (t) { toggleWord(t); draw(false); }, 'Your chosen words')));
      var cloud = h('div', { class: 'cloud', role: 'group' }), back = null;
      if (ui.s === 'fam') {
        host.appendChild(crumbs(['Choose a path', 'Get closer', 'Pick words'], 0));
        host.appendChild(jdo('Tap the path that feels closest right now')); cloud.setAttribute('aria-label', 'Feeling paths');
        FEELINGS.forEach(function (f, i) { cloud.appendChild(tile(f.n, i, false, function () { ui.f = f; ui.s = 'br'; draw(true); }, f.d)); });
      } else if (ui.s === 'br') {
        host.appendChild(crumbs(['Choose a path', 'Get closer', 'Pick words'], 1));
        host.appendChild(jdo(ui.f.n + ': tap the one that is closest')); cloud.setAttribute('aria-label', ui.f.n + ' branches');
        ui.f.b.forEach(function (b, i) { cloud.appendChild(tile(b.n, i + 1, false, function () { ui.b = b; ui.s = 'w'; draw(true); })); });
        back = h('div', { class: 'bd-btns' }, h('button', { class: 'btn small', type: 'button', onclick: function () { ui.s = 'fam'; draw(true); } }, 'Back to the paths'));
      } else {
        host.appendChild(crumbs(['Choose a path', 'Get closer', 'Pick words'], 2));
        host.appendChild(jdo(ui.b.n + ': tap the words that fit, up to five in all')); cloud.setAttribute('aria-label', ui.b.n + ' words');
        ui.b.w.forEach(function (x, i) { cloud.appendChild(tile(x, i + 2, W.indexOf(x) >= 0, function (ev) { toggleWord(x); draw(false); var t = host.querySelectorAll('.cloud .tile')[i]; if (t) t.focus({ preventScroll: true }); })); });
        back = h('div', { class: 'bd-btns' }, h('button', { class: 'btn small', type: 'button', onclick: function () { ui.s = 'br'; draw(true); } }, 'Back to ' + ui.f.n.toLowerCase()), h('button', { class: 'btn sunny small', type: 'button', onclick: function () { ui.s = 'fam'; say('No problem. Try another path.'); draw(true); } }, 'None of these, try another path'));
      }
      host.appendChild(cloud); if (back) host.appendChild(back);
      var oid = 'ownf', oin = h('input', { id: oid, type: 'text', maxlength: '30', autocomplete: 'off', placeholder: 'e.g. a word of your own' });
      function addOwn() { var v = oin.value.trim(); if (v && W.indexOf(v) < 0) { if (toggleWord(v)) { oin.value = ''; draw(false); } } }
      oin.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addOwn(); } });
      host.appendChild(h('details', { class: 'bd-own' }, h('summary', { text: 'Add your own word' }), h('div', { class: 'addrow' }, h('div', null, h('label', { for: oid, text: 'Your own word' }), oin), h('button', { class: 'btn small', type: 'button', onclick: addOwn }, 'Add it'))));
      if (focus) { var f = $('jh') || host.querySelector('.cloud .tile'); if (f) f.focus({ preventScroll: true }); }
    }
    draw(false); w.appendChild(host); w.appendChild(navRow(n)); return w;
  }

  /* -------------------------------------------------------------- thoughts */
  function viewThink() {
    var w = h('div', { class: 'gx-fade' }, head('What was your mind saying?')), host = h('div'), ui = { f: null }, S = G.think.sents, n = nextBtn(S.length ? 'Continue' : 'Skip this part');
    function sync() { n.textContent = S.length || G.think.text ? 'Continue' : 'Skip this part'; }
    function tg(x) { var ix = S.indexOf(x); if (ix >= 0) S.splice(ix, 1); else if (S.length < 2) S.push(x); else { say('That is two. Put one back to choose another.'); return; } buzz(); sync(); }
    function draw(focus) {
      clear(host);
      if (S.length) host.appendChild(h('div', { class: 'gx-mineRow' }, h('p', { class: 'gx-lab', text: 'Your sentences (' + S.length + ' of 2)' }), chips(S, function (t) { tg(t); draw(false); }, 'Your chosen sentences')));
      var cloud = h('div', { class: 'cloud', role: 'group' });
      if (!ui.f) {
        host.appendChild(crumbs(['Choose a kind', 'Pick sentences'], 0));
        host.appendChild(jdo('Tap the kind of thought that sounds most familiar')); cloud.setAttribute('aria-label', 'Kinds of thought');
        THOUGHTS.forEach(function (t, i) { cloud.appendChild(tile(t.n, i, false, function () { ui.f = t; draw(true); })); }); host.appendChild(cloud);
      } else {
        host.appendChild(crumbs(['Choose a kind', 'Pick sentences'], 1));
        host.appendChild(jdo('"' + ui.f.n + '": tap up to two that sound familiar')); cloud.setAttribute('aria-label', ui.f.n + ' sentences');
        ui.f.s.forEach(function (x, i) { cloud.appendChild(tile(x, i + 1, S.indexOf(x) >= 0, function () { tg(x); draw(false); var t = host.querySelectorAll('.cloud .tile')[i]; if (t) t.focus({ preventScroll: true }); })); }); host.appendChild(cloud);
        host.appendChild(h('div', { class: 'bd-btns' }, h('button', { class: 'btn small sunny', type: 'button', onclick: function () { ui.f = null; say('No problem. Try another kind.'); draw(true); } }, 'None of these, try another kind')));
      }
      var tf = textField('Or in your own words (optional)', G.think, 'text', 120, 2, 'e.g. the words that kept looping'); tf.addEventListener('input', sync); host.appendChild(h('details', { class: 'bd-own', open: G.think.text ? true : null }, h('summary', { text: 'Write it in your own words' }), tf));
      if (focus) { var f = $('jh') || host.querySelector('.cloud .tile'); if (f) f.focus({ preventScroll: true }); }
    }
    draw(false); w.appendChild(host); w.appendChild(navRow(n)); return w;
  }

  /* ----------------------------------------------------------------- urges */
  function viewUrge() {
    var w = h('div', { class: 'gx-fade' }, head('What did you want to do?', null, 'Tap up to two, or skip')), cloud = h('div', { class: 'cloud', role: 'group', 'aria-label': 'Urges' }), n = nextBtn('Skip this part');
    function draw() { clear(cloud); URGES.forEach(function (u, i) { cloud.appendChild(tile(u, i, G.urges.indexOf(u) >= 0, function () { var ix = G.urges.indexOf(u); if (ix >= 0) G.urges.splice(ix, 1); else if (G.urges.length < 2) G.urges.push(u); else { say('That is two. Put one back to choose another.'); return; } buzz(); n.textContent = G.urges.length ? 'Continue' : 'Skip this part'; draw(); var t = cloud.children[i]; if (t) t.focus({ preventScroll: true }); })); }); }
    n.textContent = G.urges.length ? 'Continue' : 'Skip this part'; draw(); w.appendChild(cloud); w.appendChild(navRow(n)); return w;
  }

  /* ----------------------------------------------------------- one layer closer (Quick Scan) */
  var LAYERS = [['think', 'What my mind was saying', 'Spot the sentences that loop'], ['urge', 'What I wanted to do', 'Notice the pull to act'], ['body', 'Where I felt it in my body', 'Tap a figure, find where it sits']];
  function viewLayer() {
    var w = h('div', { class: 'gx-fade' }, head('Want to look one layer closer?', null, 'Tap one to add it, or skip. About a minute.'));
    var n = nextBtn(G.layer ? 'Continue' : 'Skip this'), c = h('div', { class: 'cloud', role: 'group', 'aria-label': 'Layers' });
    function draw() { clear(c); LAYERS.forEach(function (x, i) { c.appendChild(tile(x[1], i, G.layer === x[0], function () { G.layer = G.layer === x[0] ? '' : x[0]; if (G.layer === 'body') G.noBody = false; buzz(); n.textContent = G.layer ? 'Continue' : 'Skip this'; draw(); }, x[2])); }); }
    draw(); w.appendChild(c);
    w.appendChild(navRow(n)); return w;
  }

  /* ------------------------------------------------------------------ fuel */
  function fuelRank() { return rankIds(FUEL.map(function (f) { return f.id; }), G.pairs, G.choices).map(function (id) { return FUEL.filter(function (f) { return f.id === id; })[0]; }); }
  function fuelDone() { return G.pairs.length && G.choices.length >= G.pairs.length; }
  function fuelById(id) { return FUEL.filter(function (f) { return f.id === id; })[0]; }
  /* myFuel: what the person says keeps it going. Their own answer always wins over the head to head ranking. */
  function myFuel() {
    if (G.fuelUnsure) return [];
    if ((G.fit === 'no' || G.fit === 'partly') && G.fuelOwn.length) return G.fuelOwn.map(fuelById);
    return fuelDone() ? fuelRank().slice(0, 2) : [];
  }
  function viewFuel() {
    var w = h('div', { class: 'gx-fade' }, head('What keeps it going?', 'Two pulls at a time, thinking about that moment.')), host = h('div'), n = nextBtn('Continue');
    var fids = FUEL.map(function (f) { return f.id; }), cap = lvl().fuel;
    if (!G.pairs.length) { G.pairsCap = cap; G.pairs = pairsFor(fids, cap); G.choices = []; }
    else if (G.pairsCap !== cap) {
      if (cap > G.pairsCap && G.choices.length) { var key = function (p) { return p.slice().sort().join('|'); }, have = G.pairs.map(key); pairsFor(fids, cap).forEach(function (p) { if (have.indexOf(key(p)) < 0) G.pairs.push(p); }); }
      else { G.pairs = pairsFor(fids, cap); G.choices = []; }
      G.pairsCap = cap;
    }
    function name(id) { return FUEL.filter(function (f) { return f.id === id; })[0].t; }
    function choose(c) { G.choices.push(c); buzz(); draw(true); }
    function draw(focus) {
      clear(host); var i = G.choices.length, tot = G.pairs.length;
      host.appendChild(h('div', { class: 'bd-prog', role: 'progressbar', 'aria-label': 'Head to heads completed', 'aria-valuemin': 0, 'aria-valuemax': tot, 'aria-valuenow': i }, h('i', { style: 'width:' + (i / tot * 100) + '%' })));
      if (i >= tot) {
        var rk = fuelRank(); say('Here is what came out strongest. Check it against your own sense of it.');
        host.appendChild(h('p', { class: 'gx-lab', text: 'Possibly part of it' }));
        var ul = h('ul', { class: 'stones', 'aria-label': 'What may keep it going, strongest first' });
        rk.slice(0, 3).forEach(function (f, r) { ul.appendChild(h('li', { class: 'stone ' + (r === 0 ? 's3' : 's2') }, h('span', { text: f.t }), h('span', { class: 'sr-only', text: ', number ' + (r + 1) }))); });
        host.appendChild(ul);
        var fitBox = h('section', { class: 'gx-fit', 'aria-labelledby': 'fith' });
        function drawFit(focus) {
          clear(fitBox);
          fitBox.appendChild(h('h2', { class: 'gx-h2', id: 'fith', tabindex: '-1', text: 'Does this fit?' }));
          fitBox.appendChild(doit('Tap one. You know your life best.'));
          var c = h('div', { class: 'cloud', role: 'group', 'aria-labelledby': 'fith' });
          [['yes', 'Yes, that fits'], ['partly', 'Partly'], ['no', 'Not really']].forEach(function (o, k) { c.appendChild(tile(o[1], k, G.fit === o[0], function () { G.fit = o[0]; if (o[0] === 'yes') { G.fuelOwn = []; G.fuelUnsure = false; } buzz(); drawFit(true); })); });
          fitBox.appendChild(c);
          if (G.fit === 'yes') rk.slice(0, 2).forEach(function (f) { fitBox.appendChild(h('p', { class: 'gx-fuel', text: f.line })); });
          if (G.fit === 'partly' || G.fit === 'no') {
            fitBox.appendChild(h('h3', { class: 'gx-h3', id: 'truer', tabindex: '-1', text: 'What feels truer? Pick up to two, or none.' }));
            var c2 = h('div', { class: 'cloud', role: 'group', 'aria-labelledby': 'truer' });
            FUEL.forEach(function (f, k) { c2.appendChild(tile(f.t, k + 2, G.fuelOwn.indexOf(f.id) >= 0, function () { var ix = G.fuelOwn.indexOf(f.id); if (ix >= 0) G.fuelOwn.splice(ix, 1); else if (G.fuelOwn.length < 2) G.fuelOwn.push(f.id); else { say('That is two. Tap one to put it back.'); return; } G.fuelUnsure = false; buzz(); drawFit(false); var t = c2.parentNode && fitBox.querySelectorAll('[aria-labelledby="truer"] .tile')[k]; if (t) t.focus({ preventScroll: true }); })); });
            c2.appendChild(tile('I am not sure, and that is fine', 1, G.fuelUnsure, function () { G.fuelUnsure = !G.fuelUnsure; if (G.fuelUnsure) G.fuelOwn = []; buzz(); drawFit(false); }));
            fitBox.appendChild(c2);
            myFuel().forEach(function (f) { fitBox.appendChild(h('p', { class: 'gx-fuel', text: f.line })); });
          }
          if (focus) { var f2 = fitBox.querySelector('#truer') || fitBox.querySelector('#fith'); if (f2) f2.focus({ preventScroll: true }); }
        }
        drawFit(false); host.appendChild(fitBox);
        host.appendChild(h('div', { class: 'bd-btns' }, h('button', { class: 'btn small', type: 'button', onclick: function () { G.choices = []; G.fit = ''; G.fuelOwn = []; G.fuelUnsure = false; draw(true); } }, 'Do the head to heads again')));
        return;
      }
      var p = G.pairs[i]; host.appendChild(h('p', { class: 'small muted gx-of', text: 'Head to head ' + (i + 1) + ' of ' + tot })); host.appendChild(doit('Tap the one that feels stronger'));
      var a = h('button', { class: 'bd-duel a', type: 'button', onclick: function () { choose(0); } }, h('span', { text: name(p[0]) }), h('small', { text: 'feels stronger' }));
      var b = h('button', { class: 'bd-duel b', type: 'button', onclick: function () { choose(1); } }, h('span', { text: name(p[1]) }), h('small', { text: 'feels stronger' }));
      host.appendChild(h('div', { class: 'bd-arena' }, a, h('span', { class: 'vs', text: 'or' }), b));
      host.appendChild(h('div', { class: 'bd-btns' }, h('button', { class: 'btn small', type: 'button', onclick: function () { choose(2); } }, 'Both feel the same'), i ? h('button', { class: 'btn small', type: 'button', onclick: function () { G.choices.pop(); draw(true); } }, 'Undo the last one') : null));
      if (focus) a.focus();
    }
    draw(false); w.appendChild(host); w.appendChild(navRow(n)); return w;
  }

  /* ------------------------------------------------------- meeting it kindly */
  function viewKind() {
    var f = myFuel()[0], w = h('div', { class: 'gx-fade' }, head('Meeting it kindly'));
    var card = h('section', { class: 'gx-kindcard' },
      h('p', { class: 'gx-kindline', text: f ? KIND[f.id] : 'Whatever is keeping this going, it makes sense that it is hard. You do not need to have it worked out.' }),
      h('p', { text: 'You are not the only one. Many people know this pull well.' }),
      h('p', { class: 'small', text: 'It may not need fixing. Sometimes noticing it, with a little care, is enough for now.' }));
    w.appendChild(card);
    w.appendChild(h('h2', { class: 'gx-h2', id: 'needh', text: 'What might you need right now?' }));
    w.appendChild(doit('Tap any that feel true, or none'));
    var c = h('div', { class: 'cloud', role: 'group', 'aria-labelledby': 'needh' });
    function draw() { clear(c); NEEDS.forEach(function (nd, i) { c.appendChild(tile(nd[1], i, G.needs.indexOf(nd[0]) >= 0, function () { var ix = G.needs.indexOf(nd[0]); if (ix >= 0) G.needs.splice(ix, 1); else G.needs.push(nd[0]); buzz(); draw(); var t = c.children[i]; if (t) t.focus({ preventScroll: true }); })); }); }
    draw(); w.appendChild(c);
    w.appendChild(h('p', { class: 'gx-nudge gx-gap' }, 'Want to stay with this a moment? ', h('button', { class: 'gx-link', type: 'button', onclick: function () { openBreath(null, { note: 'Let the breath be easy. Nothing needs to change.' }); } }, 'Take a breath with it'), '.'));
    w.appendChild(navRow(nextBtn('Continue'))); return w;
  }

  /* ------------------------------------------------------------- response */
  function stepObj() { return RESP.filter(function (r) { return r.id === G.step; })[0]; }
  function stepText() { if (G.step === 'settle') return SETTLE; var r = stepObj(); return r ? (G.small ? r.s : r.t) : ''; }
  function settled() { return G.step === 'settle'; }
  function nextLine() { if (!G.step) return ''; if (settled()) return 'For now, I will let this settle. That is a choice too.'; return 'I will ' + lc(stepText()) + (G.when ? ', ' + G.when.toLowerCase() : '') + '.'; }
  function viewResp() {
    var w = h('div', { class: 'gx-fade' }, head('What feels like a kind next step?')), host = h('div'), out = h('div');
    var top = myFuel().map(function (f) { return f.id; }), t0 = topThemes()[0], tid = t0 ? t0.id : '', more = false;
    /* rank ideas by how well they fit what this person found: their theme, their needs, then what keeps it going */
    function score(r) { return (r.th.indexOf(tid) >= 0 ? 2 : 0) + (r.nd || []).filter(function (n) { return G.needs.indexOf(n) >= 0; }).length * 2 + top.filter(function (t) { return r.fit.indexOf(t) >= 0; }).length; }
    function sug(r) { return score(r) >= 3; }
    var mapBtn = nextBtn('See my map', true, null, 'Choose a next step, or to let it settle');
    function sentence() { return 'When ' + (G.trigger || 'the moment comes') + ', I will ' + lc(stepText()).replace(/^i /i, 'I ') + (G.when ? ' (' + G.when.toLowerCase() + ')' : '') + '.'; }
    stepper(host, [
      { title: 'Choose a next step', todo: 'Tap one. Ideas that fit what you found come first.', done: function () { return !!G.step; }, summary: function () { return stepText(); },
        body: function (next) {
          var wrap = h('div'), list = RESP.slice().sort(function (a, b) { return score(b) - score(a); });
          function d() {
            clear(wrap); var c = h('div', { class: 'cloud', role: 'group', 'aria-label': 'Small things to try' }), shown = more ? list : list.slice(0, 6);
            shown.forEach(function (r, i) { c.appendChild(tile(r.t, i, G.step === r.id, function () { G.step = r.id; G.small = false; G.conf = 0; G.keepAsIs = false; buzz(); next(); }, sug(r) ? 'suggested' : null)); });
            wrap.appendChild(c);
            if (!more && list.length > 6) wrap.appendChild(h('div', { class: 'bd-btns' }, h('button', { class: 'btn small', type: 'button', onclick: function () { more = true; d(); var t = wrap.querySelectorAll('.tile')[6]; if (t) t.focus(); } }, 'Show ' + (list.length - 6) + ' more ideas')));
            wrap.appendChild(h('p', { class: 'gx-lab gx-gap', text: 'Or, for now' }));
            wrap.appendChild(h('div', { class: 'cloud', role: 'group', 'aria-label': 'Or, for now' }, tile('Let it settle. No action yet.', 4, settled(), function () { G.step = 'settle'; G.small = false; G.conf = 0; G.keepAsIs = false; buzz(); next(); }, 'that is a choice too')));
          }
          d(); return wrap; } },
      { title: 'When will you do it?', todo: 'Tap one', skip: settled, done: function () { return !!G.when; }, summary: function () { return G.when; },
        body: function (next) { var c = h('div', { class: 'cloud', role: 'group', 'aria-label': 'When' }); WHEN.forEach(function (x, i) { c.appendChild(tile(x, i + 2, G.when === x, function () { G.when = x; buzz(); next(); })); }); return c; } },
      { title: 'What will tell you it is time?', todo: 'Optional. A few words, or skip.', skip: settled, done: function () { return G.cue; }, summary: function () { return G.trigger || 'Skipped'; },
        body: function (next) {
          var tin = h('input', { id: 'tg', type: 'text', maxlength: '80', autocomplete: 'off', placeholder: 'e.g. I notice my chest tighten' }); tin.value = G.trigger;
          tin.addEventListener('input', function () { G.trigger = tin.value; });
          tin.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); G.cue = true; next(); } });
          return h('div', { class: 'gx-cue' }, h('label', { for: 'tg', text: 'The cue, in your words' }), tin, h('div', { class: 'bd-btns' }, h('button', { class: 'btn primary small', type: 'button', onclick: function () { G.cue = true; next(); } }, 'Next'), h('button', { class: 'btn small', type: 'button', onclick: function () { G.trigger = ''; G.cue = true; next(); } }, 'Skip this'))); } },
      { title: 'How sure are you that you will do it?', todo: '1 is not at all, 10 is certain', skip: settled, done: function () { return G.conf >= 7 || (G.conf > 0 && (G.small || G.keepAsIs)); }, summary: function () { return G.conf + ' out of 10'; },
        body: function (next) {
          var box = h('div');
          function d() {
            clear(box); box.appendChild(h('p', { class: 'gx-sentence', text: sentence() }));
            var conf = h('div', { class: 'gx-conf', role: 'radiogroup', 'aria-label': 'How sure are you, 1 to 10' });
            for (var k = 1; k <= 10; k++) (function (k) { conf.appendChild(h('button', { type: 'button', class: 'btn small', role: 'radio', 'aria-checked': String(G.conf === k), style: G.conf === k ? 'background:var(--glow)' : null, onclick: function () { G.conf = k; buzz(); if (k >= 7 || G.small) { say(k >= 7 ? 'That sounds doable. Good.' : 'Small and real. That is a good place to start.'); next(); } else { say('Below seven, you might make it smaller. Or keep it, if it feels right.'); d(); } } }, String(k))); })(k);
            box.appendChild(conf);
            if (G.conf && G.conf < 7 && !G.small) box.appendChild(h('div', { class: 'bd-btns' },
              h('button', { class: 'btn sunny', type: 'button', onclick: function () { G.small = true; G.conf = 0; say('Smaller version: ' + stepObj().s + '. How sure are you now?'); d(); } }, 'Make it smaller: ' + stepObj().s),
              h('button', { class: 'btn', type: 'button', onclick: function () { G.keepAsIs = true; say('That is your call. Notice how it goes, without judging.'); next(); } }, 'Keep it as it is')));
          }
          d(); return box; } }
    ], function (all) {
      mapBtn.disabled = !(G.step && (G.when || settled()));
      clear(out); if (all) out.appendChild(h('div', { class: 'gx-outcome' }, h('p', { class: 'gx-lab', text: 'Your next step' }), h('p', { class: 'gx-sentence', text: settled() ? nextLine() : sentence() })));
    });
    w.appendChild(host); w.appendChild(out); w.appendChild(navRow(mapBtn)); return w;
  }

  /* ------------------------------------------------------------------- map */
  function zoneNames() { return ZONES.filter(function (z) { return G.body.indexOf(z[0]) >= 0; }).map(function (z) { return z[1]; }); }
  function summaryText() {
    var L = [], T = topThemes(), fr = myFuel();
    L.push('HOW LONG I HAD: ' + lvl().name); L.push('WHY I CAME: ' + (G.why || '-') + '. Right now things feel: ' + (G.pos || '-'));
    L.push('WHAT PULLS AT ME MOST: ' + (T[0] ? T[0].n + ' ("' + T[0].p + '")' : '-') + (T[1] ? '. Next: ' + T[1].n : ''));
    L.push('WHAT MATTERS TO ME: ' + (topValues().join(', ') || '-'));
    L.push('THE MOMENT: ' + (G.moment.kind || '-') + (G.moment.text ? ' (' + G.moment.text + ')' : ''));
    if (showsBody()) L.push('WHERE I NOTICED IT: ' + (zoneNames().join(', ') || 'nowhere in particular'));
    L.push('FEELINGS: ' + (G.feel.words.join(', ') || '-'));
    if (seq().indexOf('think') >= 0) L.push('THOUGHTS: ' + (G.think.sents.concat(G.think.text ? [G.think.text] : []).join('; ') || '-'));
    if (seq().indexOf('urge') >= 0) L.push('URGES: ' + (G.urges.join(', ') || '-'));
    L.push('WHAT MAY KEEP IT GOING: ' + (G.fuelUnsure ? 'not sure, and that is fine' : (fr.length ? fr.map(function (f) { return f.t; }).join('; ') : 'not explored')) + (G.fit ? ' (does it fit? ' + { yes: 'yes', partly: 'partly', no: 'not really' }[G.fit] + ')' : ''));
    if (G.needs.length) L.push('WHAT I MIGHT NEED: ' + G.needs.map(function (n) { return NEEDS.filter(function (x) { return x[0] === n; })[0][1]; }).join(', '));
    L.push('MY NEXT STEP: ' + (stepText() || '-') + (G.when ? ' (' + G.when + ')' : '') + (G.trigger ? '. Trigger: ' + G.trigger : '') + (G.conf ? '. Confidence: ' + G.conf + ' out of 10' : ''));
    careerBits().forEach(function (x) { L.push('WORK PATH, ' + x[0].toUpperCase() + ': ' + x[1]); });
    if (G.pic.length) L.push('SHAPE PICTURES: made an opening picture' + (G.picEnd.length ? ' and a closing picture' : ''));
    var da = G.deep.a.filter(Boolean); if (da.length) L.push('WHAT I NOTICED, QUIETLY: ' + da.join(' / '));
    L.push(''); L.push('This is a reflection, not an assessment. It is mine to keep or to take to a conversation with a practitioner.');
    return L.join('\n');
  }
  function sec(title, bg, body) { return h('section', { class: 'mp', style: bg ? 'background:' + bg : null }, h('h2', { text: title }), body); }
  function card(title, cls, body) { return h('section', { class: 'gx-card ' + (cls || '') }, h('h3', { text: title }), body); }
  function dl() { var a = h('a', { href: URL.createObjectURL(new Blob([summaryText()], { type: 'text/plain' })), download: 'my-starting-point.txt' }); document.body.appendChild(a); a.click(); a.remove(); }
  function openCompare() {
    var d = $('dlg'); clear(d); killTimers(); d.className = 'gx-pause wide';
    d.appendChild(h('h2', { id: 'dlgTitle', tabindex: '-1', text: 'Your shape pictures' }));
    d.appendChild(h('div', { class: 'gx-cmp' }, h('figure', null, shapeSvg(G.pic, 'gx-mini', picLabel(G.pic, 'Opening')), h('figcaption', { text: 'At the start' })), h('figure', null, shapeSvg(G.picEnd, 'gx-mini', picLabel(G.picEnd, 'Closing')), h('figcaption', { text: 'Now' }))));
    d.appendChild(h('p', { class: 'gx-fuel', text: 'Notice what is different. There is nothing to work out.' }));
    d.appendChild(h('p', { class: 'small', text: 'If you enjoyed this, ASKAM takes it further, with pen and paper.' }));
    d.appendChild(h('div', { class: 'navrow' }, h('span'), h('button', { class: 'btn primary', type: 'button', onclick: function () { d.close(); } }, 'Close')));
    d.onclose = null; if (!d.open) d.showModal(); $('dlgTitle').focus();
  }
  function viewMap() {
    var w = h('div', { class: 'gx-fade' }, head('Where you are, in one picture.')), T = topThemes();
    var TABS = [['found', 'What you found'], ['next', 'Where next']], tabs = h('div', { class: 'gx-tabs', role: 'tablist', 'aria-label': 'Your map' }), panel = h('div', { class: 'gx-tabpanel', role: 'tabpanel', id: 'mapPanel', tabindex: '0' });
    function setTab(t, focus) { G.mapTab = t; drawTabs(); drawPanel(); if (focus) { var b = tabs.querySelector('[aria-selected="true"]'); if (b) b.focus(); } }
    function drawTabs() {
      clear(tabs); TABS.forEach(function (t, i) {
        var on = G.mapTab === t[0];
        tabs.appendChild(h('button', { class: 'gx-tab', type: 'button', role: 'tab', id: 'tab-' + t[0], 'aria-selected': String(on), 'aria-controls': 'mapPanel', tabindex: on ? '0' : '-1', onclick: function () { setTab(t[0]); },
          onkeydown: function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); setTab(TABS[(i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length][0], true); } } }, t[1]));
      });
      panel.setAttribute('aria-labelledby', 'tab-' + G.mapTab);
    }
    function found() {
      var g = h('div', { class: 'gx-found', role: 'region', 'aria-label': 'What you found', tabindex: '0' }), rk = myFuel(), nds = G.needs.map(function (n) { return NEEDS.filter(function (x) { return x[0] === n; })[0][1]; });
      g.appendChild(card('Why you are here', 'c-mint', h('div', null, h('p', { text: G.why }), h('p', { class: 'small', text: 'Right now: ' + G.pos }))));
      g.appendChild(card('What pulls at you', 'c-day', T.length ? h('div', null, h('p', { class: 'gx-q', text: '"' + T[0].p + '"' }), h('p', { class: 'small', text: T[0].n + (T[1] ? '. Close behind: ' + T[1].n : '') })) : h('p', { text: 'Not chosen.' })));
      g.appendChild(card('What matters to you', 'c-sun', h('ul', { class: 'gx-pills' }, topValues().map(function (v) { return h('li', { text: v }); }))));
      g.appendChild(card('The moment', '', h('p', { text: G.moment.kind + (G.moment.text ? ': ' + G.moment.text : '') })));
      var showed = [['Feelings', G.feel.words, 'feel'], ['Thoughts', G.think.sents.concat(G.think.text ? [G.think.text] : []), 'think'], ['Urges', G.urges, 'urge']].filter(function (x) { return seq().indexOf(x[2]) >= 0 && x[1].length; });
      if (showsBody() && G.body.length) showed.unshift(['In your body', zoneNames(), 'body']);
      g.appendChild(card('What showed up', '', showed.length ? h('dl', { class: 'gx-dl' }, showed.reduce(function (acc, x) { return acc.concat([h('dt', { text: x[0] }), h('dd', { text: x[1].join(', ') })]); }, [])) : h('p', { text: 'Nothing chosen.' })));
      g.appendChild(card('What may keep it going', 'c-mint', h('div', null, rk.length ? h('ul', { class: 'gx-pills' }, rk.map(function (x) { return h('li', { text: x.t }); })) : h('p', { text: G.fuelUnsure ? 'Not sure, and that is fine.' : 'Not explored.' }), nds.length ? h('p', { class: 'small', text: 'You might need: ' + nds.join(', ') + '.' }) : null)));
      g.appendChild(card('Your next step', 'c-blush wide', h('div', null, h('p', { class: 'gx-q', text: nextLine() || 'Not chosen yet.' }), G.conf && !settled() ? h('p', { class: 'small', text: 'How sure you are: ' + G.conf + ' out of 10.' }) : null)));
      if (careerBits().length) g.appendChild(card('Work and direction', 'c-mint', h('dl', { class: 'gx-dl' }, careerBits().reduce(function (a, x) { return a.concat([h('dt', { text: x[0] }), h('dd', { text: x[1] })]); }, []))));
      if (G.pic.length) g.appendChild(card('Your shape picture', 'c-sun', h('div', null, shapeSvg(G.pic, 'gx-mini', picLabel(G.pic, 'Opening')),
        h('div', { class: 'bd-btns' }, h('button', { class: 'btn small', type: 'button', onclick: function () { openShapes('picEnd', function () { render(); }); } }, G.picEnd.length ? 'Change my closing picture' : 'Make a closing picture'),
          G.picEnd.length ? h('button', { class: 'btn small', type: 'button', onclick: openCompare }, 'See them side by side') : null))));
      return h('div', null, h('p', { class: 'gx-swipe', text: 'Swipe sideways to see each card' }), g, h('div', { class: 'gx-tabnext' }, h('button', { class: 'btn primary', type: 'button', onclick: function () { setTab('next', true); window.scrollTo(0, 0); } }, 'See where you could go next')));
    }
    function next() {
      /* on phones the options open one at a time, so the list stays short */
      var compact = window.matchMedia && matchMedia('(max-width: 560px)').matches, nfirst = true;
      function ncard(title, cls, body) { if (!compact) return card(title, cls, body); var d = h('details', { class: 'gx-card gx-acc ' + (cls || ''), open: nfirst ? true : null }, h('summary', { text: title }), body); nfirst = false; return d; }
      var g = h('div', { class: 'gx-nextgrid' }), nx = { quick: 'standard', standard: 'deep' }[lvl().id];
      if (nx) {
        var NL = lvl(nx), NAMES = { body: 'where you feel it in your body', think: 'what your mind was saying', urge: 'what you wanted to do' };
        var todo = seqFor(NL).filter(function (id) { return !G.seen[id]; }), adds = todo.map(function (id) { return NAMES[id]; }).filter(Boolean);
        if (NL.values > lvl().values) adds.push('a few more values'); if (NL.fuel > lvl().fuel) adds.push('more head to heads'); if (NL.deep) adds.push('a gentle deeper question');
        var extra = Math.max(2, Math.round(todo.reduce(function (a, id) { return a + mins(id, NL); }, 0) + (NL.fuel > lvl().fuel ? 1 : 0) + (NL.deep ? 2 : 0)));
        g.appendChild(ncard('Keep exploring', 'c-glow', h('div', null, h('p', { text: NL.name + ' adds ' + adds.join(', ') + '. Everything you chose stays.' }),
          h('div', { class: 'bd-btns' }, h('button', { class: 'btn primary', type: 'button', onclick: function () {
            G.lv = nx; var s2 = seq(), at = -1; for (var k = 0; k < s2.length; k++) if (!G.seen[s2[k]]) { at = k; break; } if (at < 0) at = s2.indexOf('fuel');
            say('Welcome back in. We will pick up where there is more to explore.'); go(at); } }, 'Keep going (about ' + extra + ' min)')))));
      }
      g.appendChild(ncard('Talk it through with a person', 'c-sun', h('div', null, h('p', { text: 'If this keeps coming back, or feels bigger than you want to hold alone, a one to one conversation can help.' }),
        h('div', { class: 'bd-btns' }, outLink(LINKS.book, 'Book a 1-2-1 with Kelle Studio', 'primary')))));
      g.appendChild(ncard('ASKAM, the next walk inward', 'c-day', h('div', null, h('p', { text: 'A kit of guided processes across the same twelve themes you saw here, to do in your own time.' }),
        h('div', { class: 'bd-btns' }, outLink(LINKS.askam, 'Visit askam.co')))));
      if ((workScore() >= BR_NEED && G.br.where !== 'life') || G.career) {
        var cb = careerBits();
        g.appendChild(ncard('Work and direction', 'c-mint', h('div', null,
          cb.length ? h('dl', { class: 'gx-dl' }, cb.reduce(function (a, x) { return a.concat([h('dt', { text: x[0] }), h('dd', { text: x[1] })]); }, [])) : h('p', { text: G.career ? 'You have started the work path. Pick up where you left off.' : 'Some of what you chose may touch on work. There is a path that explores it in depth.' }),
          h('div', { class: 'bd-btns' }, h('button', { class: 'btn', type: 'button', onclick: openCareer }, G.career ? (G.career.completed ? 'Open my work map' : 'Continue the work path') : 'Explore work and direction')))));
      }
      g.appendChild(ncard('A deeper question', 'c-quiet', h('div', null, h('p', { text: 'Optional and a little more reflective. Best when you feel steady.' }),
        h('div', { class: 'bd-btns' }, h('button', { class: 'btn', type: 'button', onclick: function () { G.at = 'deep'; render(); window.scrollTo(0, 0); try { $('main').focus({ preventScroll: true }); } catch (e) {} } }, 'Open it')))));
      var keepNote = h('p', { class: 'small', role: 'status', text: G.keep ? 'Kept in this browser only. Turn it off to remove it.' : 'Off. Nothing is kept after you close this page.' });
      g.appendChild(ncard('Keep your map', '', h('div', null, h('p', { text: 'Download a plain text summary, or keep this map on this device to look back at another time.' }),
        h('div', { class: 'bd-btns' }, h('button', { class: 'btn primary', type: 'button', onclick: dl }, 'Download my summary'),
          h('button', { class: 'btn', type: 'button', 'aria-pressed': String(!!G.keep), onclick: function () { G.keep = !G.keep; if (G.keep) persist(); else { forget(); try { localStorage.removeItem(CAREER_KEY); } catch (e) {} } drawPanel(); var kb = panel.querySelector('[aria-pressed]'); if (kb) kb.focus(); } }, G.keep ? 'Keeping it on this device' : 'Keep it on this device')),
        keepNote,
        h('div', { class: 'bd-btns' }, h('button', { class: 'btn small', type: 'button', onclick: function () { G = blank(); if (careerLayer) { careerLayer.remove(); careerLayer = null; } go(0); } }, 'Start a fresh look')))));
      return g;
    }
    function drawPanel() { clear(panel); panel.appendChild(G.mapTab === 'next' ? next() : found()); }
    drawTabs(); drawPanel(); w.appendChild(tabs); w.appendChild(panel); w.appendChild(navRow(null)); return w;
  }

  /* ------------------------------------------------------------ deeper door */
  function viewDeep() {
    var w = h('div', { class: 'gx-fade' }, head('The deeper question', 'Only if you want to. You can close this at any time.')), host = h('div'), ui = { k: 0 };
    function back() { G.at = ''; G.i = seq().length - 1; render(); window.scrollTo(0, 0); }
    function draw(focus) {
      clear(host);
      if (!G.deep.ready) {
        host.appendChild(h('h2', { class: 'gx-h2', id: 'jh', tabindex: '-1', text: 'How settled do you feel right now?' }));
        var c = h('div', { class: 'cloud', role: 'group', 'aria-label': 'How settled' });
        c.appendChild(tile('Settled enough', 0, false, function () { G.deep.ready = 'ok'; draw(true); }, 'happy to continue'));
        c.appendChild(tile('A bit raw', 2, false, function () { G.deep.ready = 'raw'; draw(true); }, 'not quite ready'));
        host.appendChild(c);
      } else if (G.deep.ready === 'raw') {
        host.appendChild(h('h2', { class: 'gx-h2', id: 'jh', tabindex: '-1', text: 'That is good to know.' }));
        host.appendChild(h('p', { class: 'lede', text: 'This question is better with a steady footing. Take a breath, do something kind for yourself, and come back another time. If things feel heavy for long, a conversation with a person can help.' }));
        host.appendChild(h('div', { class: 'bd-btns' }, breathLink(), h('button', { class: 'btn', type: 'button', onclick: function () { G.deep.ready = ''; draw(true); } }, 'Ask me again'), h('button', { class: 'btn primary', type: 'button', onclick: back }, 'Back to my map')));
      } else if (ui.k < 3) {
        var k = ui.k;
        host.appendChild(h('p', { class: 'small muted', text: 'Prompt ' + (k + 1) + ' of 3' }));
        host.appendChild(h('p', { class: 'gx-fuel', id: 'jh', tabindex: '-1', text: DEEP[k] }));
        host.appendChild(textField('If you like, write what you notice (optional)', { get v() { return G.deep.a[k]; }, set v(x) { G.deep.a[k] = x; } }, 'v', 200, 3, 'Whatever comes, or nothing'));
        host.appendChild(h('div', { class: 'bd-btns' }, h('button', { class: 'btn primary', type: 'button', onclick: function () { ui.k++; draw(true); } }, k < 2 ? 'Next' : 'Finish'), h('button', { class: 'btn', type: 'button', onclick: back }, 'Stop here')));
      } else {
        host.appendChild(h('p', { class: 'lede', id: 'jh', tabindex: '-1', text: 'Whatever you found is fine. Even finding nothing is something to notice.' }));
        host.appendChild(h('div', { class: 'bd-btns' }, h('button', { class: 'btn primary', type: 'button', onclick: back }, 'Back to my map')));
      }
      if (focus) { var f = $('jh'); if (f) f.focus({ preventScroll: true }); }
    }
    draw(false); w.appendChild(host); return w;
  }

  var VIEWS = { kind: viewKind, layer: viewLayer, time: viewTime, branch: viewBranch, career: viewCareer, arrive: viewArrive, why: viewWhy, pull: viewPull, values: viewValues, moment: viewMoment, door: viewDoor, body: viewBody, feel: viewFeel, think: viewThink, urge: viewUrge, fuel: viewFuel, resp: viewResp, map: viewMap, deep: viewDeep };
  function render() {
    killTimers();
    G.br.seen = G.br.seen || cur() === 'branch';
    if (cur() === 'branch' && !needClarify() && !offer()) { G.i = Math.max(0, Math.min(seq().length - 1, G.i + (G.dir || 1))); }
    var id = cur(); G.seen[id] = 1; persist(); $('note').hidden = id !== 'arrive'; $('aboutRow').hidden = id === 'arrive'; var app = clear($('app')); app.appendChild(VIEWS[id]());
    var act = ACT[id], st = clear($('steps'));
    ACTS.forEach(function (s, i) { st.appendChild(h('li', { class: i < act ? 'done' : (i === act ? 'now' : ''), 'aria-current': i === act ? 'step' : null }, h('span', { class: 'sr-only', text: s + ', part ' + (i + 1) + ' of ' + ACTS.length + (i === act ? ', you are here' : '') }))); });
    var tl = $('tleft'); if (tl) { clear(tl); tl.appendChild(h('span', { class: 'act', text: ACTS[act] })); if (id !== 'map' && id !== 'deep' && G.lv) tl.appendChild(h('span', { class: 'mins', text: 'About ' + minsLeft() + ' min left' })); }
    say(KELLE[id]); document.title = 'Kelle: ' + (id === 'arrive' ? 'welcome' : id);
  }
  render();
})();

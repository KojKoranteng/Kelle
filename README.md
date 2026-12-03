# Kelle: growth gateway with the work path (v4, full build)

Start here: **SETUP.md** explains how to put this on GitHub Pages and embed it in Wix.

## What is in this folder
- `index.html`, `css/`, `js/`, `fonts/`: the growth journey (the front door).
- `career/`: the work and direction path (career explorer v3). It opens full screen inside the journey,
  starts at the time level chosen there, with the values chosen there already picked (matched to the career values),
  and its results (top matches, values at work, first steps) join the growth map and the downloaded summary.
  It can also be opened on its own at `career/index.html`.

## v4 changes
- Real links: "Book a 1-2-1 with Kelle Studio" goes to https://www.askam.co/book-online and "Visit askam.co" to https://www.askam.co. Both open in a new tab. Change them in `LINKS` at the top of `js/growth.js`.
- The work offer and the map open the work path inside the journey, with "Back to my journey" to return. Nothing is lost either way.
- "Keep it on this device" and "Forget it" cover both the growth map and the work path.
- When shown inside another site (for example Wix), an "Open full screen" link appears in the header.
- Phones: notch and home-bar spacing; the twelve themes six at a time; "Where next" opens one option at a time;
  returning visitors see "Welcome back" in place of the house rules; compact welcome and time screens.
  In the work path the header wraps to two rows, and its separate Save is hidden (keeping is handled by the growth map).

---

# Kelle growth gateway, v3

Open index.html in a browser. No server, no libraries, nothing is sent anywhere.

## What is new in v3
- How much time do you have: Quick Scan (about 10 min), Standard (about 15), Deep Dive (about 20). Same names as the career tool.
  Quick Scan: 3 themes, 3 values with no head to heads, feelings only, 4 head to heads on what keeps it going.
  Standard: 5 themes, 5 values, the four ways in, 6 head to heads. Deep Dive: 6 values, 9 head to heads.
  Edit LEVELS (and MIN, the minutes per screen) at the top of js/growth.js.
- The header shows which part you are in and roughly how many minutes are left.
- Clear "what to do" cues: every screen has a short bold instruction with a hand icon. Greyed-out buttons say why.
  The feelings and thoughts journeys show numbered steps. Continue only appears once it can be used.
- Focus breathing: a full-screen, dark, quiet space with only the circle, the breath count and a Stop button.
  "Lighter screen" switches to a light version and is remembered in this browser. Escape also closes it.
  Breath: 4 seconds in, 6 out, 2 to rest, three times.
- Spacing: an automated check confirms no elements touch or overlap on any screen, at desktop, tablet and phone widths.

## Still placeholders
Booking (Kelle Studio 1-2-1), ASKAM link, and the career path behind the work offer.

## Tuning
The work offer rules are BR_STRONG, BR_AMBIG, BR_REASONS and BR_NEED near the top of js/growth.js.
Needs practitioner review: all wording, especially FEELINGS, THOUGHTS and DEEP.

## v3.1: keep the hooks in the short run
- Quick Scan now includes a short round of values head to heads (3 values, 3 head to heads).
- After feelings, Quick Scan offers "one layer closer": what my mind was saying, what I wanted to do, or where I felt it in my body. Pick one or skip.
- The map offers "Want to go further?" on Quick Scan and Standard. It lists what the longer run adds and how long it takes,
  then picks up at the first unexplored step. Everything already chosen stays, and extra head to heads continue on from earlier answers.

## v3.2: turning inward, shapes, and a breath that matches the count
- Welcome: "Let us turn the torch around." A small torch turns to light the page (still if reduced motion is on).
  Three house rules: No wrong answers. Curious, not judging. You choose how deep.
- Two ways to begin: a breath or a shape picture (or skip). The header button is now "Pause", offering both, at any time.
- Shape picture: a full-screen canvas. Tap a shape to add it, drag it, Turn, Bigger, Smaller, Colour, Remove.
  Keyboard: Tab to a shape, arrow keys move (Shift for bigger steps), R turns, + and - resize, C colour, Delete removes.
  Nothing is labelled, scored or interpreted. The picture stays on this device.
- Nudges before the themes and the feelings: "Want to step out of words for a moment first?"
- Map: your opening picture, an optional closing picture, and an optional side by side ("Notice what is different."),
  with a line bridging to ASKAM. The comparison can be hidden.
- Breath: the circle grows at an even rate for 4 counts, shrinks evenly for 6, then holds still for 2.
  A track around it fills one segment per count, and the number counts up with it, so the number and the lit segments always match.

## v3.3: less on screen at once
- One question at a time where a screen asks several (Let us start with you; your small step). Answered questions fold into one line with a Change button.
- An action bar holds Back and the main button. On larger screens it stays in view at the bottom. On phones it sits at the end of the content, and the main button scrolls into view when it becomes ready.
- Picking (themes, values): the count and "Done choosing" live in the action bar, not in the content.
- Shorter Kelle lines (the why), one bold instruction (the what), and duplicate ledes removed.
- Feelings and thoughts: no extra headings; numbered steps, then one instruction. Chosen words show as a quiet row only once there are some.
- The disclaimer shows once on the welcome, then as "About Kelle and your privacy" at the foot of each screen.
- Welcome unfolds in three beats. Themes sit in a tidy grid. "What keeps it going" shows its top three.
- Map: two tabs, "What you found" (compact cards; swipe sideways on phones) and "Where next" (options as cards).
  The shape picture comparison opens in its own window.
- Checked: on desktop about 25 of 35 screens need no scrolling at all, the rest only a little; tablets about 22 of 35.

## v3.4: audit improvements (compassionate, embodied self-discovery)
1. Recognise as a hypothesis: after "What keeps it going", a "Does this fit?" check (Yes / Partly / Not really).
   People can choose what feels truer, or "I am not sure, and that is fine". The map, summary and ideas follow their answer (myFuel).
2. Meeting it kindly: a new screen after the patterns. Why the pull may make sense, that many people know it, that it may not need fixing,
   then "What might you need right now?" (optional) and an optional breath. Edit KIND and NEEDS at the top of js/growth.js.
3. Act or integrate: "What feels like a kind next step?" Ideas are ranked by theme, needs and pattern (score()).
   "Let it settle. No action yet." is a real choice. Below 7, "Keep it as it is" sits beside "Make it smaller". Two new ideas: rest without earning it; ask for support.
4. Somatic integration: the breath offers "Follow the count" or "My own pace" (no numbers, "I am done" when ready).
   Breath and shape picture end with an optional "notice what is here now" beat (nothing stored or scored).
   The breath is offered in context: after the body step ("breathe with it"), after "Stormy", and on Meeting it kindly.
5. Return when useful: opt-in "Keep it on this device" on the map (local only). On return, a quiet "Welcome back" offers the last map, or "Forget it".
Also fixed: the next-step summary never appeared after the last answer (stepper double update); "I" was lower-cased when quoted.

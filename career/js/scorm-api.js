/* ==========================================================================
   SCORM 2004 3rd Edition API wrapper (vanilla JS, no libraries)
   --------------------------------------------------------------------------
   SCORM INIT  : KCScorm.init()       - finds API_1484_11 and calls Initialize("")
   SCORM SAVE  : KCScorm.save(...)    - writes cmi.suspend_data (JSON), location,
                                        progress, then Commit("")
   COMPLETION  : KCScorm.complete()   - completion_status = completed
   If no LMS is found (e.g. opening index.html straight from disk) the wrapper
   falls back to localStorage so the prototype still works in a browser.
   ========================================================================== */
(function (global) {
  'use strict';

  var api = null;          // the LMS API object (API_1484_11)
  var initialised = false;
  var standalone = false;  // true when no LMS was found
  var memStore = {};       // in-memory fallback if localStorage is blocked
  var LS_KEY = 'kc_career_scorm_standalone_v1';
  var MAX_SUSPEND = 60000; // SCORM 2004 3rd Ed. SPM for suspend_data is 64000 chars

  /* ---- API discovery: walk up parent frames, then opener ---- */
  function findAPI(win) {
    var hops = 0;
    while (win && !win.API_1484_11 && win.parent && win.parent !== win && hops < 500) {
      hops++;
      win = win.parent;
    }
    return (win && win.API_1484_11) || null;
  }
  function discover() {
    var a = null;
    try { a = findAPI(window); } catch (e) { a = null; }
    if (!a && window.opener) { try { a = findAPI(window.opener); } catch (e2) { a = null; } }
    return a;
  }

  /* ---- standalone fallback storage ---- */
  function noStore() { return !!(global.KC_EMBED && !global.KC_EMBED.keep); }
  function lsGet() {
    if (noStore()) return memStore;
    try { var raw = global.localStorage.getItem(LS_KEY); return raw ? JSON.parse(raw) : {}; }
    catch (e) { return memStore; }
  }
  function lsSet(obj) {
    memStore = obj;
    if (noStore()) return;
    try { global.localStorage.setItem(LS_KEY, JSON.stringify(obj)); } catch (e) { /* storage blocked - memory only */ }
  }

  function lastError(where) {
    if (!api) return;
    var code = api.GetLastError();
    if (code && String(code) !== '0') {
      if (global.console) console.warn('[SCORM] ' + where + ' error ' + code + ': ' + api.GetErrorString(code));
    }
  }

  var KCScorm = {
    isStandalone: function () { return standalone; },

    /* SCORM INIT ---------------------------------------------------------- */
    init: function () {
      if (initialised) return true;
      api = discover();
      if (!api) {
        standalone = true;
        initialised = true;
        return true;
      }
      var ok = String(api.Initialize('')) === 'true';
      lastError('Initialize');
      initialised = ok;
      if (ok) {
        var status = this.get('cmi.completion_status');
        if (status === 'not attempted' || status === 'unknown' || status === '') {
          this.set('cmi.completion_status', 'incomplete');
        }
        // "suspend" keeps the learner's data available on re-launch, even after completion.
        this.set('cmi.exit', 'suspend');
        this.commit();
      }
      return ok;
    },

    get: function (key) {
      if (standalone) { return lsGet()[key] || ''; }
      if (!initialised) return '';
      var v = api.GetValue(key);
      lastError('GetValue ' + key);
      return v;
    },

    set: function (key, value) {
      if (standalone) { var o = lsGet(); o[key] = String(value); lsSet(o); return true; }
      if (!initialised) return false;
      var ok = String(api.SetValue(key, String(value))) === 'true';
      lastError('SetValue ' + key);
      return ok;
    },

    commit: function () {
      if (standalone) return true;
      if (!initialised) return false;
      var ok = String(api.Commit('')) === 'true';
      lastError('Commit');
      return ok;
    },

    /* SCORM SAVE ---------------------------------------------------------- */
    /* state    : plain object -> JSON -> cmi.suspend_data
       location : current step id -> cmi.location
       progress : 0..1            -> cmi.progress_measure                    */
    save: function (state, location, progress) {
      var json = JSON.stringify(state);
      if (json.length > MAX_SUSPEND && global.console) {
        console.warn('[SCORM] suspend_data is ' + json.length + ' chars - close to the 64000 limit.');
      }
      this.set('cmi.suspend_data', json);
      if (location) this.set('cmi.location', location);
      if (typeof progress === 'number') this.set('cmi.progress_measure', Math.max(0, Math.min(1, progress)).toFixed(2));
      return this.commit();
    },

    load: function () {
      var raw = this.get('cmi.suspend_data');
      if (!raw) return null;
      try { return JSON.parse(raw); } catch (e) { return null; }
    },

    location: function () { return this.get('cmi.location'); },

    /* Mark SCORM completion (called when the learner reaches the final summary) */
    complete: function () {
      this.set('cmi.completion_status', 'completed');
      this.set('cmi.progress_measure', '1');
      this.set('cmi.success_status', 'unknown'); // reflective tool: no pass/fail
      return this.commit();
    },

    terminate: function () {
      if (!initialised || standalone) return;
      this.commit();
      api.Terminate('');
      lastError('Terminate');
      initialised = false;
    }
  };

  global.KCScorm = KCScorm;
  window.addEventListener('beforeunload', function () { KCScorm.terminate(); });
  window.addEventListener('pagehide', function () { KCScorm.terminate(); });
})(window);

/* ==========================================================================
   Minimal client-side PDF writer (no libraries). Text, rectangles, wrapping,
   page breaks. Uses the built-in Helvetica fonts (WinAnsi encoding).
   ========================================================================== */
window.KC = window.KC || {};

KC.PDF = (function () {
  'use strict';

  /* Helvetica advance widths for ASCII 32..126 (per 1000 units) */
  var HW = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  var WIN = { 0x2013: 150, 0x2014: 151, 0x2018: 145, 0x2019: 146, 0x201C: 147, 0x201D: 148, 0x2022: 149, 0x2026: 133, 0x20AC: 128 };

  function code(ch) {
    var c = ch.charCodeAt(0);
    if (c >= 32 && c <= 126) return c;
    if (WIN[c]) return WIN[c];
    if (c >= 160 && c <= 255) return c;
    return 63; // '?'
  }
  function enc(str) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var c = code(str.charAt(i));
      if (c === 40 || c === 41 || c === 92) out += '\\' + String.fromCharCode(c);
      else if (c > 126) out += '\\' + ('00' + c.toString(8)).slice(-3);
      else out += String.fromCharCode(c);
    }
    return out;
  }
  function width(str, size, bold) {
    var w = 0;
    for (var i = 0; i < str.length; i++) {
      var c = code(str.charAt(i));
      w += (c >= 32 && c <= 126) ? HW[c - 32] : 556;
    }
    return w * size / 1000 * (bold ? 1.07 : 1);
  }
  function rgb(hex) {
    var n = parseInt(hex.replace('#', ''), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(function (x) { return x.toFixed(3); }).join(' ');
  }

  function Doc(opts) {
    opts = opts || {};
    this.W = 595.28; this.H = 841.89; this.M = 48;
    this.pages = []; this.ops = ''; this.y = 0;
    this.footer = opts.footer || '';
    this.newPage();
  }
  Doc.prototype.newPage = function () {
    if (this.ops) this.pages.push(this.ops);
    this.ops = ''; this.y = this.M + 6;
  };
  Doc.prototype.need = function (h) { if (this.y + h > this.H - this.M - 20) this.newPage(); };
  Doc.prototype.rect = function (x, y, w, h, color) {
    this.ops += rgb(color) + ' rg ' + x.toFixed(2) + ' ' + (this.H - y - h).toFixed(2) + ' ' + w.toFixed(2) + ' ' + h.toFixed(2) + ' re f\n';
  };
  Doc.prototype.textAt = function (str, x, y, size, bold, color) {
    this.ops += 'BT /F' + (bold ? 2 : 1) + ' ' + size + ' Tf ' + rgb(color || '#1A2943') + ' rg ' + x.toFixed(2) + ' ' + (this.H - y).toFixed(2) + ' Td (' + enc(str) + ') Tj ET\n';
  };
  Doc.prototype.wrap = function (str, maxW, size, bold) {
    var lines = [];
    String(str).split(/\n/).forEach(function (para) {
      var words = para.split(/\s+/), line = '';
      words.forEach(function (w) {
        var t = line ? line + ' ' + w : w;
        if (width(t, size, bold) <= maxW) line = t;
        else { if (line) lines.push(line); line = w; }
      });
      lines.push(line);
    });
    return lines;
  };
  Doc.prototype.para = function (str, o) {
    o = o || {};
    var size = o.size || 10.5, lead = size * 1.45, x = this.M + (o.indent || 0), maxW = this.W - this.M - x;
    var lines = this.wrap(str, maxW, size, o.bold), self = this;
    lines.forEach(function (l) {
      self.need(lead);
      self.y += lead;
      self.textAt(l, x, self.y - 3, size, o.bold, o.color);
    });
    this.y += (o.after === undefined ? 4 : o.after);
  };
  Doc.prototype.heading = function (str) {
    this.need(48);
    this.y += 14;
    this.rect(this.M, this.y, 28, 3, '#03ABB6');
    this.y += 20;
    this.textAt(str, this.M, this.y, 14, true, '#004D8A');
    this.y += 8;
  };
  Doc.prototype.label = function (str) { this.para(str.toUpperCase(), { size: 8, bold: true, color: '#5A6B85', after: 1 }); };
  Doc.prototype.bullets = function (items, o) {
    var self = this;
    if (!items.length) { this.para('None yet', { color: '#5A6B85' }); return; }
    items.forEach(function (t) {
      var lines = self.wrap(t, self.W - self.M * 2 - 14, 10.5, false);
      lines.forEach(function (l, i) {
        self.need(15); self.y += 15;
        if (i === 0) self.rect(self.M + 2, self.y - 8, 4, 4, '#03ABB6');
        self.textAt(l, self.M + 14, self.y - 3, 10.5, false, '#1A2943');
      });
    });
    this.y += 4;
  };
  Doc.prototype.bar = function (label, pct, right) {
    this.need(24);
    this.y += 16;
    this.textAt(label, this.M, this.y - 4, 10.5, false);
    var bx = this.M + 250, bw = this.W - this.M - bx - 54;
    this.rect(bx, this.y - 11, bw, 8, '#ACE4E8');
    this.rect(bx, this.y - 11, Math.max(2, bw * pct / 100), 8, '#004D8A');
    this.textAt(right || (pct + '%'), bx + bw + 8, this.y - 4, 9.5, true, '#004D8A');
    this.y += 2;
  };
  Doc.prototype.banner = function (title, sub) {
    this.rect(0, 0, this.W, 110, '#004D8A');
    this.rect(this.M, 40, 28, 3, '#F9BF4F');
    this.textAt(title, this.M, 70, 22, true, '#FFF8EE');
    this.textAt(sub, this.M, 92, 10.5, false, '#ACE4E8');
    this.y = 120;
  };

  Doc.prototype.build = function () {
    if (this.ops) { this.pages.push(this.ops); this.ops = ''; }
    var self = this, n = this.pages.length, objs = [];
    function add(s) { objs.push(s); return objs.length; }
    add('<< /Type /Catalog /Pages 2 0 R >>');                       // 1
    add('PAGES');                                                    // 2 (patched below)
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');       // 3
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');  // 4
    var kids = [];
    this.pages.forEach(function (ops, i) {
      var foot = '';
      foot += 'BT /F1 8 Tf ' + rgb('#5A6B85') + ' rg ' + self.M + ' 28 Td (' + enc(self.footer) + ') Tj ET\n';
      foot += 'BT /F1 8 Tf ' + rgb('#5A6B85') + ' rg ' + (self.W - self.M - 40) + ' 28 Td (' + enc('Page ' + (i + 1) + ' of ' + n) + ') Tj ET\n';
      var stream = ops + foot;
      var pageNo = objs.length + 1;
      add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + self.W + ' ' + self.H + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + (pageNo + 1) + ' 0 R >>');
      add('<< /Length ' + stream.length + ' >>\nstream\n' + stream + 'endstream');
      kids.push(pageNo + ' 0 R');
    });
    objs[1] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + n + ' >>';
    var out = '%PDF-1.4\n', offs = [];
    objs.forEach(function (o, i) { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var xref = out.length;
    out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    offs.forEach(function (o) { out += ('0000000000' + o).slice(-10) + ' 00000 n \n'; });
    out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
    var bytes = new Uint8Array(out.length);
    for (var i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
    return bytes;
  };

  return { Doc: Doc };
})();

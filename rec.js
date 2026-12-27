/* Recorder helpers. Browser: window.Rec. Node: require('./rec.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Rec = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var TYPES = ['video/mp4;codecs=avc1,mp4a', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
  /** first type the browser can record; isSupported = MediaRecorder.isTypeSupported */
  function pickType(isSupported, preferMp4) {
    var list = preferMp4 ? TYPES : TYPES.slice(1).concat(TYPES[0]);
    for (var i = 0; i < list.length; i++) { try { if (isSupported(list[i])) return list[i]; } catch (e) {} }
    return '';
  }
  function ext(type) { return /mp4/.test(type || '') ? 'mp4' : 'webm'; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fileName(d, type, prefix) { d = d || new Date(); return (prefix || 'screen-recording') + '-' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + '.' + ext(type); }
  function clock(ms) { var s = Math.floor(Math.max(0, ms) / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60); }
  var QUALITY = { '720': { h: 720, bps: 2.5e6 }, '1080': { h: 1080, bps: 5e6 }, '1440': { h: 1440, bps: 8e6 } };
  function videoConstraints(q, fps) { var Q = QUALITY[q] || QUALITY['1080']; return { height: { ideal: Q.h }, frameRate: { ideal: fps || 30 } }; }
  function bitrate(q) { return (QUALITY[q] || QUALITY['1080']).bps; }
  /** rough file size in MB for a duration */
  function sizeMB(q, sec, audio) { return ((bitrate(q) + (audio ? 128e3 : 0)) * sec) / 8 / 1048576; }
  function bytes(n) { return n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : (n / 1048576).toFixed(1) + ' MB'; }
  /** camera bubble placement in a w×h frame: corner tl/tr/bl/br, size as fraction of the shorter side */
  function bubble(w, h, corner, frac) {
    var d = Math.round(Math.min(w, h) * (frac || 0.22)), m = Math.round(Math.min(w, h) * 0.03);
    return { x: /l$/.test(corner) ? m : w - d - m, y: /^t/.test(corner) ? m : h - d - m, d: d };
  }

  /** YouTube chapter list from markers [{ms, label}]. YouTube needs 0:00 first, 3+ chapters, each 10 s or longer. */
  function chapters(markers, totalMs) {
    var list = (markers || []).slice().sort(function (a, b) { return a.ms - b.ms; }), out = [{ ms: 0, label: 'Intro' }], warn = [];
    list.forEach(function (m) { if (m.ms < 1000) { if (m.label) out[0].label = m.label; return; } out.push({ ms: m.ms, label: m.label || 'Part ' + (out.length + 1) }); });
    var merged = [out[0]];
    for (var i = 1; i < out.length; i++) { if (out[i].ms - merged[merged.length - 1].ms < 10000) { warn.push('Joined "' + out[i].label + '" into the chapter before it (chapters must be at least 10 seconds).'); continue; } merged.push(out[i]); }
    if (totalMs && merged.length > 1 && totalMs - merged[merged.length - 1].ms < 10000) { warn.push('The last chapter is shorter than 10 seconds.'); }
    if (merged.length < 3) warn.push('YouTube shows chapters only when there are at least 3.');
    return { text: merged.map(function (c) { return clock(c.ms) + ' ' + c.label; }).join('\n'), list: merged, warnings: warn };
  }
  /** Size for a planned length, for the setup screen. */
  function estimate(q, minutes, audio) { var mb = sizeMB(q, minutes * 60, audio); return mb < 1024 ? Math.round(mb) + ' MB' : (mb / 1024).toFixed(1) + ' GB'; }
  /** Microphone level 0–1 from analyser time-domain bytes (128 = silence). */
  function level(bytes) { var s = 0; for (var i = 0; i < bytes.length; i++) { var v = (bytes[i] - 128) / 128; s += v * v; } return bytes.length ? Math.min(1, Math.sqrt(s / bytes.length) * 3) : 0; }
  /** True when a time limit in minutes (0 = none) has been reached. */
  function overLimit(ms, minutes) { return !!minutes && ms >= minutes * 60000; }
  /** Bubble with a size choice: s/m/l fractions of the shorter side. */
  var BUBBLE = { s: 0.16, m: 0.22, l: 0.3 };

  return { chapters: chapters, estimate: estimate, level: level, overLimit: overLimit, BUBBLE: BUBBLE, TYPES: TYPES, pickType: pickType, ext: ext, fileName: fileName, clock: clock, videoConstraints: videoConstraints, bitrate: bitrate, sizeMB: sizeMB, bytes: bytes, bubble: bubble };
});

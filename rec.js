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
  return { TYPES: TYPES, pickType: pickType, ext: ext, fileName: fileName, clock: clock, videoConstraints: videoConstraints, bitrate: bitrate, sizeMB: sizeMB, bytes: bytes, bubble: bubble };
});

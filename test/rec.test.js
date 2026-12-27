const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../rec.js');
test('type picking', () => {
  assert.equal(R.pickType(t => t.startsWith('video/webm')), 'video/webm;codecs=vp9,opus');
  assert.equal(R.pickType(t => t.includes('mp4'), true), 'video/mp4;codecs=avc1,mp4a');
  assert.equal(R.pickType(() => false), '');
  assert.equal(R.ext('video/mp4'), 'mp4'); assert.equal(R.ext(''), 'webm');
});
test('names and clock', () => {
  assert.equal(R.fileName(new Date(2026, 11, 26, 9, 5, 7), 'video/webm'), 'screen-recording-2026-12-26-090507.webm');
  assert.equal(R.clock(65000), '1:05'); assert.equal(R.clock(3723000), '1:02:03');
});
test('quality, size, bubble', () => {
  assert.deepEqual(R.videoConstraints('720', 60), { height: { ideal: 720 }, frameRate: { ideal: 60 } });
  assert.equal(Math.round(R.sizeMB('1080', 60, false)), 36);
  assert.equal(R.bytes(2048), '2 KB');
  assert.deepEqual(R.bubble(1920, 1080, 'br', 0.25), { x: 1618, y: 778, d: 270 });
  assert.deepEqual(R.bubble(1920, 1080, 'tl', 0.25), { x: 32, y: 32, d: 270 });
});

test('chapters for YouTube', () => {
  const c = R.chapters([{ ms: 65000, label: 'Setup' }, { ms: 70000, label: 'Too close' }, { ms: 300000, label: 'Results' }, { ms: 500, label: 'Welcome' }], 400000);
  assert.equal(c.text, '0:00 Welcome\n1:05 Setup\n5:00 Results');
  assert.equal(c.warnings.length, 1); assert.match(c.warnings[0], /Too close/);
  assert.ok(R.chapters([{ ms: 30000 }], 60000).warnings.some(w => /at least 3/.test(w)));
  assert.ok(R.chapters([{ ms: 20000 }, { ms: 40000 }], 45000).warnings.some(w => /last chapter/.test(w)));
});

test('estimate, level, limit', () => {
  assert.equal(R.estimate('1080', 10, false), '358 MB'); assert.equal(R.estimate('1440', 60, true), '3.4 GB');
  assert.equal(R.level(new Uint8Array(100).fill(128)), 0); assert.ok(R.level(Uint8Array.from({ length: 100 }, (_, i) => i % 2 ? 200 : 56)) > 0.9);
  assert.ok(R.overLimit(600000, 10)); assert.ok(!R.overLimit(599000, 10)); assert.ok(!R.overLimit(9e9, 0));
  assert.equal(R.bubble(1920, 1080, 'br', R.BUBBLE.l).d, 324);
});

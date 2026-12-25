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

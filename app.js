(function () {
  'use strict';
  var R = window.Rec, $ = function (id) { return document.getElementById(id); }, KEY = 'screen-recorder-v1';
  var rec = null, chunks = [], streams = [], t0 = 0, pausedAt = 0, pausedTotal = 0, timer = null, size = 0, type = '', ctxAudio = null, drawTimer = null;
  var MD = navigator.mediaDevices;
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) ['mic', 'sys', 'cam', 'mp4'].forEach(function (k) { if (k in s) $(k).checked = s[k]; }), ['corner', 'q', 'fps'].forEach(function (k) { if (s[k]) $(k).value = s[k]; }); } catch (e) {}
  function save() { var o = {}; ['mic', 'sys', 'cam', 'mp4'].forEach(function (k) { o[k] = $(k).checked; }); ['corner', 'q', 'fps'].forEach(function (k) { o[k] = $(k).value; }); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  if (!MD || !MD.getDisplayMedia || !window.MediaRecorder) { $('start').disabled = true; $('support').textContent = 'This browser cannot record the screen. Try Chrome, Edge or Firefox on a computer.'; }
  function stopAll() { streams.forEach(function (s) { s.getTracks().forEach(function (t) { t.stop(); }); }); streams = []; if (ctxAudio) { try { ctxAudio.close(); } catch (e) {} ctxAudio = null; } clearInterval(drawTimer); clearInterval(timer); }
  function mixAudio(list) {
    var tracks = list.filter(function (s) { return s && s.getAudioTracks().length; });
    if (tracks.length < 2 || !window.AudioContext) return tracks.length ? tracks[0].getAudioTracks() : [];
    ctxAudio = new AudioContext(); var dest = ctxAudio.createMediaStreamDestination();
    tracks.forEach(function (s) { ctxAudio.createMediaStreamSource(s).connect(dest); });
    return dest.stream.getAudioTracks();
  }
  function composite(screen, cam) {
    var sv = document.createElement('video'), cv = document.createElement('video'), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d'), fps = +$('fps').value;
    sv.muted = cv.muted = true; sv.srcObject = screen; cv.srcObject = cam; sv.play && sv.play(); cv.play && cv.play();
    var st = screen.getVideoTracks()[0].getSettings ? screen.getVideoTracks()[0].getSettings() : {};
    canvas.width = st.width || 1920; canvas.height = st.height || 1080;
    drawTimer = setInterval(function () {
      if (sv.videoWidth && (canvas.width !== sv.videoWidth || canvas.height !== sv.videoHeight)) { canvas.width = sv.videoWidth; canvas.height = sv.videoHeight; }
      ctx.drawImage(sv, 0, 0, canvas.width, canvas.height);
      var b = R.bubble(canvas.width, canvas.height, $('corner').value, 0.22), vw = cv.videoWidth || 1, vh = cv.videoHeight || 1, side = Math.min(vw, vh);
      ctx.save(); ctx.beginPath(); ctx.arc(b.x + b.d / 2, b.y + b.d / 2, b.d / 2, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(cv, (vw - side) / 2, (vh - side) / 2, side, side, b.x, b.y, b.d, b.d); ctx.restore();
      ctx.lineWidth = Math.max(3, b.d * 0.03); ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x + b.d / 2, b.y + b.d / 2, b.d / 2, 0, Math.PI * 2); ctx.stroke();
    }, 1000 / fps);
    return canvas.captureStream(fps).getVideoTracks();
  }
  function tick() { var now = Date.now(), ms = (pausedAt || now) - t0 - pausedTotal; $('timer').textContent = R.clock(ms); $('size').textContent = R.bytes(size) + ' so far'; }
  async function start() {
    save(); chunks = []; size = 0;
    var screen;
    try { screen = await MD.getDisplayMedia({ video: R.videoConstraints($('q').value, +$('fps').value), audio: $('sys').checked }); }
    catch (e) { $('support').textContent = 'Screen sharing was cancelled or blocked.'; return; }
    streams.push(screen);
    var mic = null, cam = null;
    if ($('mic').checked) { try { mic = await MD.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); streams.push(mic); } catch (e) { $('support').textContent = 'Microphone not available; recording without it.'; } }
    if ($('cam').checked) { try { cam = await MD.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 640 } } }); streams.push(cam); } catch (e) { $('support').textContent = 'Camera not available; recording without it.'; } }
    var video = cam ? composite(screen, cam) : screen.getVideoTracks();
    var out = new MediaStream(video.concat(mixAudio([screen, mic])));
    type = R.pickType(function (t) { return MediaRecorder.isTypeSupported(t); }, $('mp4').checked);
    rec = new MediaRecorder(out, type ? { mimeType: type, videoBitsPerSecond: R.bitrate($('q').value) } : {});
    rec.ondataavailable = function (e) { if (e.data && e.data.size) { chunks.push(e.data); size += e.data.size; } };
    rec.onstop = finish;
    screen.getVideoTracks()[0].addEventListener('ended', function () { if (rec && rec.state !== 'inactive') rec.stop(); });
    rec.start(1000); t0 = Date.now(); pausedAt = 0; pausedTotal = 0;
    $('setup').hidden = true; $('live').hidden = false; $('live').classList.remove('paused'); $('pause').textContent = 'Pause';
    timer = setInterval(tick, 500); tick();
  }
  function finish() {
    var dur = (pausedAt || Date.now()) - t0 - pausedTotal; stopAll();
    var blob = new Blob(chunks, { type: (type || 'video/webm').split(';')[0] }), url = URL.createObjectURL(blob), name = R.fileName(new Date(), type);
    var box = document.createElement('div'); box.className = 'clip card';
    var v = document.createElement('video'); v.controls = true; v.src = url;
    var info = document.createElement('p'); info.className = 'note'; info.textContent = name + ' · ' + R.clock(dur) + ' · ' + R.bytes(blob.size);
    var row = document.createElement('div'); row.className = 'row';
    var a = document.createElement('a'); a.className = 'button primary'; a.href = url; a.download = name; a.textContent = 'Download';
    var del = document.createElement('button'); del.type = 'button'; del.textContent = 'Delete'; del.onclick = function () { URL.revokeObjectURL(url); box.remove(); $('empty').hidden = !!$('clips').children.length; };
    row.appendChild(a); row.appendChild(del); box.appendChild(v); box.appendChild(info); box.appendChild(row); $('clips').prepend(box);
    $('empty').hidden = true; $('setup').hidden = false; $('live').hidden = true; rec = null;
  }
  $('start').onclick = start;
  $('stop').onclick = function () { if (rec && rec.state !== 'inactive') rec.stop(); };
  $('pause').onclick = function () {
    if (!rec) return;
    if (rec.state === 'recording') { rec.pause(); pausedAt = Date.now(); $('pause').textContent = 'Resume'; $('live').classList.add('paused'); }
    else if (rec.state === 'paused') { rec.resume(); pausedTotal += Date.now() - pausedAt; pausedAt = 0; $('pause').textContent = 'Pause'; $('live').classList.remove('paused'); }
  };
  window.addEventListener('beforeunload', function (e) { if (rec || $('clips').children.length) { e.preventDefault(); e.returnValue = ''; } });
})();

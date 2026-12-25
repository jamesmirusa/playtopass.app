/* Play to Pass: video lessons on the public pages. A still until the visitor presses play; only then the player loads. */
(function () {
  function back(box) { box.innerHTML = box._still; box.classList.remove('on'); }
  function start(box, b) {
    var v = b.getAttribute('data-yt'), src = b.getAttribute('data-src');
    if (!box._still) box._still = box.innerHTML;
    box.classList.add('on');
    var off = document.documentElement.getAttribute('data-noembed');
    if (off && v) { box.innerHTML = '<div class="voff"><p></p><a class="btn" target="_blank" rel="noopener"></a></div>'; box.querySelector('p').textContent = off; var a = box.querySelector('a'); a.textContent = 'YouTube'; a.href = 'https://www.youtube.com/watch?v=' + v + '&t=' + b.getAttribute('data-s') + 's'; return; }
    var n = document.createElement(v ? 'iframe' : 'video');
    if (v) { n.src = '/player/#v=' + v + '&s=' + b.getAttribute('data-s') + '&e=' + b.getAttribute('data-e') + '&l=' + document.documentElement.lang; n.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; n.allowFullscreen = true; n.title = b.getAttribute('aria-label'); }
    else { n.src = src; n.controls = true; n.autoplay = true; n.playsInline = true; n.onended = function () { back(box); }; }
    box.replaceChildren(n);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.vstill'); if (b) { start(b.parentNode, b); return; }
    var t = e.target.closest('.vtab'); if (!t) return;
    var w = t.closest('.vles'), k = t.getAttribute('data-k');
    w.querySelectorAll('.vtab').forEach(function (x) { x.setAttribute('aria-selected', x === t); });
    w.querySelectorAll('.vbox').forEach(function (x) { if (x._still) back(x); x.hidden = x.getAttribute('data-k') !== k; });
  });
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || e.data.ptp !== 'video' || e.data.state !== 'ended') return;
    document.querySelectorAll('.vbox iframe').forEach(function (f) { if (f.contentWindow === e.source) { var b = f.closest('.vbox'); back(b); } });
  });
})();

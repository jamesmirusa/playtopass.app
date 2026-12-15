/* Play to Pass: tap-to-answer on free question pages */
(function () {
  document.querySelectorAll('.qcard').forEach(function (c) {
  var a = +c.getAttribute('data-a'), done = false;
  c.querySelectorAll('.opt').forEach(function (b) {
    b.addEventListener('click', function () {
      if (done) return; done = true;
      var i = +b.getAttribute('data-i'), ok = i === a;
      c.querySelectorAll('.opt').forEach(function (x) {
        var j = +x.getAttribute('data-i'); x.disabled = true;
        x.classList.add(j === a ? 'right' : (j === i ? 'wrong' : 'dim'));
        x.setAttribute('aria-pressed', j === i ? 'true' : 'false');
        if (j === a || j === i) { var e = x.parentNode.querySelector('.oe'); if (e) e.hidden = false; }
      });
      var nx = c.querySelector('.nx'), r = nx.querySelector('.nxr');
      r.textContent = r.getAttribute(ok ? 'data-ok' : 'data-no'); r.className = 'nxr ' + (ok ? 'ok' : 'no'); nx.hidden = false;
      var d = c.querySelector('details.ans'); if (d) d.open = true;
      try { window.ptpTrack && window.ptpTrack('seo_answer', {q: c.getAttribute('data-q'), ok: ok ? 1 : 0, pick: 'ABCDEFGH'[i]}); } catch (e) {}
    });
  });
  var l = c.querySelector('[data-cta]');
  if (l) l.addEventListener('click', function () { try { localStorage.setItem('ptp_lang', l.getAttribute('data-setlang')); window.ptpTrack && window.ptpTrack('cta_click', {cta: 'diag', src: c.getAttribute('data-src') || 'q'}); } catch (e) {} });
  });
})();

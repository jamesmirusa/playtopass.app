/* Play to Pass — first-party anonymous page statistics. No cookies, no third parties.
   A random visitor ID is kept in this browser's localStorage. Opt out: open any page with ?notrack=1.
   Do Not Track and Global Privacy Control are respected. */
(function () {
  try {
    var E = 'https://nqzhixtxauyohuchvajz.supabase.co/functions/v1/track';
    var K = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xemhpeHR4YXV5b2h1Y2h2YWp6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQxOTU3OTMsImV4cCI6MjEwOTc3MTc5M30.02A1-bFoDU5oPzvAZSxcUWnvRiSpTM5qWj-9Zp0bYUk';
    var ls = window.localStorage, ss = window.sessionStorage, q = new URLSearchParams(location.search);
    /* creator / friend code: ?ref=CODE kept 30 days (last touch); functional, sent as props.rc only when statistics are on */
    var rc = ''; try { var r0 = (q.get('ref') || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24); if (r0) ls.setItem('ptp_ref', JSON.stringify({c: r0, at: Date.now()})); var rr = JSON.parse(ls.getItem('ptp_ref') || 'null'); if (rr && rr.c && Date.now() - rr.at < 2592e6) rc = rr.c; else if (rr) ls.removeItem('ptp_ref'); } catch (e) {}
    if (q.get('notrack') === '1') ls.setItem('ptp_nt', '1');
    if (q.get('notrack') === '0') ls.removeItem('ptp_nt');
    if (ls.getItem('ptp_nt') === '1' || navigator.doNotTrack === '1' || navigator.globalPrivacyControl || navigator.webdriver) { window.ptpTrack = function () {}; return; }
    var rid = function () { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2)); };
    var vid = ls.getItem('ptp_vid'); if (!vid) { vid = rid(); ls.setItem('ptp_vid', vid); }
    var sid = ss.getItem('ptp_sid'); if (!sid) { sid = rid(); ss.setItem('ptp_sid', sid); }
    var utm = {}; ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { var v = q.get(k); if (v) utm[k] = v.slice(0, 80); });
    var ref = document.referrer || '';
    if (!ls.getItem('ptp_ft')) ls.setItem('ptp_ft', JSON.stringify({ref: ref.slice(0, 300), utm_source: utm.utm_source || null, at: Date.now()}));
    if (utm.utm_source) ss.setItem('ptp_utm', JSON.stringify(utm)); else { try { utm = JSON.parse(ss.getItem('ptp_utm') || '{}'); } catch (e) { utm = {}; } }
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var ft = {}; try { ft = JSON.parse(ls.getItem('ptp_ft') || '{}'); } catch (e) {}
    var send = function (name, props) {
      try {
        var pr = props || {}; if (rc) { var p2 = {rc: rc}; for (var k in pr) p2[k] = pr[k]; pr = p2; }
        var body = JSON.stringify({vid: vid, sid: sid, name: name, path: location.pathname, ref: ref, utm: utm, ft: ft, lang: document.documentElement.lang || '', tz: tz, props: pr});
        fetch(E, {method: 'POST', body: body, keepalive: true, headers: {'Content-Type': 'application/json', apikey: K, Authorization: 'Bearer ' + K}}).catch(function () {});
      } catch (e) {}
    };
    window.ptpTrack = send;
    send('page_view');
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
      var h = a.getAttribute('href') || '';
      if (/^(https:\/\/playtopass\.app)?\/app\//.test(h)) send('cta_click', {to: h.replace('https://playtopass.app', '').slice(0, 60), label: (a.textContent || '').trim().slice(0, 40)});
    }, true);
  } catch (e) {}
})();
/* "Install the app" pill on every site page: a glowing, dismissible button that opens the app's own install sheet
   (/app/?install=1: one-tap install on Chrome/Edge/Android, short "Add to Home Screen" steps on iPhone). Hidden when the site
   already runs as an installed app and for 7 days after it is closed. */
(function () {
  try {
    var d = document, ls = localStorage;
    if (/^\/app\//.test(location.pathname) || d.querySelector('.ptpinst')) return;
    if (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) return;
    var off = +ls.getItem('ptp_inst_x') || 0; if (off && Date.now() - off < 7 * 864e5) return;
    var ru = (d.documentElement.lang || '').slice(0, 2) === 'ru';
    var st = d.createElement('style');
    st.textContent = '.ptpinst{position:fixed;z-index:60;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:8px;padding:11px 10px 11px 16px;border-radius:999px;background:#ffb020;color:#1b1400;font:700 15px/1 system-ui,-apple-system,Segoe UI,sans-serif;text-decoration:none;box-shadow:0 8px 24px rgba(255,176,32,.45);animation:ptpglow 2.2s ease-in-out infinite}.ptpinst svg{width:18px;height:18px;flex-shrink:0}.ptpinst button{border:0;background:rgba(0,0,0,.14);color:inherit;width:24px;height:24px;border-radius:50%;font:700 15px/1 system-ui,sans-serif;cursor:pointer;padding:0}.ptpinst:focus-visible,.ptpinst button:focus-visible{outline:3px solid #fff;outline-offset:2px}@keyframes ptpglow{0%,100%{box-shadow:0 8px 24px rgba(255,176,32,.45),0 0 0 0 rgba(255,176,32,.6)}50%{box-shadow:0 8px 28px rgba(255,176,32,.6),0 0 0 13px rgba(255,176,32,0)}}@media (prefers-reduced-motion:reduce){.ptpinst{animation:none}}';
    d.head.appendChild(st);
    var a = d.createElement('a'); a.className = 'ptpinst'; a.href = '/app/?install=1&lang=' + (ru ? 'ru' : 'en');
    a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5M5 21h14"/></svg><span>' + (ru ? 'Установить приложение' : 'Install the app') + '</span><button type="button" aria-label="' + (ru ? 'Скрыть' : 'Hide') + '">×</button>';
    a.addEventListener('click', function (e) {
      if (e.target.tagName === 'BUTTON') { e.preventDefault(); try { ls.setItem('ptp_inst_x', String(Date.now())); } catch (x) {} a.remove(); if (window.ptpTrack) window.ptpTrack('install_dismiss', {src: 'site'}); return; }
      if (window.ptpTrack) window.ptpTrack('install_open', {src: 'site'});
    });
    (d.body || d.documentElement).appendChild(a);
    /* sit above a sale bar pinned to the bottom of the page, and come back down when it is closed */
    var lift = function () { var h = 0, bars = d.querySelectorAll('#bfbar, .mcta'); for (var i = 0; i < bars.length; i++) { var cs = getComputedStyle(bars[i]); if (cs.display !== 'none' && cs.position === 'fixed') h += bars[i].getBoundingClientRect().height; } a.style.bottom = h ? 'calc(' + (h + 12) + 'px + env(safe-area-inset-bottom,0px))' : ''; };
    lift(); setTimeout(lift, 600); setTimeout(lift, 2500); d.addEventListener('click', function () { setTimeout(lift, 50); });
  } catch (e) {}
})();

/* Meta Pixel for our own Instagram and Facebook ads: /px.js loads on the home, pathway and partners pages only,
   never on question or guide pages; px.js itself honours ?notrack=1, Do Not Track and Global Privacy Control. */
(function () {
  try {
    if (!/^\/(ru\/)?(index\.html)?$|^\/(ru\/)?pathway\/|^\/partners\//.test(location.pathname)) return;
    var s = document.createElement('script'); s.src = '/px.js'; s.defer = true; document.head.appendChild(s);
  } catch (e) {}
})();

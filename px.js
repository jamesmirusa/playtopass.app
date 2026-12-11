/* Play to Pass — Meta Pixel, used only to measure and improve our own ads on Instagram and Facebook.
   Loaded on the home, pathway and partners pages (from /t.js) and in the web app, never on question or guide pages.
   Skipped entirely for visitors who opt out: ?notrack=1, Do Not Track or Global Privacy Control.
   Automatic event collection and single-page history tracking are off: besides PageView, only the app milestones
   in MAP are sent, without any question content, answers or email. */
(function () {
  try {
    var w = window, ls = w.localStorage, q = new URLSearchParams(location.search);
    if (q.get('notrack') === '1') ls.setItem('ptp_nt', '1');
    if (ls.getItem('ptp_nt') === '1' || navigator.doNotTrack === '1' || navigator.globalPrivacyControl || navigator.webdriver) { w.ptpPx = function () {}; return; }
    if (w.fbq) return;
    var ID = '1792631161798035';
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(w, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    w.fbq.disablePushState = true;
    w.fbq('set', 'autoConfig', false, ID);
    w.fbq('init', ID);
    w.fbq('track', 'PageView');
    var MAP = {app_open: ['trackCustom', 'AppOpen'], onb_done: ['track', 'CompleteRegistration'], test_start: ['trackCustom', 'TestStart'], checkout_click: ['track', 'InitiateCheckout'], app_installed: ['trackCustom', 'AppInstalled']};
    var seen = {};
    w.ptpPx = function (name) { try { var m = MAP[name]; if (!m || seen[name]) return; seen[name] = 1; w.fbq(m[0], m[1]); } catch (e) {} };
  } catch (e) {}
})();

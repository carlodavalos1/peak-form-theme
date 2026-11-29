/* Peak Form / Black Seed page: symptom router, symptom pills, timeline reveal, delivery date, sale timer. */
(function () {
  if (window.PFBS) return;
  window.PFBS = true;
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function initRouter(r) {
    if (r.__pfb) return; r.__pfb = true;
    var zones = qa('[data-pfb-zone]', r), hots = qa('[data-pfb-hot]', r), panels = qa('[data-pfb-panel]', r);
    function go(k) {
      zones.forEach(function (z) { z.classList.toggle('is-on', z.getAttribute('data-pfb-zone') === k); z.setAttribute('aria-selected', z.getAttribute('data-pfb-zone') === k); });
      hots.forEach(function (z) { z.classList.toggle('is-on', z.getAttribute('data-pfb-hot') === k); });
      panels.forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-pfb-panel') === k); });
    }
    zones.concat(hots).forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-pfb-zone') || b.getAttribute('data-pfb-hot')); }); });
  }

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      if (el.hasAttribute('data-pfb-pills')) setTimeout(function () { el.classList.add('is-good'); }, 1400);
      else el.classList.add('is-in');
      io.unobserve(el);
    });
  }, { threshold: 0.35 }) : null;

  function addDays(d, n, skipWeekend) {
    var x = new Date(d.getTime());
    while (n > 0) { x.setDate(x.getDate() + 1); if (!skipWeekend || (x.getDay() !== 0 && x.getDay() !== 6)) n--; }
    return x;
  }
  function initDeliv(el) {
    var a = parseInt(el.getAttribute('data-min'), 10) || 3, b = parseInt(el.getAttribute('data-max'), 10) || 6;
    var o = { weekday: 'short', month: 'short', day: 'numeric' };
    var now = new Date();
    var t = addDays(now, a, true).toLocaleDateString(undefined, o) + ' – ' + addDays(now, b, true).toLocaleDateString(undefined, o);
    var m = el.querySelector('mark'); if (m) m.textContent = t;
  }

  // Sale timer counts down to a real end date set in the theme editor; it hides itself when the sale is over.
  function initTimer(el) {
    var end = Date.parse(el.getAttribute('data-end'));
    var out = el.querySelector('strong');
    if (!end || !out) { el.remove(); return; }
    function tick() {
      var s = Math.floor((end - Date.now()) / 1000);
      if (s <= 0) { el.remove(); return false; }
      var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
      function p(n) { return (n < 10 ? '0' : '') + n; }
      out.textContent = (d > 0 ? d + 'd ' : '') + p(h) + ':' + p(m) + ':' + p(ss);
      return true;
    }
    if (tick()) var t = setInterval(function () { if (!tick()) clearInterval(t); }, 1000);
  }

  function init(root) {
    root = root || document;
    qa('[data-pfb-router]', root).forEach(initRouter);
    qa('[data-pfb-pills],[data-pfb-reveal]', root).forEach(function (el) { if (io) io.observe(el); else el.classList.add('is-in', 'is-good'); });
    qa('[data-pfb-deliv]', root).forEach(initDeliv);
    qa('[data-pfb-timer]', root).forEach(initTimer);
    qa('[data-pfb-chips]', root).forEach(function (bar) {
      if (bar.__pfb) return; bar.__pfb = true;
      var grid = bar.nextElementSibling, more = grid.nextElementSibling;
      if (more && !more.hasAttribute('data-pfb-more')) more = null;
      var collapsed = grid.classList.contains('is-collapsed');
      qa('[data-pfb-chip]', bar).forEach(function (chip) {
        chip.addEventListener('click', function () {
          var key = chip.getAttribute('data-pfb-chip');
          qa('[data-pfb-chip]', bar).forEach(function (c) { c.classList.toggle('is-on', c === chip); });
          qa('.pfb-rev', grid).forEach(function (r) { r.classList.toggle('is-out', key !== 'all' && r.getAttribute('data-tag') !== key); });
          if (key === 'all') { if (collapsed && more && more.getAttribute('aria-expanded') !== 'true') grid.classList.add('is-collapsed'); if (more) more.hidden = false; }
          else { grid.classList.remove('is-collapsed'); if (more) more.hidden = true; }
        });
      });
    });
    qa('[data-pfb-more]', root).forEach(function (btn) {
      if (btn.__pfb) return; btn.__pfb = true;
      var grid = btn.previousElementSibling, more = btn.textContent;
      btn.addEventListener('click', function () {
        var open = grid.classList.toggle('is-collapsed') === false;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.textContent = open ? (btn.getAttribute('data-less') || more) : more;
        if (!open) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
  else init();
  document.addEventListener('shopify:section:load', function (e) { init(e.target); });
})();

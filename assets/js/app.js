// Theme and mobile navigation. No dependencies; loaded without defer so the
// saved theme applies before first paint.
(function () {
  var root = document.documentElement;
  try {
    if (localStorage.getItem('ea-theme') === 'light') root.classList.add('light');
  } catch (e) {}

  function toggleTheme() {
    root.classList.toggle('light');
    try { localStorage.setItem('ea-theme', root.classList.contains('light') ? 'light' : 'dark'); } catch (e) {}
    syncThemeButtons();
  }
  function syncThemeButtons() {
    var light = root.classList.contains('light');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', light ? 'true' : 'false');
      btn.querySelectorAll('[data-when]').forEach(function (el) {
        el.style.display = el.getAttribute('data-when') === (light ? 'light' : 'dark') ? '' : 'none';
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var sidebar = document.getElementById('app-sidebar');
    var open = document.getElementById('menu-open');
    var close = document.getElementById('menu-close');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) { b.addEventListener('click', toggleTheme); });
    syncThemeButtons();
    function setMenu(show) {
      if (!sidebar || !open) return;
      sidebar.classList.toggle('open', show);
      open.setAttribute('aria-expanded', show ? 'true' : 'false');
      if (show && close) close.focus(); else if (!show) open.focus();
    }
    if (open) open.addEventListener('click', function () { setMenu(true); });
    if (close) close.addEventListener('click', function () { setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sidebar && sidebar.classList.contains('open')) setMenu(false);
    });
  });
})();

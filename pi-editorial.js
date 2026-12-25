(function () {
  function run() {
    var header = document.querySelector('header.nav');
    var btn = document.getElementById('menuBtn');
    var menu = document.getElementById('menu');
    if (!header || !btn || !menu) return;

    document.body.appendChild(menu); /* escape header backdrop-filter containing block */
    var label = btn.querySelector('.pi-menu-label');

    /* Light switch: light cream default, dark persisted, icon visible both ways */
    var themeBtn = document.getElementById('themeBtn');
    function syncTheme() {
      var dark = document.documentElement.dataset.theme === 'dark';
      if (themeBtn) {
        themeBtn.setAttribute('aria-pressed', String(dark));
        themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      }
    }
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem('pimarket-theme', next); } catch (e) {}
        syncTheme();
      });
    }
    syncTheme();
    var links = Array.prototype.slice.call(menu.querySelectorAll('.pi-menu-links a'));

    function sync() {
      var open = menu.classList.contains('open');
      document.body.classList.toggle('pi-menu-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (label) label.textContent = open ? '( Close )' : '( Menu )';
    }

    /* app.js owns the toggle; observe it so every close path stays in sync */
    new MutationObserver(sync).observe(menu, { attributes: true, attributeFilter: ['class'] });
    sync();

    function setActive(id) {
      links.forEach(function (a) {
        a.classList.toggle('active', a.getAttribute('href') === '#' + id);
      });
    }
    links.forEach(function (a) {
      a.addEventListener('click', function () { setActive(a.getAttribute('href').slice(1)); });
    });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      }, { rootMargin: '-25% 0px -65% 0px' });
      links.forEach(function (a) {
        var el = document.getElementById(a.getAttribute('href').slice(1));
        if (el) io.observe(el);
      });
    }
    setActive('market');

    function onScroll() {
      header.classList.toggle('pi-scrolled', window.scrollY > 24);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();

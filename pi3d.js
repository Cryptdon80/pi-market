/* PiMarket super 3D pointer tilt. Calm, reduced motion safe, no tracking. */
(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function tilt(el, max) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = "perspective(900px) rotateY(" + (x * max).toFixed(2) +
        "deg) rotateX(" + (-y * max).toFixed(2) + "deg) translateY(-3px)";
    });
    el.addEventListener("pointerleave", function () { el.style.transform = ""; });
  }
  document.querySelectorAll(".card[data-tilt]").forEach(function (c) { tilt(c, 7); });
  /* Cards re-render on filter, so watch for new ones. */
  var grid = document.getElementById("cards");
  if (grid && window.MutationObserver) {
    new MutationObserver(function () {
      grid.querySelectorAll(".card[data-tilt]:not([data-tilt-bound])").forEach(function (c) {
        c.setAttribute("data-tilt-bound", "1"); tilt(c, 7);
      });
    }).observe(grid, { childList: true });
  }
})();

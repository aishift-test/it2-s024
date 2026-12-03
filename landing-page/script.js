/* ==========================================================================
   Breakthrough Author Live — the small interactive bits
   ========================================================================== */

(function () {
  "use strict";

  var $  = function (sel) { return document.querySelector(sel); };
  var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  /* ---- the menu button at the top ---- */
  var menuBtn = $("#menuBtn");
  var menu = $("#menu");

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", open ? "false" : "true");
      menu.hidden = open;
    });

    $$("#menu a").forEach(function (link) {
      link.addEventListener("click", function () {
        menuBtn.setAttribute("aria-expanded", "false");
        menu.hidden = true;
      });
    });
  }

  /* ---- the gold button that follows you down the page ---- */
  var stickybar = $("#stickybar");
  var hero = document.querySelector(".hero");

  if (stickybar) {
    var onScroll = function () {
      var y = window.scrollY || window.pageYOffset;
      var past = hero ? y > hero.offsetHeight - 60 : y > 400;
      stickybar.classList.toggle("is-on", past);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
  }

  /* ---- the questions: open one, the others close ---- */
  var questions = $$(".faq__q");

  questions.forEach(function (button) {
    button.addEventListener("click", function () {
      var wasOpen = button.getAttribute("aria-expanded") === "true";

      questions.forEach(function (other) {
        other.setAttribute("aria-expanded", "false");
        var panel = document.getElementById(other.getAttribute("aria-controls"));
        if (panel) { panel.hidden = true; }
      });

      if (!wasOpen) {
        button.setAttribute("aria-expanded", "true");
        var mine = document.getElementById(button.getAttribute("aria-controls"));
        if (mine) { mine.hidden = false; }
      }
    });
  });

})();

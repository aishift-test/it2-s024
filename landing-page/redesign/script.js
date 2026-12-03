/* ==========================================================================
   Breakthrough Author Live — all the interactive bits
   ========================================================================== */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ======================================================================
     1. Things that fade in as you scroll, and numbers that count up
     ====================================================================== */

  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "";

    if (reduceMotion) { el.textContent = target + suffix; return; }

    var start = null, DURATION = 1300;

    function step(now) {
      if (start === null) { start = now; }
      var p = Math.min((now - start) / DURATION, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) { requestAnimationFrame(step); }
    }
    requestAnimationFrame(step);
  }

  var revealItems = $$("[data-reveal]");
  var counters    = $$("[data-count]");

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) { el.classList.add("is-visible"); });
    counters.forEach(countUp);
  } else {
    var showObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        entry.target.classList.add("is-visible");
        showObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -60px 0px", threshold: 0.12 });

    revealItems.forEach(function (el) { showObserver.observe(el); });

    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        countUp(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) { countObserver.observe(el); });

    /* ---- the price: $950 gets crossed out, then $47 pops in ---- */
    var pricetag = $("#pricetag");
    if (pricetag) {
      var priceObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) { return; }
          pricetag.classList.add("is-live");
          priceObserver.unobserve(entry.target);
        });
      }, { threshold: 0.4 });
      priceObserver.observe(pricetag);
    }
  }

  /* ======================================================================
     2. The top bar goes solid once you leave the hero,
        and a small bar appears on phones
     ====================================================================== */

  var nav = $("#nav");
  var mobilebar = $("#mobilebar");
  var hero = $("#hero");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var past = hero ? y > hero.offsetHeight - 90 : y > 400;

    if (nav) { nav.classList.toggle("is-stuck", past); }
    if (mobilebar) { mobilebar.classList.toggle("is-on", past); }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ======================================================================
     3. "Sound Familiar?" — tick the boxes and watch the count go up
     ====================================================================== */

  var painButtons = $$(".pain__item");
  var scoreNum    = $("#scoreNum");
  var scoreMsg    = $("#scoreMsg");
  var scoreboard  = $("#scoreboard");

  var MESSAGES = [
    "Tick the ones that sound like you.",
    "One down. Keep going.",
    "Two already. You're not alone in this.",
    "Three. This is why the challenge exists.",
    "Four. You're exactly who this is for.",
    "Five. Let's finish it.",
    "All six. You're in the right place."
  ];

  function refreshScore() {
    if (!scoreNum || !painButtons.length) { return; }
    var ticked = painButtons.filter(function (b) {
      return b.getAttribute("aria-pressed") === "true";
    }).length;

    scoreNum.textContent = ticked;
    if (scoreMsg) { scoreMsg.textContent = MESSAGES[ticked] || MESSAGES[0]; }
    if (scoreboard) { scoreboard.classList.toggle("is-full", ticked === painButtons.length); }
  }

  painButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var on = button.getAttribute("aria-pressed") === "true";
      button.setAttribute("aria-pressed", on ? "false" : "true");
      refreshScore();
    });
  });
  refreshScore();

  /* ======================================================================
     4. Case studies — a carousel you can scroll with the arrows
     ====================================================================== */

  var track = $("#caseTrack");
  var prev  = $("#casePrev");
  var next  = $("#caseNext");

  function step() {
    if (!track) { return 320; }
    var card = track.querySelector(".case");
    if (!card) { return 320; }
    var gap = parseFloat(getComputedStyle(track.querySelector(".carousel__inner")).columnGap) || 22;
    return card.offsetWidth + gap;
  }

  if (track && prev && next) {
    prev.addEventListener("click", function () {
      track.scrollBy({ left: -step(), behavior: reduceMotion ? "auto" : "smooth" });
    });
    next.addEventListener("click", function () {
      track.scrollBy({ left: step(), behavior: reduceMotion ? "auto" : "smooth" });
    });

    // hide an arrow when there is nothing left to scroll that way
    function refreshArrows() {
      var max = track.scrollWidth - track.clientWidth - 4;
      prev.style.opacity = track.scrollLeft <= 4 ? ".35" : "1";
      next.style.opacity = track.scrollLeft >= max ? ".35" : "1";
    }
    track.addEventListener("scroll", refreshArrows, { passive: true });
    window.addEventListener("resize", refreshArrows);
    refreshArrows();
  }

  /* ======================================================================
     5. Week by week — open and close
     ====================================================================== */

  $$(".week__head").forEach(function (button) {
    button.addEventListener("click", function () {
      var panel = document.getElementById(button.getAttribute("aria-controls"));
      var open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", open ? "false" : "true");
      if (panel) { panel.hidden = open; }
      var week = button.closest(".week");
      if (week) { week.classList.toggle("is-open", !open); }
    });
  });

  /* ======================================================================
     6. Bonuses — tap each one to add it to your pile
     ====================================================================== */

  var bonuses    = $$(".bonus");
  var stackBar   = $("#stackBar");
  var stackTotal = $("#stackTotal");
  var stackAll   = $("#stackAll");

  function refreshStack() {
    if (!bonuses.length) { return; }
    var added = bonuses.filter(function (b) {
      return b.getAttribute("aria-pressed") === "true";
    }).length;

    if (stackTotal) { stackTotal.textContent = added + " of " + bonuses.length; }
    if (stackBar)   { stackBar.style.width = (added / bonuses.length) * 100 + "%"; }
    if (stackAll)   { stackAll.textContent = added === bonuses.length ? "Clear all" : "Add everything"; }
  }

  bonuses.forEach(function (button) {
    button.addEventListener("click", function () {
      var on = button.getAttribute("aria-pressed") === "true";
      button.setAttribute("aria-pressed", on ? "false" : "true");
      refreshStack();
    });
  });

  if (stackAll) {
    stackAll.addEventListener("click", function () {
      var allOn = bonuses.every(function (b) {
        return b.getAttribute("aria-pressed") === "true";
      });
      bonuses.forEach(function (b) {
        b.setAttribute("aria-pressed", allOn ? "false" : "true");
      });
      refreshStack();
    });
  }
  refreshStack();

  /* ======================================================================
     7. FAQ — open one, the others close
     ====================================================================== */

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

  /* ======================================================================
     8. Closing — "how long have you been thinking about it?"
     ====================================================================== */

  var yearLines = {
    "5":  "Five years is a long time to carry this.",
    "10": "Ten years. That is a decade of waiting.",
    "20": "Twenty years. Let's not make it twenty-one."
  };
  var yearsLine = $("#yearsLine");

  $$(".years__btn").forEach(function (button) {
    button.addEventListener("click", function () {
      $$(".years__btn").forEach(function (other) { other.classList.remove("is-picked"); });
      button.classList.add("is-picked");
      if (yearsLine) {
        yearsLine.textContent = yearLines[button.getAttribute("data-years")] || "";
      }
    });
  });

  /* ======================================================================
     9. A gentle drift on the big photos as you scroll
     ====================================================================== */

  var heroPhoto = $(".hero__photo");
  if (heroPhoto && !reduceMotion) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) { return; }
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY || window.pageYOffset;
        if (y < window.innerHeight) {
          heroPhoto.style.transform = "scale(1) translateY(" + (y * 0.12).toFixed(1) + "px)";
        }
        ticking = false;
      });
    }, { passive: true });
  }

  /* ======================================================================
     10. Video pop-up
     ====================================================================== */

  var videoBtn   = $("#videoBtn");
  var videoModal = $("#videoModal");
  var videoClose = $("#videoClose");

  function openModal() {
    if (!videoModal) { return; }
    videoModal.hidden = false;
    if (videoClose) { videoClose.focus(); }
  }
  function closeModal() {
    if (!videoModal) { return; }
    videoModal.hidden = true;
    if (videoBtn) { videoBtn.focus(); }
  }

  if (videoBtn)   { videoBtn.addEventListener("click", openModal); }
  if (videoClose) { videoClose.addEventListener("click", closeModal); }
  if (videoModal) {
    videoModal.addEventListener("click", function (event) {
      if (event.target === videoModal) { closeModal(); }
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && videoModal && !videoModal.hidden) { closeModal(); }
  });

  /* ======================================================================
     11. Back to top
     ====================================================================== */

  var backTop = $("#backTop");
  if (backTop) {
    backTop.addEventListener("click", function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

})();

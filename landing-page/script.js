/* ==========================================================================
   Breakthrough Author Live — small scripts
   1. reveal things as you scroll      4. sticky bar + progress line
   2. numbers that count up            5. video pop-up
   3. FAQ that opens and closes        6. back to top
   ========================================================================== */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------- 1 + 2. reveal & count */

  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "";

    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }

    var start = null;
    var DURATION = 1200;

    function step(now) {
      if (start === null) { start = now; }
      var progress = Math.min((now - start) / DURATION, 1);
      // ease out, so it slows down at the end
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) { requestAnimationFrame(step); }
    }

    requestAnimationFrame(step);
  }

  var revealItems = document.querySelectorAll("[data-reveal]");
  var counters = document.querySelectorAll("[data-count]");

  if (!("IntersectionObserver" in window)) {
    // very old browser: just show everything, no animation
    revealItems.forEach(function (el) { el.classList.add("is-visible"); });
    counters.forEach(function (el) { countUp(el); });
  } else {
    var showObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        entry.target.classList.add("is-visible");
        showObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -60px 0px", threshold: 0.1 });

    revealItems.forEach(function (el) { showObserver.observe(el); });

    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        countUp(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) { countObserver.observe(el); });
  }

  /* ------------------------------------------------------ 3. FAQ accordion */

  var questions = document.querySelectorAll(".faq__q");

  questions.forEach(function (button) {
    button.addEventListener("click", function () {
      var isOpen = button.getAttribute("aria-expanded") === "true";

      // close every answer first
      questions.forEach(function (other) {
        other.setAttribute("aria-expanded", "false");
        var panel = document.getElementById(other.getAttribute("aria-controls"));
        if (panel) { panel.hidden = true; }
      });

      // then open this one, unless it was already open
      if (!isOpen) {
        button.setAttribute("aria-expanded", "true");
        var myPanel = document.getElementById(button.getAttribute("aria-controls"));
        if (myPanel) { myPanel.hidden = false; }
      }
    });
  });

  /* --------------------------------------------- 4. sticky bar + progress */

  var topbar = document.getElementById("topbar");
  var progressBar = document.getElementById("progressBar");
  var hero = document.querySelector(".hero");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;

    if (topbar && hero) {
      topbar.classList.toggle("is-stuck", y > hero.offsetHeight - 80);
    }

    if (progressBar) {
      var full = document.documentElement.scrollHeight - window.innerHeight;
      var pct = full > 0 ? (y / full) * 100 : 0;
      progressBar.style.width = Math.min(pct, 100) + "%";
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ------------------------------------------------------- 5. video pop-up */

  var videoBtn = document.getElementById("videoBtn");
  var videoModal = document.getElementById("videoModal");
  var videoClose = document.getElementById("videoClose");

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

  if (videoBtn) { videoBtn.addEventListener("click", openModal); }
  if (videoClose) { videoClose.addEventListener("click", closeModal); }

  if (videoModal) {
    videoModal.addEventListener("click", function (event) {
      if (event.target === videoModal) { closeModal(); }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && videoModal && !videoModal.hidden) { closeModal(); }
  });

  /* ------------------------------------------------------- 6. back to top */

  var backTop = document.getElementById("backTop");
  if (backTop) {
    backTop.addEventListener("click", function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

})();

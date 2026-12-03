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
      var eased = 1 - Math.pow(1 - p, 3);          // slows down at the end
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
     2. The sticky bar at the top, and the line that shows how far you are
     ====================================================================== */

  var topbar = $("#topbar");
  var progressBar = $("#progressBar");
  var hero = $("#hero");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;

    if (topbar && hero) {
      topbar.classList.toggle("is-stuck", y > hero.offsetHeight - 90);
    }
    if (progressBar) {
      var full = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = (full > 0 ? Math.min((y / full) * 100, 100) : 0) + "%";
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ======================================================================
     3. "Sound Familiar?" — tick the boxes, watch the dial fill up
     ====================================================================== */

  var painButtons = $$(".pain__item");
  var scoreNum  = $("#scoreNum");
  var scoreRing = $("#scoreRing");
  var scoreMsg  = $("#scoreMsg");
  var scoreboard = $("#scoreboard");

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
    if (!scoreNum) { return; }
    var ticked = painButtons.filter(function (b) {
      return b.getAttribute("aria-pressed") === "true";
    }).length;

    scoreNum.textContent = ticked;
    if (scoreRing) { scoreRing.style.setProperty("--p", (ticked / painButtons.length) * 100); }
    if (scoreMsg)  { scoreMsg.textContent = MESSAGES[ticked] || MESSAGES[0]; }

    if (scoreboard && ticked === painButtons.length && !scoreboard.classList.contains("is-full")) {
      scoreboard.classList.add("is-full");
      if (!reduceMotion) { burst(scoreboard, 26); }
    }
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
     4. Case studies — click a name to switch
     ====================================================================== */

  var tabButtons = $$(".tabs__btn");

  tabButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      tabButtons.forEach(function (other) {
        var panel = document.getElementById(other.getAttribute("aria-controls"));
        var on = other === button;
        other.classList.toggle("is-active", on);
        other.setAttribute("aria-selected", on ? "true" : "false");
        if (panel) {
          panel.classList.toggle("is-active", on);
          panel.hidden = !on;
        }
      });
    });
  });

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

  var bonuses   = $$(".bonus");
  var stackBar  = $("#stackBar");
  var stackTotal = $("#stackTotal");
  var stackAll  = $("#stackAll");

  function refreshStack() {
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
      if (!allOn && !reduceMotion) { burst(stackAll, 22); }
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
     9. Little touches: light follows the mouse, buttons lean in, cards tilt
     ====================================================================== */

  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {

    // a soft light that follows the mouse across the hero
    var heroGlow = $("#heroGlow");
    if (hero && heroGlow) {
      hero.addEventListener("mousemove", function (event) {
        var box = hero.getBoundingClientRect();
        heroGlow.style.setProperty("--mx", ((event.clientX - box.left) / box.width) * 100 + "%");
        heroGlow.style.setProperty("--my", ((event.clientY - box.top) / box.height) * 100 + "%");
      });
    }

    // buttons lean a little towards the mouse
    $$("[data-magnet]").forEach(function (button) {
      button.addEventListener("mousemove", function (event) {
        var box = button.getBoundingClientRect();
        var dx = (event.clientX - (box.left + box.width / 2)) / (box.width / 2);
        var dy = (event.clientY - (box.top + box.height / 2)) / (box.height / 2);
        button.style.setProperty("--tx", (dx * 7).toFixed(1) + "px");
        button.style.setProperty("--ty", (dy * 5).toFixed(1) + "px");
      });
      button.addEventListener("mouseleave", function () {
        button.style.setProperty("--tx", "0px");
        button.style.setProperty("--ty", "0px");
      });
    });

    // cards tilt in 3D
    $$(".tilt").forEach(function (card) {
      card.addEventListener("mousemove", function (event) {
        var box = card.getBoundingClientRect();
        var dx = (event.clientX - (box.left + box.width / 2)) / (box.width / 2);
        var dy = (event.clientY - (box.top + box.height / 2)) / (box.height / 2);
        card.style.setProperty("--ry", (dx * 7).toFixed(2) + "deg");
        card.style.setProperty("--rx", (-dy * 7).toFixed(2) + "deg");
      });
      card.addEventListener("mouseleave", function () {
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--rx", "0deg");
      });
    });
  }

  /* ======================================================================
     10. Video pop-up
     ====================================================================== */

  var videoBtn = $("#videoBtn");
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

  /* ======================================================================
     12. Confetti — a small burst when someone clicks Join
     ====================================================================== */

  var canvas = null, ctx = null, bits = [], running = false;
  var COLOURS = ["#FFC93C", "#FF9F1C", "#FF3D7F", "#7B5CFF", "#2EE6D6", "#FFFFFF"];

  function makeCanvas() {
    if (canvas) { return; }
    canvas = document.createElement("canvas");
    canvas.className = "confetti";
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    window.addEventListener("resize", sizeCanvas);
    sizeCanvas();
  }

  function sizeCanvas() {
    if (!canvas) { return; }
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function burst(fromEl, amount) {
    if (reduceMotion) { return; }
    makeCanvas();
    sizeCanvas();

    var box = fromEl.getBoundingClientRect();
    var x = box.left + box.width / 2;
    var y = box.top + box.height / 2;

    for (var i = 0; i < amount; i++) {
      var angle = (Math.PI * 2 * i) / amount + Math.random() * 0.5;
      var speed = 4 + Math.random() * 7;
      bits.push({
        x: x, y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        w: 5 + Math.random() * 7,
        h: 8 + Math.random() * 9,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        life: 1,
        colour: COLOURS[(Math.random() * COLOURS.length) | 0]
      });
    }

    if (!running) { running = true; requestAnimationFrame(draw); }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    bits = bits.filter(function (b) { return b.life > 0; });

    bits.forEach(function (b) {
      b.vy += 0.28;          // gravity
      b.vx *= 0.99;
      b.x += b.vx;
      b.y += b.vy;
      b.rot += b.vr;
      b.life -= 0.012;

      ctx.save();
      ctx.globalAlpha = Math.max(b.life, 0);
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.fillStyle = b.colour;
      ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore();
    });

    if (bits.length) {
      requestAnimationFrame(draw);
    } else {
      running = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  $$("[data-confetti]").forEach(function (button) {
    button.addEventListener("click", function () { burst(button, 40); });
  });

})();

/* ============ FLASHH AI — INTERACTIONS & MICROINTERACTIONS ============ */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Navbar scroll state ---------- */
  var nav = document.getElementById("nav");
  function onScrollNav() {
    if (!nav) return;
    if (window.scrollY > 24) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById("menu-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("open");
        toggle.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  var revealEls = document.querySelectorAll(".reveal, .reveal-stagger");
  if ("IntersectionObserver" in window && !prefersReduced) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach(function (el, i) {
      if (el.classList.contains("reveal-stagger")) {
        el.style.transitionDelay = Math.min(i % 6, 5) * 70 + "ms";
      }
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Hero console: typewriter + flow build ---------- */
  var aiMsg = document.querySelector('.msg.ai[data-cursor="true"]');
  var flow = document.getElementById("flow");
  var started = false;

  function typeMessage(el, text, speed, done) {
    var i = 0;
    el.textContent = "";
    (function tick() {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        i++;
        setTimeout(tick, speed);
      } else {
        if (done) done();
      }
    })();
  }

  function animateFlow() {
    if (!flow) return;
    var nodes = flow.querySelectorAll(".node");
    nodes.forEach(function (n, idx) {
      setTimeout(function () {
        n.setAttribute("data-in", "true");
        n.classList.add("done");
      }, 350 + idx * 520);
    });
  }

  function startConsole() {
    if (started) return;
    started = true;
    if (aiMsg && !prefersReduced) {
      var text = aiMsg.textContent.trim();
      typeMessage(aiMsg, text, 16, function () {
        setTimeout(animateFlow, 500);
      });
    } else if (aiMsg) {
      animateFlow();
    }
  }

  var consoleEl = document.getElementById("flashh-console");
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            startConsole();
            cio.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    if (consoleEl) cio.observe(consoleEl);
  } else if (consoleEl) {
    startConsole();
  }

  /* ---------- Parallax tilt on console (mouse only, desktop) ---------- */
  if (consoleEl && !prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    var card = consoleEl.querySelector(".console");
    if (card) {
      var raf = null;
      consoleEl.addEventListener("mousemove", function (e) {
        var rect = consoleEl.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          card.style.transform =
            "perspective(1200px) rotateX(" + (-py * 4) + "deg) rotateY(" + (px * 4) + "deg) translateY(-4px)";
        });
      });
      consoleEl.addEventListener("mouseleave", function () {
        if (raf) cancelAnimationFrame(raf);
        card.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg)";
      });
    }
  }

  /* ---------- Ambient parallax for orbs ---------- */
  var orbs = document.querySelectorAll(".orb");
  if (orbs.length && !prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("mousemove", function (e) {
      var x = (e.clientX / window.innerWidth - 0.5) * 2;
      var y = (e.clientY / window.innerHeight - 0.5) * 2;
      orbs.forEach(function (orb, i) {
        var depth = (i + 1) * 12;
        orb.style.translate = x * depth + "px " + y * depth + "px";
      });
    }, { passive: true });
  }

  /* ---------- Form handlers (demo — replace action URL for prod) ---------- */
  function wireForm(id) {
    var form = document.getElementById(id);
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input[type='email']");
      if (!input || !input.value.trim()) return;
      var btn = form.querySelector("button");
      var original = btn ? btn.textContent : "";
      if (btn) { btn.textContent = "You're in! \u2713"; btn.style.pointerEvents = "none"; }
      input.value = "";
      if (btn) {
        setTimeout(function () {
          btn.textContent = original;
          btn.style.pointerEvents = "";
        }, 3200);
      }
    });
  }
  wireForm("hero-email");
  wireForm("cta-form");

  /* ---------- FAQ: close others when one opens ---------- */
  var faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (item.open) {
        faqItems.forEach(function (other) {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Active nav link on scroll ---------- */
  var sections = document.querySelectorAll("main section[id]");
  var navAnchors = document.querySelectorAll(".nav-links a");
  if ("IntersectionObserver" in window && sections.length) {
    var sio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navAnchors.forEach(function (a) {
              var target = a.getAttribute("href").replace("#", "");
              a.style.color = target === entry.target.id ? "var(--text)" : "";
              a.style.background = target === entry.target.id ? "var(--surface)" : "";
            });
          }
        });
      },
      { threshold: 0.4 }
    );
    sections.forEach(function (s) { sio.observe(s); });
  }
})();

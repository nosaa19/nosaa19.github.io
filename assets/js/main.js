(function () {
  "use strict";

  var root = document.documentElement;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function each(selector, fn) {
    document.querySelectorAll(selector).forEach(fn);
  }

  /* Theme. The saved value is applied in header.html, before first paint. */
  function syncToggles() {
    var dark = root.getAttribute("data-theme") !== "light";
    each("[data-theme-toggle]", function (toggle) {
      toggle.setAttribute("aria-checked", String(dark));
    });
  }
  each("[data-theme-toggle]", function (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
      syncToggles();
    });
  });
  syncToggles();

  /* Mobile drawer */
  var drawer = document.getElementById("drawer");
  var opener = document.querySelector("[data-drawer-open]");

  function setDrawer(open) {
    root.classList.toggle("drawer-open", open);
    drawer.inert = !open;
    opener.setAttribute("aria-expanded", String(open));
    if (open) drawer.querySelector("[data-drawer-close]").focus();
  }
  function closeDrawer() {
    if (!root.classList.contains("drawer-open")) return;
    setDrawer(false);
    opener.focus({ preventScroll: true });
  }
  opener.addEventListener("click", function () { setDrawer(true); });
  each("[data-drawer-close]", function (el) { el.addEventListener("click", closeDrawer); });
  drawer.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { setDrawer(false); });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeDrawer();
  });
  window.matchMedia("(min-width: 861px)").addEventListener("change", function (query) {
    if (query.matches) setDrawer(false);
  });

  /* Service cards: collapsible on small screens */
  each("[data-expandable]", function (card) {
    var button = card.querySelector("button");
    button.addEventListener("click", function () {
      var expanded = card.classList.toggle("is-expanded");
      button.setAttribute("aria-expanded", String(expanded));
    });
  });

  /* Fade sections in as they scroll into view */
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    each(".reveal", function (el) { observer.observe(el); });
  } else {
    each(".reveal", function (el) { el.classList.add("is-visible"); });
  }

  /* Back to top */
  var toTop = document.querySelector(".to-top");
  function onScroll() { toTop.classList.toggle("is-visible", window.scrollY > 600); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (reducedMotion) return;

  /* Hero tagline: type a word, hold, erase, next */
  var word = document.querySelector(".hero__word");
  if (word) {
    var words = word.dataset.words.split("|");
    var index = 0;
    var length = words[0].length;
    var erasing = true;

    var type = function () {
      length += erasing ? -1 : 1;
      word.textContent = words[index].slice(0, length);
      var delay = erasing ? 35 : 70;
      if (erasing && length === 0) {
        erasing = false;
        index = (index + 1) % words.length;
        delay = 300;
      } else if (!erasing && length === words[index].length) {
        erasing = true;
        delay = 2200;
      }
      setTimeout(type, delay);
    };
    if (words.length > 1) {
      word.classList.add("is-typing");
      setTimeout(type, 2200);
    }
  }

  /* Drifting dots that shy away from the pointer */
  var canvas = document.querySelector(".dots");
  var context = canvas.getContext("2d");
  var colors = ["#42b883", "#35a0a0", "#e8833a", "#e2574c", "#4a6fa5"];
  var pointer = { x: -999, y: -999 };
  var dots = [];
  var width, height;

  function resize() {
    var ratio = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function draw() {
    context.clearRect(0, 0, width, height);
    dots.forEach(function (dot) {
      var dx = dot.x - pointer.x;
      var dy = dot.y - pointer.y;
      var distance = Math.sqrt(dx * dx + dy * dy) || 1;
      if (distance < 120) {
        dot.x += (dx / distance) * 2;
        dot.y += (dy / distance) * 2;
      }
      // Wrap around the edges
      dot.x = (dot.x + dot.vx + width) % width;
      dot.y = (dot.y + dot.vy + height) % height;
      context.beginPath();
      context.arc(dot.x, dot.y, 5, 0, Math.PI * 2);
      context.fillStyle = dot.color;
      context.fill();
    });
    requestAnimationFrame(draw);
  }

  resize();
  for (var i = 0, count = width < 768 ? 6 : 12; i < count; i++) {
    dots.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      color: colors[i % colors.length]
    });
  }
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", function (event) {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }, { passive: true });
  draw();
})();

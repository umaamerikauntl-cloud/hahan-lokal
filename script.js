// Restaurante hahan lokal: page behaviour
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  // Footer year
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Round photos: show the image when it loads, keep the text label when it is missing
  document.querySelectorAll(".plate img").forEach(function (img) {
    var plate = img.closest(".plate");
    function ok() { plate.classList.add("is-loaded"); }
    function fail() { plate.classList.add("is-missing"); }
    if (img.complete) { img.naturalWidth ? ok() : fail(); }
    img.addEventListener("load", ok);
    img.addEventListener("error", fail);
  });

  // Mobile menu
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { setMenu(false); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); }
  });

  // Header shadow on scroll
  var header = document.querySelector(".site-header");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Highlight the nav link for the section in view, and reveal sections
  var links = document.querySelectorAll('.site-nav ul a[href^="#"]');
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (l) {
          l.classList.toggle("is-active", l.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["about", "products", "why", "contact"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });

    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); reveal.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { reveal.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Product filter
  var filters = document.querySelectorAll(".filter");
  var cards = document.querySelectorAll("#product-grid .card");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cat = btn.dataset.filter;
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      cards.forEach(function (card) {
        var show = cat === "all" || card.dataset.category === cat;
        card.classList.toggle("is-hidden", !show);
        if (show) card.classList.add("is-visible");
      });
    });
  });

  // Add to order: count items and show a short note
  var toast = document.getElementById("cart-toast");
  var order = [];
  var toastTimer;
  document.querySelectorAll(".add-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      order.push(btn.dataset.name);
      toast.textContent = btn.dataset.name + " added. " + order.length + (order.length === 1 ? " item" : " items") + " in your order.";
      toast.classList.add("is-visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toast.classList.remove("is-visible"); }, 2600);

      // Put the order list into the contact form message
      var msg = document.getElementById("message");
      var counts = {};
      order.forEach(function (n) { counts[n] = (counts[n] || 0) + 1; });
      msg.value = "My order:\n" + Object.keys(counts).map(function (n) { return "- " + counts[n] + " x " + n; }).join("\n");
    });
  });

  // Contact form validation (no server is connected yet)
  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");
  function check(field) {
    var input = field.querySelector("input, textarea");
    var err = field.querySelector(".field-error");
    var msg = "";
    if (!input.value.trim()) msg = "Please fill this in.";
    else if (input.name === "contact" && !/^(\+?[\d\s-]{7,}|[^\s@]+@[^\s@]+\.[^\s@]+)$/.test(input.value.trim())) {
      msg = "Enter a phone number or an email address.";
    }
    err.textContent = msg;
    field.classList.toggle("has-error", !!msg);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }
  form.querySelectorAll(".field").forEach(function (field) {
    field.querySelector("input, textarea").addEventListener("blur", function () { check(field); });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var fields = Array.prototype.slice.call(form.querySelectorAll(".field"));
    var valid = fields.map(check).every(Boolean);
    if (!valid) {
      status.textContent = "";
      form.querySelector(".has-error input, .has-error textarea").focus();
      return;
    }
    status.textContent = "Thanks, " + document.getElementById("name").value.trim() + ". We will contact you today.";
    form.reset();
    order = [];
  });
})();

/* Shared behaviour for every page. Settings live in config.js. */
(function () {
  var S = window.SITE || {};

  // Format a price, e.g. 15000 -> "₦15,000"
  window.formatPrice = function (amount) {
    return (S.currencySymbol || "") + Number(amount).toLocaleString("en-US");
  };

  window.findPlan = function (id) {
    var plans = S.plans || [];
    for (var i = 0; i < plans.length; i++) if (plans[i].id === id) return plans[i];
    for (var j = 0; j < plans.length; j++) if (plans[j].popular) return plans[j];
    return plans[0];
  };

  window.escapeHTML = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  var CHECK = '<svg class="i" aria-hidden="true"><use href="#i-check-circle"/></svg>';

  document.addEventListener("DOMContentLoaded", function () {
    // Brand name and links from config
    document.querySelectorAll("[data-brand]").forEach(function (el) { el.textContent = S.brand; });
    var links = {
      youtube: S.youtube,
      whatsapp: "https://wa.me/" + S.whatsappNumber,
      whatsappGroup: S.whatsappGroupLink,
      email: "mailto:" + S.email
    };
    document.querySelectorAll("[data-link]").forEach(function (el) {
      var url = links[el.getAttribute("data-link")];
      if (url) el.href = url;
      if (/^https?:/.test(url || "")) { el.target = "_blank"; el.rel = "noopener"; }
    });
    document.querySelectorAll("[data-email]").forEach(function (el) { el.textContent = S.email; });
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

    // Pricing cards (index page)
    var grid = document.getElementById("pricing-grid");
    if (grid && S.plans) {
      grid.innerHTML = S.plans.map(function (p) {
        return (
          '<article class="plan reveal' + (p.popular ? " popular" : "") + '">' +
            (p.popular ? '<span class="tag">Most popular</span>' : "") +
            "<h3>" + escapeHTML(p.name) + "</h3>" +
            '<p class="tagline">' + escapeHTML(p.tagline) + "</p>" +
            '<div class="price">' + formatPrice(p.price) + " <small>one-time</small></div>" +
            "<ul>" + p.features.map(function (f) { return "<li>" + CHECK + "<span>" + escapeHTML(f) + "</span></li>"; }).join("") + "</ul>" +
            '<a class="btn ' + (p.popular ? "btn-primary" : "btn-outline") + ' btn-block" href="checkout.html?plan=' + encodeURIComponent(p.id) + '">Get ' + escapeHTML(p.name) + "</a>" +
          "</article>"
        );
      }).join("");
    }

    // Sticky nav border + mobile menu
    var nav = document.querySelector(".nav");
    if (nav) {
      var onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 8); };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      var btn = nav.querySelector(".menu-btn");
      if (btn) {
        btn.addEventListener("click", function () {
          var open = nav.classList.toggle("open");
          btn.setAttribute("aria-expanded", open ? "true" : "false");
        });
        nav.querySelectorAll(".nav-links a").forEach(function (a) {
          a.addEventListener("click", function () { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); });
        });
      }
    }

    // Fade-in on scroll
    var items = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      }, { threshold: 0.12 });
      items.forEach(function (el) { io.observe(el); });
    } else {
      items.forEach(function (el) { el.classList.add("in"); });
    }
  });
})();

/* Merit Button — site JS */
document.addEventListener('DOMContentLoaded', function () {
  // mobile menu
  var hamb = document.querySelector('.hamb');
  var menu = document.querySelector('nav.menu');
  if (hamb && menu) {
    hamb.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      hamb.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // mark current nav item
  var path = location.pathname.replace(/\/index\.html$/, '/');
  document.querySelectorAll('nav.menu a').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href && href !== '/' && path.indexOf(href.replace(/\.html$/, '')) === 0) {
      a.setAttribute('aria-current', 'page');
    } else if (href === '/' && (path === '/' || path === '/index.html')) {
      a.setAttribute('aria-current', 'page');
    }
  });

  // inquiry form: AJAX submit to Formspree (replace YOUR_FORM_ID in HTML action)
  document.querySelectorAll('form.inq, form.mini-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      var action = form.getAttribute('action') || '';
      if (action.indexOf('YOUR_FORM_ID') !== -1) {
        // not configured yet — fall back to mailto so inquiries are never lost
        e.preventDefault();
        var data = new FormData(form);
        var body = '';
        data.forEach(function (v, k) { body += k + ': ' + v + '\n'; });
        location.href = 'mailto:' + (form.dataset.email || 'maggie@merittrims.com') +
          '?subject=' + encodeURIComponent('Inquiry from website') +
          '&body=' + encodeURIComponent(body);
        return;
      }
      e.preventDefault();
      var btn = form.querySelector('button[type=submit]');
      var orig = btn.textContent;
      btn.textContent = 'Sending…'; btn.disabled = true;
      fetch(action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      }).then(function (r) {
        if (r.ok) {
          form.innerHTML = '<h3>Inquiry received ✓</h3><p>Thank you. Our sales team will reply within 12 hours (usually much faster). Please also check your spam folder for our reply from maggie@merittrims.com.</p>';
        } else { throw new Error('failed'); }
      }).catch(function () {
        btn.textContent = orig; btn.disabled = false;
        alert('Could not send right now. Please email us directly: maggie@merittrims.com');
      });
    });
  });

  // current year in footer
  document.querySelectorAll('.year').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
});


/* ===== Premium v2 interactions ===== */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // header scrolled state
  var hd = document.querySelector("header.site");
  if (hd) {
    var onScroll = function () { hd.classList.toggle("scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  // scroll reveal — only hide elements once we know JS+observer will reveal them
  var targets = document.querySelectorAll(".card, .section-head, .steps > div, .rail-box, details.faq, .prose > h2");
  if ("IntersectionObserver" in window && !reduce && targets.length) {
    document.documentElement.classList.add("js-reveal");
    targets.forEach(function (el, i) {
      el.classList.add("reveal");
      el.style.transitionDelay = Math.min((i % 6) * 70, 350) + "ms";
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (el) { io.observe(el); });
    // failsafe: if anything is still hidden after 3.5s (e.g. tall page, no scroll), reveal it
    setTimeout(function () { targets.forEach(function (el) { el.classList.add("in"); }); }, 3500);
  }

  // hero stat count-up
  var stats = document.querySelectorAll(".spec-strip b, .trust-stat b");
  if (stats.length && !reduce && "IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, raw = el.textContent.trim(),
            m = raw.match(/^(\d+)(.*)$/);
        if (m) {
          var end = +m[1], suf = m[2], t0 = null;
          var step = function (ts) {
            if (!t0) t0 = ts;
            var p = Math.min((ts - t0) / 1100, 1);
            el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf;
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
        so.unobserve(el);
      });
    }, { threshold: 0.6 });
    stats.forEach(function (el) { so.observe(el); });
  }
})();


/* ===== Premium v3: conversion & motion ===== */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* scroll progress hairline */
  var prog = document.createElement("div");
  prog.className = "scroll-progress";
  document.body.appendChild(prog);
  var onScrollP = function () {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    prog.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  };
  window.addEventListener("scroll", onScrollP, { passive: true }); onScrollP();

  /* hero parallax: cluster image drifts subtly with cursor */
  var stage = document.querySelector(".cluster-wrap");
  if (stage && !reduce && matchMedia("(pointer:fine)").matches) {
    var hero = document.querySelector(".hero");
    var cluster = stage.querySelector(".cluster");
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      var dx = (e.clientX - r.left) / r.width - 0.5,
          dy = (e.clientY - r.top) / r.height - 0.5;
      if (cluster) cluster.style.transform = "translate(" + dx * 14 + "px," + dy * 14 + "px)";
    });
    hero.addEventListener("mouseleave", function () {
      if (cluster) cluster.style.transform = "";
    });
  }
})();

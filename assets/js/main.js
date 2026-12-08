/* ==========================================================================
   Fourche Maline Energy Ltd — site behaviour (vanilla JS, no dependencies)
   ========================================================================== */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Header: scroll state, mobile menu, dropdowns ---------- */
  function initHeader() {
    var header = $('.site-header');
    if (!header) return;

    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
      var top = $('.to-top');
      if (top) top.classList.toggle('is-visible', window.scrollY > 700);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var toggle = $('.nav__toggle', header);
    if (toggle) {
      toggle.addEventListener('click', function () {
        var open = header.classList.toggle('menu-open');
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      });
    }

    var items = $$('.nav__item', header);
    var closeAll = function (except) {
      items.forEach(function (it) {
        if (it === except) return;
        it.classList.remove('is-open');
        var b = $('.nav__link', it);
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    };
    items.forEach(function (item) {
      var btn = $('.nav__link', item);
      var timer;
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = !item.classList.contains('is-open');
        closeAll(item);
        item.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
      if (window.matchMedia('(hover: hover)').matches) {
        item.addEventListener('mouseenter', function () { clearTimeout(timer); closeAll(item); item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); });
        item.addEventListener('mouseleave', function () { timer = setTimeout(function () { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }, 160); });
      }
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.nav__item')) closeAll(); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      closeAll();
      if (header.classList.contains('menu-open')) { header.classList.remove('menu-open'); if (toggle) { toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); } }
    });
    // close the mobile menu when the screen grows past the breakpoint
    window.addEventListener('resize', function () { if (window.innerWidth > 1040) header.classList.remove('menu-open'); });
  }

  /* ---------- Back to top ---------- */
  function initToTop() {
    var btn = $('.to-top');
    if (!btn) return;
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
  }

  /* ---------- Images: fade in when loaded ---------- */
  function initImages() {
    $$('.media img').forEach(function (img) {
      var done = function () { img.classList.add('is-loaded'); };
      if (img.complete && img.naturalWidth) done();
      else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
    });
  }

  /* ---------- Reveal on scroll (sections, buttons, form fields) ---------- */
  function initReveal() {
    // Buttons outside the header and slider animate in as their section arrives
    $$('main .btn, main .cat-nav a, .footer-cta .btn').forEach(function (b) {
      if (b.closest('.cf-card') || b.closest('.hero')) return;
      b.classList.add('reveal-btn');
    });
    // Form fields slide in one after another
    $$('main form .field, main form .btn').forEach(function (f, i) {
      f.classList.remove('reveal-btn');
      f.classList.add('reveal-field');
      f.style.setProperty('--d', (i * 0.07).toFixed(2) + 's');
    });
    // Children of [data-stagger] get increasing delays
    $$('[data-stagger]').forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.classList.add('reveal');
        child.style.setProperty('--d', (i * 0.09).toFixed(2) + 's');
      });
    });

    var targets = $$('.reveal, .reveal-btn, .reveal-field');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      targets.forEach(function (t) { t.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach(function (t) { io.observe(t); });
  }

  /* ---------- Home: rotating hero phrase ---------- */
  function initPhrase() {
    var el = $('[data-phrases]');
    if (!el || reduceMotion) return;
    var phrases;
    try { phrases = JSON.parse(el.getAttribute('data-phrases')); } catch (e) { return; }
    var i = 0;
    setInterval(function () {
      i = (i + 1) % phrases.length;
      el.classList.remove('is-swapping');
      void el.offsetWidth; // restart animation
      el.textContent = phrases[i];
      el.classList.add('is-swapping');
    }, 3000);
  }

  /* ---------- Home: coverflow slider (drag, swipe, arrows, dots, keys, autoplay) ---------- */
  function initCoverflow() {
    var stage = $('.coverflow');
    if (!stage) return;
    var cards = $$('.cf-card', stage);
    var n = cards.length;
    var dotsWrap = $('.cf-dots');
    var active = 0, dragFrac = 0, paused = false, drag = null, justDragged = false;

    var dots = cards.map(function (card, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Show ' + ($('h3', card) ? $('h3', card).textContent : 'slide ' + (i + 1)));
      b.addEventListener('click', function () { go(i); });
      dotsWrap && dotsWrap.appendChild(b);
      return b;
    });

    function layout() {
      var step = window.innerWidth < 700 ? 0.92 : 0.82;
      cards.forEach(function (card, i) {
        var off = ((i - active) % n + n) % n;
        if (off > n / 2) off -= n;
        var isCenter = off === 0;
        off += dragFrac;
        var a = Math.abs(off);
        card.style.transform = 'translateX(calc(-50% + ' + (off * step * 100) + '%)) rotateY(' + (-off * 12) + 'deg) scale(' + (1 - Math.min(a, 3) * 0.1) + ')';
        card.style.zIndex = String(Math.round(10 - a));
        card.style.opacity = String(Math.max(0, Math.min(1, 2.6 - a)));
        card.style.filter = 'brightness(' + (1 - Math.min(a, 3) * 0.15) + ')';
        card.style.pointerEvents = a > 2 ? 'none' : 'auto';
        card.classList.toggle('is-center', isCenter);
        card.setAttribute('aria-hidden', String(!isCenter));
        $$('a, button', card).forEach(function (el) { el.tabIndex = isCenter ? 0 : -1; });
      });
      dots.forEach(function (d, i) { d.setAttribute('aria-current', String(i === active)); });
    }
    function go(i) { active = ((i % n) + n) % n; layout(); }

    var prev = $('[data-cf-prev]'), next = $('[data-cf-next]');
    prev && prev.addEventListener('click', function () { go(active - 1); });
    next && next.addEventListener('click', function () { go(active + 1); });

    // Clicking a side card brings it to the centre instead of following its link
    cards.forEach(function (card, i) {
      card.addEventListener('click', function (e) {
        if (justDragged) { e.preventDefault(); e.stopPropagation(); return; }
        if (i !== active) { e.preventDefault(); go(i); }
      });
    });

    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
    });

    stage.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      drag = { x: e.clientX, t: Date.now(), w: cards[0].offsetWidth * 0.82, moved: false, id: e.pointerId };
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 6) return;
      if (!drag.moved) { drag.moved = true; try { stage.setPointerCapture(drag.id); } catch (_) {} stage.classList.add('is-dragging'); }
      dragFrac = Math.max(-2.5, Math.min(2.5, dx / drag.w));
      layout();
    });
    var end = function (e) {
      if (!drag) return;
      var d = drag; drag = null;
      stage.classList.remove('is-dragging');
      if (!d.moved) return;
      var dx = e.clientX - d.x, v = dx / Math.max(1, Date.now() - d.t);
      var steps = Math.round(dx / d.w);
      if (steps === 0 && (Math.abs(dx) > 40 || Math.abs(v) > 0.4)) steps = dx < 0 ? -1 : 1;
      dragFrac = 0;
      justDragged = true; setTimeout(function () { justDragged = false; }, 60);
      go(active - steps);
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);

    // Autoplay — pauses on hover, focus, or when the tab is hidden
    ['mouseenter', 'focusin'].forEach(function (ev) { stage.addEventListener(ev, function () { paused = true; }); });
    ['mouseleave', 'focusout'].forEach(function (ev) { stage.addEventListener(ev, function () { paused = false; }); });
    if (!reduceMotion) {
      setInterval(function () { if (!paused && !drag && !document.hidden) go(active + 1); }, 4000);
    }
    window.addEventListener('resize', layout);
    layout();
  }

  /* ---------- Accordion (About values) ---------- */
  function initAccordion() {
    $$('.accordion').forEach(function (acc) {
      var items = $$('.acc', acc);
      items.forEach(function (item) {
        var btn = $('.acc__btn', item);
        btn.addEventListener('click', function () {
          var open = !item.classList.contains('is-open');
          items.forEach(function (o) { o.classList.remove('is-open'); $('.acc__btn', o).setAttribute('aria-expanded', 'false'); });
          item.classList.toggle('is-open', open);
          btn.setAttribute('aria-expanded', String(open));
        });
      });
    });
  }

  /* ---------- Forms: digits-only phone, validation, warning, email hand-off ---------- */
  var emailRule = function (v) { return !v.trim() ? 'Please enter your email address.' : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address, like name@company.com.'); };
  var phoneRule = function (v) { return !v ? 'Please enter your phone number.' : (/^\d{10}$/.test(v) ? '' : 'Phone number must be exactly 10 digits (you entered ' + v.length + ').'); };
  var nameRule = function (v) { return v.trim().length >= 2 ? '' : 'Please enter your full name.'; };

  // Phone fields: numbers only, never more than 10. Single typed letters are blocked outright;
  // pasted text keeps its digits and drops everything else.
  function digitsOnly(input, counter) {
    function updateCount() { if (counter) counter.textContent = input.value.length + '/10 digits'; }
    input.addEventListener('beforeinput', function (e) {
      if (e.inputType === 'insertText' && e.data && e.data.length === 1 && /\D/.test(e.data)) e.preventDefault();
    });
    input.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length === 1 && /\D/.test(e.key)) e.preventDefault();
    });
    input.addEventListener('input', function () {
      var clean = input.value.replace(/\D/g, '').slice(0, 10);
      if (clean !== input.value) input.value = clean;
      updateCount();
    });
    updateCount();
  }

  /* ---------- Form delivery (Web3Forms, https://web3forms.com) ----------
     Paste the access key for each inbox below. Keys are public by design.
     Leave a key empty and that form falls back to opening the visitor's email app. */
  var FORM_KEYS = {
    ticketing: '',   // key created with ticketing@fourche-maline.com
    procurement: ''  // key created with procurement@fourche-maline.com (optional; uses ticketing if empty)
  };

  function setupForm(form, rules, send) {
    var alertBox = $('.form-alert--error', form);
    var alertText = $('.form-alert--error [data-alert-text]', form);
    var success = $('.form-alert--success', form);
    $$('input[data-digits]', form).forEach(function (input) {
      digitsOnly(input, document.getElementById(input.getAttribute('data-digits')));
    });

    function check(name) {
      var input = form.elements[name];
      var field = input.closest('.field');
      var msg = rules[name](input.value);
      field.classList.toggle('has-error', !!msg);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      var err = $('.field__error span', field);
      if (err) err.textContent = msg;
      return !msg;
    }

    Object.keys(rules).forEach(function (name) {
      var input = form.elements[name];
      input.addEventListener('blur', function () { if (input.value) check(name); });
      input.addEventListener('input', function () { if (input.closest('.field').classList.contains('has-error')) check(name); });
      input.addEventListener('change', function () { if (input.closest('.field').classList.contains('has-error')) check(name); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      success.classList.remove('is-visible');
      var names = Object.keys(rules);
      var bad = names.filter(function (n) { return !check(n); });
      var empty = names.filter(function (n) { return form.elements[n].required && !form.elements[n].value.trim(); });

      if (bad.length) {
        alertText.textContent = empty.length
          ? 'Please fill in all required fields before sending. ' + empty.length + ' field' + (empty.length > 1 ? 's are' : ' is') + ' still empty.'
          : 'Some details need fixing. Please check the highlighted fields.';
        alertBox.classList.remove('is-visible'); void alertBox.offsetWidth; alertBox.classList.add('is-visible');
        form.elements[bad[0]].focus({ preventScroll: true });
        alertBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        return;
      }
      alertBox.classList.remove('is-visible');
      var mail = send(form.elements);
      var key = FORM_KEYS[mail.desk] || FORM_KEYS.ticketing;
      var successText = $('[data-success-text]', success);

      function done() {
        form.reset();
        $$('input[data-digits]', form).forEach(function (i) { i.dispatchEvent(new Event('input')); });
        success.classList.add('is-visible');
        success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      }

      // No form key yet: fall back to opening the visitor's email app
      if (!key) {
        if (successText && successText.dataset.mailText) successText.textContent = successText.dataset.mailText;
        window.location.href = 'mailto:' + mail.to + '?subject=' + encodeURIComponent(mail.subject) + '&body=' + encodeURIComponent(mail.body);
        success.classList.add('is-visible');
        return;
      }

      var btn = $('button[type="submit"]', form);
      var label = btn.innerHTML;
      btn.classList.add('is-sending'); btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Sending...';

      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: key,
          subject: mail.subject,
          from_name: 'Fourche Maline website',
          replyto: form.elements.email.value.trim(),
          botcheck: form.elements.botcheck ? form.elements.botcheck.checked : false,
          message: mail.body
        })
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (!res.success) throw new Error(res.message || 'Send failed');
        done();
      }).catch(function () {
        alertText.innerHTML = 'Sorry, your message could not be sent just now. Please try again, or email us at <a href="mailto:' + mail.to + '">' + mail.to + '</a>.';
        alertBox.classList.add('is-visible');
        alertBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      }).then(function () {
        btn.classList.remove('is-sending'); btn.removeAttribute('aria-busy'); btn.innerHTML = label;
      });
    });
  }

  /* Contact page */
  function initContactForm() {
    var form = $('#contact-form');
    if (!form) return;
    var service = form.elements.service;

    // Pre-select a service passed in the link, e.g. contact.html?service=Car%20Rentals
    var wanted = new URLSearchParams(window.location.search).get('service');
    if (wanted && service) {
      Array.prototype.forEach.call(service.options, function (o) { if (o.value === wanted) service.value = wanted; });
    }

    setupForm(form, {
      name: nameRule,
      email: emailRule,
      phone: phoneRule,
      service: function (v) { return v ? '' : 'Please choose a service.'; },
      message: function (v) { return v.trim().length >= 10 ? '' : (v.trim() ? 'Please add a little more detail (at least 10 characters).' : 'Please tell us what you need.'); }
    }, function (f) {
      return {
        // Procurement requests go straight to the procurement desk; everything else to ticketing
        desk: f.service.value === 'Procurement' ? 'procurement' : 'ticketing',
        to: f.service.value === 'Procurement' ? 'procurement@fourche-maline.com' : 'ticketing@fourche-maline.com',
        subject: 'REQUEST | ' + f.service.value + ' | ' + f.name.value.trim(),
        body: 'Service: ' + f.service.value +
          '\nName: ' + f.name.value.trim() +
          '\nEmail: ' + f.email.value.trim() +
          '\nPhone: ' + f.cc.value + ' ' + f.phone.value +
          '\n\nMessage:\n' + f.message.value.trim()
      };
    });
  }

  /* Logistics page: route enquiry */
  function initRouteForm() {
    var form = $('#route-form-el');
    if (!form) return;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var d = new Date();
    var today = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    var depart = form.elements.depart, ret = form.elements.return_date;
    depart.min = today; ret.min = today;
    depart.addEventListener('change', function () { ret.min = depart.value || today; });

    setupForm(form, {
      kind: function (v) { return v ? '' : 'Please choose what you need moved.'; },
      from: function (v) { return v.trim().length >= 2 ? '' : 'Please enter where the journey starts.'; },
      to: function (v) { return v.trim().length >= 2 ? '' : 'Please enter the destination.'; },
      depart: function (v) { return !v ? 'Please choose a travel date.' : (v < today ? 'The travel date cannot be in the past.' : ''); },
      return_date: function (v) { return v && depart.value && v < depart.value ? 'The return date must be after the travel date.' : ''; },
      load: function (v) { return v.trim() ? '' : 'Please tell us how many people or what cargo.'; },
      name: nameRule,
      email: emailRule,
      phone: phoneRule
    }, function (f) {
      var route = f.from.value.trim() + ' to ' + f.to.value.trim();
      return {
        desk: 'ticketing',
        to: 'ticketing@fourche-maline.com',
        subject: 'ROUTE ENQUIRY | ' + route + ' | ' + f.name.value.trim(),
        body: 'Enquiry: ' + f.kind.value +
          '\nRoute: ' + route +
          '\nTravel date: ' + f.depart.value +
          '\nReturn date: ' + (f.return_date.value || 'One way') +
          '\nPeople / cargo: ' + f.load.value.trim() +
          '\n\nName: ' + f.name.value.trim() +
          '\nEmail: ' + f.email.value.trim() +
          '\nPhone: ' + f.cc.value + ' ' + f.phone.value +
          '\n\nDetails:\n' + (f.details.value.trim() || 'None')
      };
    });
  }

  /* ---------- Travel: airline logo marquee (duplicates the list for a seamless loop) ---------- */
  function initMarquee() {
    $$('.marquee__track').forEach(function (track) {
      Array.prototype.slice.call(track.children).forEach(function (li) {
        var copy = li.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        track.appendChild(copy);
      });
    });
  }

  /* ---------- Footer year ---------- */
  function initYear() { $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); }); }

  document.addEventListener('DOMContentLoaded', function () {
    initHeader(); initToTop(); initImages(); initReveal(); initPhrase(); initCoverflow(); initAccordion(); initContactForm(); initRouteForm(); initMarquee(); initYear();
  });
})();

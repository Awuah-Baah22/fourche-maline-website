/* ==========================================================================
   Fourche Maline Energy Ltd — site behaviour (vanilla JS, no dependencies)

   Contents (search for the number, e.g. "05 ·", to jump to a section)
   01 · Header and menus         07 · Home: service slider
   02 · Back to top              08 · Accordion
   03 · Image fade-in            09 · Form checks
   04 · Scroll animations        10 · Form sending and contact page
   05 · Pause buttons and hero   11 · Travel: airline marquee
   06 · Photo slideshows         12 · Footer year and start-up
   ========================================================================== */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- 01 · Header and menus: scroll state, mobile menu, dropdowns ---------- */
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
    items.forEach(function (item, n) {
      var btn = $('.nav__link', item);
      var timer;
      var menu = $('.dropdown', item);
      if (menu) { menu.id = menu.id || 'nav-menu-' + (n + 1); btn.setAttribute('aria-controls', menu.id); }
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

  /* ---------- 02 · Back to top ---------- */
  function initToTop() {
    var btn = $('.to-top');
    if (!btn) return;
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
  }

  /* ---------- 03 · Image fade-in: adds .is-loaded once each image arrives ---------- */
  function initImages() {
    $$('.media img').forEach(function (img) {
      var done = function () { img.classList.add('is-loaded'); };
      if (img.complete && img.naturalWidth) done();
      else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
    });
  }

  /* ---------- 04 · Scroll animations: sections, buttons and form fields slide in ---------- */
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

  /* ---------- 05 · Pause buttons and hero: pause / play for anything that moves (WCAG 2.2.2) ---------- */
  var ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="3.5" height="14" rx="1"/><rect x="14" y="5" width="3.5" height="14" rx="1"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.2-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>';
  function motionButton(what, className, onChange) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'motion-btn ' + (className || '');
    var stopped = false;
    function render() {
      b.innerHTML = stopped ? ICON_PLAY : ICON_PAUSE; // fixed icons only, no user content
      b.setAttribute('aria-label', (stopped ? 'Play ' : 'Pause ') + what);
      b.title = (stopped ? 'Play ' : 'Pause ') + what;
    }
    b.addEventListener('click', function () { stopped = !stopped; render(); onChange(stopped); });
    render();
    return b;
  }

  /* Home hero: rotating phrase */
  function initPhrase() {
    var el = $('[data-phrases]');
    if (!el) return;
    var phrases;
    try { phrases = JSON.parse(el.getAttribute('data-phrases')); } catch (e) { return; }
    // Stack every phrase in the same grid cell so the heading keeps the height of the longest one
    el.textContent = '';
    var spans = phrases.map(function (p, n) {
      var s = document.createElement('span');
      s.textContent = p;
      if (n) s.setAttribute('aria-hidden', 'true'); else s.className = 'is-on';
      el.appendChild(s);
      return s;
    });
    if (reduceMotion || spans.length < 2) return;
    var i = 0, stopped = false;
    var hero = el.closest('.hero');
    if (hero) hero.appendChild(motionButton('headline animation', 'motion-btn--hero', function (s) { stopped = s; }));
    setInterval(function () {
      if (stopped || document.hidden) return;
      spans[i].classList.remove('is-on'); spans[i].setAttribute('aria-hidden', 'true');
      i = (i + 1) % spans.length;
      spans[i].classList.add('is-on'); spans[i].removeAttribute('aria-hidden');
    }, 3000);
  }

  /* ---------- 06 · Photo slideshows inside cards (every 3 seconds) ---------- */
  function initSlides() {
    $$('.slides').forEach(function (box) {
      var imgs = $$('img', box);
      if (imgs.length < 2) return;
      var dots = document.createElement('div');
      dots.className = 'slides__dots'; dots.setAttribute('aria-hidden', 'true');
      imgs.forEach(function (img, n) {
        img.classList.toggle('is-on', n === 0);
        dots.appendChild(document.createElement('span'));
      });
      box.appendChild(dots);
      var marks = $$('span', dots), i = 0;
      marks[0].classList.add('is-on');
      if (reduceMotion) return;
      var stopped = false, hovered = false;
      box.addEventListener('mouseenter', function () { hovered = true; });
      box.addEventListener('mouseleave', function () { hovered = false; });
      box.appendChild(motionButton('slideshow', 'motion-btn--media', function (s) { stopped = s; }));
      setInterval(function () {
        if (stopped || hovered || document.hidden) return;
        imgs[i].classList.remove('is-on'); marks[i].classList.remove('is-on');
        i = (i + 1) % imgs.length;
        imgs[i].classList.add('is-on'); marks[i].classList.add('is-on');
      }, 3000);
    });
  }

  /* ---------- 07 · Home: service slider (drag, swipe, arrows, dots, keys, autoplay) ---------- */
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
      var stopped = false;
      var controls = $('.cf-controls');
      if (controls) controls.insertBefore(motionButton('services slider', 'icon-btn', function (s) { stopped = s; }), controls.firstChild);
      setInterval(function () { if (!stopped && !paused && !drag && !document.hidden) go(active + 1); }, 4000);
    }
    window.addEventListener('resize', layout);
    layout();
  }

  /* ---------- 08 · Accordion (About values) ---------- */
  function initAccordion() {
    var panelCount = 0;
    $$('.accordion').forEach(function (acc) {
      var items = $$('.acc', acc);
      items.forEach(function (item) {
        var btn = $('.acc__btn', item);
        var panel = $('.acc__panel', item);
        if (panel) { panel.id = panel.id || 'acc-panel-' + (++panelCount); btn.setAttribute('aria-controls', panel.id); }
        btn.addEventListener('click', function () {
          var open = !item.classList.contains('is-open');
          items.forEach(function (o) { o.classList.remove('is-open'); $('.acc__btn', o).setAttribute('aria-expanded', 'false'); });
          item.classList.toggle('is-open', open);
          btn.setAttribute('aria-expanded', String(open));
        });
      });
    });
  }

  /* ---------- 09 · Form checks: name, email and digits-only phone ---------- */
  var emailRule = function (v) { return !v.trim() ? 'Please enter your email address.' : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address, like name@company.com.'); };
  // Phone numbers are national numbers (country code chosen separately). An optional leading 0 is
  // ignored, which leaves 7 to 12 digits: covers Ghana (9), France (9), UK/US/Nigeria (10), Germany (10-11).
  var nationalNumber = function (v) { return v.replace(/^0/, ''); };
  var phoneRule = function (v) {
    if (!v) return 'Please enter your phone number.';
    var n = nationalNumber(v).length;
    if (n < 7) return 'That number looks too short. Please check it.';
    if (n > 12) return 'That number looks too long. Please leave out the country code.';
    return '';
  };
  var nameRule = function (v) { return v.trim().length >= 2 ? '' : 'Please enter your full name.'; };

  // Phone fields: numbers only, never more than 13. Single typed letters are blocked outright;
  // pasted text keeps its digits and drops everything else.
  function digitsOnly(input, counter) {
    function updateCount() { if (counter) counter.textContent = input.value.length + (input.value.length === 1 ? ' digit' : ' digits'); }
    input.addEventListener('beforeinput', function (e) {
      if (e.inputType === 'insertText' && e.data && e.data.length === 1 && /\D/.test(e.data)) e.preventDefault();
    });
    input.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length === 1 && /\D/.test(e.key)) e.preventDefault();
    });
    input.addEventListener('input', function () {
      var clean = input.value.replace(/\D/g, '').slice(0, 13);
      if (clean !== input.value) input.value = clean;
      updateCount();
    });
    updateCount();
  }

  /* ---------- 10 · Form sending (Web3Forms, https://web3forms.com) and contact page ----------
     Two inboxes: travel enquiries go to ticketing, everything else to procurement.
     Paste each inbox's access key between its quotes (create it at web3forms.com with that email).
     Keys are public by design. Left empty, that inbox falls back to opening the visitor's email app. */
  var INBOXES = {
    ticketing:   { email: 'ticketing@fourche-maline.com',   key: 'b56b7f61-4640-4d37-a026-7d5a05db97b8' },
    procurement: { email: 'procurement@fourche-maline.com', key: 'da7c1ff6-5924-4408-897d-0b1ae87e3703' }
  };
  // Services whose enquiries go to the ticketing inbox (must match the option text on the contact page)
  var TICKETING_SERVICES = ['Ticketing & Logistics', 'Hotel Reservations', 'Travel & Tours', 'Car Rentals & Fleet Management'];

  /* Thank-you dialog shown after a request is sent */
  function showThanks(firstName, viaEmailApp) {
    var dlg = document.getElementById('thanks-dialog');
    if (!dlg || typeof dlg.showModal !== 'function') return false;
    $('#thanks-title', dlg).textContent = firstName ? 'Thank you, ' + firstName + '!' : 'Thank you!';
    var text = $('#thanks-text', dlg);
    text.textContent = viaEmailApp ? text.dataset.mailText : text.dataset.sentText;
    if (!dlg.dataset.ready) {
      dlg.dataset.ready = '1';
      $$('[data-close]', dlg).forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
      // Clicking the dimmed backdrop also closes it
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    }
    if (!dlg.open) dlg.showModal();
    return true;
  }

  function setupForm(form, rules, send) {
    var alertBox = $('.form-alert--error', form);
    var alertText = $('.form-alert--error [data-alert-text]', form);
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
      var key = mail.key;
      var firstName = (form.elements.name.value.trim().split(/\s+/)[0] || '').slice(0, 40);

      function done(viaEmailApp) {
        form.reset();
        $$('input[data-digits]', form).forEach(function (i) { i.dispatchEvent(new Event('input')); });
        showThanks(firstName, viaEmailApp);
      }

      // No key for this inbox yet: fall back to opening the visitor's email app
      if (!key) {
        window.location.href = 'mailto:' + mail.to + '?subject=' + encodeURIComponent(mail.subject) + '&body=' + encodeURIComponent(mail.body);
        done(true);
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
        done(false);
      }).catch(function () {
        alertText.innerHTML = 'Sorry, your message could not be sent just now. Please try again, or email us at <a href="mailto:' + mail.to + '">' + mail.to + '</a>.';
        alertBox.classList.add('is-visible');
        alertBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      }).then(function () {
        btn.classList.remove('is-sending'); btn.removeAttribute('aria-busy'); btn.innerHTML = label;
      });
    });
  }

  /* Contact page: start-up and service picked from the link */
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
      var inbox = TICKETING_SERVICES.indexOf(f.service.value) > -1 ? INBOXES.ticketing : INBOXES.procurement;
      return {
        to: inbox.email,
        key: inbox.key,
        subject: 'REQUEST | ' + f.service.value,
        body: 'Service: ' + f.service.value +
          '\nName: ' + f.name.value.trim() +
          '\nEmail: ' + f.email.value.trim() +
          '\nPhone: ' + f.cc.value + ' ' + nationalNumber(f.phone.value) +
          '\n\nMessage:\n' + f.message.value.trim()
      };
    });
  }

  /* ---------- 11 · Travel: airline marquee (copies the list for a seamless loop) ---------- */
  function initMarquee() {
    var rows = $$('.marquee');
    if (rows.length && !reduceMotion) {
      var bar = document.createElement('div');
      bar.className = 'marquee-controls container';
      bar.appendChild(motionButton('airline logos', 'icon-btn', function (s) {
        rows.forEach(function (r) { r.classList.toggle('is-paused', s); });
      }));
      rows[rows.length - 1].insertAdjacentElement('afterend', bar);
    }
    $$('.marquee__track').forEach(function (track) {
      Array.prototype.slice.call(track.children).forEach(function (li) {
        var copy = li.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        track.appendChild(copy);
      });
    });
  }

  /* ---------- 12 · Footer year and start-up ---------- */
  function initYear() { $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); }); }

  document.addEventListener('DOMContentLoaded', function () {
    initHeader(); initToTop(); initImages(); initReveal(); initPhrase(); initCoverflow(); initAccordion(); initContactForm(); initSlides(); initMarquee(); initYear();
  });
})();

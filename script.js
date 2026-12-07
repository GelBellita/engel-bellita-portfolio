// Progressive enhancement only: the page, links and form all work without this file.
(function () {
  var header = document.querySelector('.site-header');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header border once the page scrolls
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Reveal sections and cards as they enter the viewport
  var revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  // Highlight the nav link for the section in view
  var links = document.querySelectorAll('.nav-list a');
  var sections = Array.prototype.map.call(links, function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a, i) {
          var active = sections[i] === entry.target;
          a.classList.toggle('is-active', active);
          if (active) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) navObserver.observe(s); });
  }

  // Little "boop" when a cartoon is clicked
  document.querySelectorAll('.cartoon, .peek, .footer-ghost').forEach(function (el) {
    el.addEventListener('click', function () {
      if (reduceMotion) return;
      el.classList.remove('is-booped');
      void el.offsetWidth; // restart the animation
      el.classList.add('is-booped');
    });
    el.addEventListener('animationend', function (e) {
      if (e.animationName === 'wiggle') el.classList.remove('is-booped');
    });
  });

  // ---------- Contact form ----------
  var form = document.getElementById('contact-form');
  if (!form || !window.fetch) return;

  var statusEl = form.querySelector('.form-status');
  var button = form.querySelector('button[type="submit"]');
  var label = button.querySelector('.btn-label');
  var fields = {
    name: { el: form.elements.name, valid: function (v) { return v.trim().length > 0; } },
    email: { el: form.elements.email, valid: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); } },
    message: { el: form.elements.message, valid: function (v) { return v.trim().length > 1; } }
  };

  function check(key) {
    var f = fields[key];
    var ok = f.valid(f.el.value);
    var err = document.getElementById(f.el.id + '-error');
    f.el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (ok) {
      err.hidden = true;
      f.el.setAttribute('aria-describedby', (f.el.id === 'cf-email') ? 'cf-email-hint' : '');
    } else {
      err.hidden = false;
      f.el.setAttribute('aria-describedby', ((f.el.id === 'cf-email') ? 'cf-email-hint ' : '') + err.id);
    }
    return ok;
  }

  // Validate a field when the user leaves it, then live once it has been flagged
  Object.keys(fields).forEach(function (key) {
    var el = fields[key].el;
    el.addEventListener('blur', function () { if (el.value) check(key); });
    el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(key); });
  });

  function setStatus(text, type) {
    statusEl.textContent = text;
    statusEl.className = 'form-status' + (type ? ' is-' + type : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(fields).forEach(function (key) {
      if (!check(key) && !firstBad) firstBad = fields[key].el;
    });
    if (firstBad) {
      setStatus('Please fix the highlighted fields.', 'error');
      firstBad.focus();
      return;
    }
    if (form.elements._honey.value) return; // bot

    button.disabled = true;
    label.textContent = 'Sending...';
    setStatus('', null);

    fetch('https://formsubmit.co/ajax/gelbellita@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        name: fields.name.el.value.trim(),
        email: fields.email.el.value.trim(),
        message: fields.message.el.value.trim(),
        _subject: 'New message from your portfolio',
        _replyto: fields.email.el.value.trim(),
        _template: 'table'
      })
    })
      .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
      .then(function (r) {
        if (r.ok && String(r.data.success) === 'true') {
          form.reset();
          Object.keys(fields).forEach(function (k) { fields[k].el.removeAttribute('aria-invalid'); });
          setStatus('Thank you! Your message was sent. I’ll get back to you soon.', 'success');
        } else {
          throw new Error((r.data && r.data.message) || 'Send failed');
        }
      })
      .catch(function () {
        setStatus('Sorry, the message could not be sent. Please email me at gelbellita@gmail.com instead.', 'error');
      })
      .then(function () {
        button.disabled = false;
        label.textContent = 'Send message';
      });
  });
})();

// ===== INIT ON DOM READY =====
document.addEventListener('DOMContentLoaded', function () {

  // ----- THEME TOGGLE -----
  var themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    function syncThemeUI() {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    themeToggle.addEventListener('click', function () {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', 'dark');
      try {
        localStorage.setItem('theme', isDark ? 'light' : 'dark');
      } catch (err) { /* The theme still works for this page without storage. */ }
      syncThemeUI();
    });
    syncThemeUI();
  }

  // ----- NAVBAR SCROLL -----
  var navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 50) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');
    });
  }

  var motionQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');

  function wrapTab(e, first, last) {
    if (e.key !== 'Tab') return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  // An overlay should only re-enable elements that it made inert.
  function blockBackground(elements) {
    const active = Array.from(elements).filter(el => !el.inert);
    active.forEach(el => { el.inert = true; });
    return () => active.forEach(el => { el.inert = false; });
  }

  // ----- MOBILE MENU -----
  var hamburger = document.getElementById('hamburger');
  var mobileMenu = document.getElementById('mobileMenu');
  if (hamburger && mobileMenu) {
    var menuLinks = mobileMenu.querySelectorAll('a[href]');
    let restoreMenuBackground;
    function closeMobile(restoreFocus) {
      if (!mobileMenu.classList.contains('active')) return;
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
      restoreMenuBackground();
      hamburger.setAttribute('aria-expanded', 'false');
      if (restoreFocus) hamburger.focus({ preventScroll: true });
    }

    hamburger.addEventListener('click', function () {
      if (mobileMenu.classList.contains('active')) {
        closeMobile(true);
        return;
      }
      restoreMenuBackground = blockBackground(document.querySelectorAll(
        'body > .skip-link, main, footer, .navbar .nav-logo, .nav-links, .theme-toggle'
      ));
      mobileMenu.classList.add('active');
      document.body.style.overflow = 'hidden';
      hamburger.setAttribute('aria-expanded', 'true');
      if (menuLinks.length) menuLinks[0].focus();
    });
    mobileMenu.addEventListener('click', function (e) {
      if (e.target.closest('a[href]')) closeMobile();
    });
    document.addEventListener('keydown', function (e) {
      if (!mobileMenu.classList.contains('active')) return;
      if (e.key === 'Escape') {
        closeMobile(true);
      } else if (menuLinks.length) {
        // The toggle is also the menu's close button.
        wrapTab(e, hamburger, menuLinks[menuLinks.length - 1]);
      }
    });
    window.addEventListener('resize', function () {
      if (mobileMenu.classList.contains('active') && !hamburger.offsetWidth) {
        const destination = document.activeElement.hash;
        closeMobile();
        const desktopLink = Array.from(document.querySelectorAll('.nav-links a')).find(link => link.hash === destination);
        (desktopLink || themeToggle).focus({ preventScroll: true });
      }
    });
  }

  // ----- TESTIMONIALS AND CREDENTIALS -----
  function setupCarousel(trackId, dotsId, label) {
    const track = document.getElementById(trackId);
    const dots = document.getElementById(dotsId);
    if (!track || !dots || !track.children.length) return;

    const slides = Array.from(track.children);
    const count = slides.length;
    const rotation = dots.querySelector('.rotation-toggle');
    const rotationLabel = label === 'credential' ? 'credentials' : 'testimonials';
    let paused = false;
    let hovering = false;
    track.classList.add('carousel-ready');
    let current = 0;
    let timer;
    let touchStartX;

    function scheduleSlide() {
      clearTimeout(timer);
      const automatic = count > 1 && !motionQuery?.matches;
      rotation.hidden = !automatic;
      const playing = automatic && !paused && !hovering && !dots.querySelector('.slider-dot:focus');
      track.setAttribute('aria-live', playing ? 'off' : 'polite');
      if (playing) timer = setTimeout(() => goTo(current + 1), 5000);
    }

    function goTo(index) {
      current = (index + count) % count;
      track.style.transform = 'translateX(-' + (current * 100) + '%)';
      slides.forEach((slide, i) => { slide.inert = i !== current; });
      dots.querySelectorAll('.slider-dot').forEach(function (dot, i) {
        dot.classList.toggle('active', i === current);
        dot.setAttribute('aria-pressed', String(i === current));
      });
      scheduleSlide();
    }

    for (let i = 0; i < count; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider-dot';
      dot.setAttribute('aria-label', 'Go to ' + label + ' ' + (i + 1));
      dot.addEventListener('click', () => goTo(i));
      dots.appendChild(dot);
    }
    rotation.addEventListener('click', function () {
      paused = !paused;
      rotation.setAttribute('aria-label', (paused ? 'Play ' : 'Pause ') + rotationLabel);
      rotation.querySelector('use').setAttribute('href', 'img/icons.svg#icon-' + (paused ? 'play' : 'pause'));
      scheduleSlide();
    });
    track.addEventListener('mouseenter', () => { hovering = true; scheduleSlide(); });
    track.addEventListener('mouseleave', () => { hovering = false; scheduleSlide(); });
    dots.addEventListener('focusin', scheduleSlide);
    dots.addEventListener('focusout', scheduleSlide);
    motionQuery?.addEventListener?.('change', scheduleSlide);
    track.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    track.addEventListener('touchend', function (e) {
      const diff = touchStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 50) goTo(current + (diff > 0 ? 1 : -1));
    }, { passive: true });
    goTo(0);
  }

  setupCarousel('testimonialTrack', 'sliderDots', 'testimonial');
  setupCarousel('credentialsTrack', 'credentialsDots', 'credential');

  // ----- SCROLL REVEAL (Intersection Observer) -----
  var fadeEls = document.querySelectorAll('.fade-in');
  var prefersReducedMotion = motionQuery && motionQuery.matches;
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    fadeEls.forEach(function (el) { obs.observe(el); });
    document.documentElement.classList.add('reveal-ready');
  }

  // ----- ACTIVE NAV LINK -----
  const sectionLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  function updateActiveLink() {
    sectionLinks.forEach(link => {
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      const { top, bottom } = target.getBoundingClientRect();
      const active = top <= 120 && bottom > 120;
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  if (sectionLinks.length) {
    updateActiveLink();
    window.addEventListener('scroll', updateActiveLink, { passive: true });
    window.addEventListener('resize', updateActiveLink);
  }

  // ----- RESOURCES AND WORKSHEET DIALOGS -----
  function setupDialog(name, onOpen) {
    const modal = document.getElementById(name + 'Modal');
    if (!modal) return;
    const triggers = document.querySelectorAll('a[href="#' + modal.id + '"]');
    if (!triggers.length) return;
    let opener;
    var closeButton = modal.querySelector('button[data-' + name + '-close]');
    if (!closeButton) return;

    var bodyClass = name + '-modal-open';
    var closeTimer;
    let restoreBackground;

    function handleKeys(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDialog();
      } else if (e.key === 'Tab') {
        // A worksheet filter can change the last available download.
        const controls = Array.from(modal.querySelectorAll('button:not(:disabled), a[href]'))
          .filter(control => control.getClientRects().length);
        wrapTab(e, controls[0], controls[controls.length - 1]);
      }
    }

    function openDialog(e) {
      e.preventDefault();
      opener = e.currentTarget;
      clearTimeout(closeTimer);
      if (onOpen) onOpen();
      modal.hidden = false;
      modal.querySelector('.modal-panel').scrollTop = 0;
      modal.inert = false;
      modal.classList.add('is-open');
      document.body.classList.add(bodyClass);
      restoreBackground = blockBackground(Array.from(document.body.children).filter(el => el !== modal));
      document.addEventListener('keydown', handleKeys);
      closeButton.focus();
    }

    function closeDialog() {
      document.removeEventListener('keydown', handleKeys);
      modal.classList.remove('is-open');
      modal.inert = true;
      document.body.classList.remove(bodyClass);
      restoreBackground();
      opener.focus();
      if (motionQuery && motionQuery.matches) {
        modal.hidden = true;
      } else {
        // Allow the fade to finish, even if transitionend never fires.
        closeTimer = window.setTimeout(function () { modal.hidden = true; }, 320);
      }
    }

    modal.addEventListener('transitionend', function (e) {
      if (e.target === modal && e.propertyName === 'opacity' && !modal.classList.contains('is-open')) {
        clearTimeout(closeTimer);
        modal.hidden = true;
      }
    });
    // Until the dialog controls are ready, the same link opens an inline section.
    modal.hidden = true;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    triggers.forEach(function (trigger) {
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.addEventListener('click', openDialog);
    });
    modal.querySelectorAll('[data-' + name + '-close]').forEach(function (el) {
      el.addEventListener('click', closeDialog);
    });
    if (location.hash === triggers[0].hash) triggers[0].click();
  }

  setupDialog('resources');

  const filters = document.querySelector('.worksheet-filters');
  if (filters) {
    const topics = filters.querySelectorAll('button');
    const worksheets = document.querySelectorAll('.worksheets-modal__card');
    const count = document.querySelector('.worksheet-count');

    function filterWorksheets(topic) {
      let shown = 0;
      topics.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.topic === topic)));
      worksheets.forEach(function (worksheet) {
        worksheet.hidden = topic !== 'all' && worksheet.dataset.topic !== topic;
        if (!worksheet.hidden) shown++;
      });
      count.textContent = shown + (shown === 1 ? ' worksheet' : ' worksheets');
    }

    topics.forEach(button => button.addEventListener('click', () => filterWorksheets(button.dataset.topic)));
    filters.hidden = false;
    count.hidden = false;
    setupDialog('worksheets', () => filterWorksheets('all'));
  }

});

// ----- TRIAL REQUEST -----
document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const button = form.querySelector('button[type="submit"]');
  const buttonLabel = button.textContent;
  const error = document.getElementById('formError');
  const status = document.getElementById('formStatus');
  const success = document.getElementById('formSuccess');
  const required = Array.from(form.querySelectorAll('[required]'));
  const fields = form.querySelectorAll('input, textarea, select');
  const messages = {
    parentName: 'Enter your name.',
    email: 'Enter a valid email address, such as name@example.com.',
    childAge: 'Select your child’s age.'
  };

  function validate(field) {
    const valid = field.value.trim() !== '' && field.validity.valid;
    document.getElementById(field.id + 'Error').textContent = valid ? '' : messages[field.id];
    if (valid) field.removeAttribute('aria-invalid');
    else field.setAttribute('aria-invalid', 'true');
    return valid;
  }

  required.forEach(function (field) {
    field.addEventListener('input', function () {
      if (field.hasAttribute('aria-invalid')) validate(field);
    });
  });

  // Bound readiness and token generation together. A late token must never trigger a POST.
  async function getToken() {
    const captcha = window.grecaptcha;
    if (!captcha) throw new Error('Verification unavailable');
    const siteKey = new URL(document.getElementById('recaptchaScript').src).searchParams.get('render');
    let timer;
    const timeout = new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error('Verification timed out')), 10000);
    });
    try {
      const ready = new Promise(resolve => captcha.ready(resolve));
      await Promise.race([ready, timeout]);
      const token = await Promise.race([captcha.execute(siteKey, { action: 'contact_form' }), timeout]);
      if (!token) throw new Error('Missing verification token');
      return token;
    } finally {
      clearTimeout(timer);
    }
  }

  function showError(message) {
    document.getElementById('formErrorText').textContent = message;
    error.hidden = false;
    // A response can arrive while the parent is using a menu or another section.
    if (form.contains(document.activeElement)) error.focus();
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (button.hasAttribute('aria-busy') || form.hidden) return;
    error.hidden = true;
    const invalid = required.filter(field => !validate(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    const data = new FormData(form);
    // Keep the displayed answers consistent with the snapshot being sent.
    // Keep a keyboard focus target during verification. The submit guard also
    // blocks Enter and programmatic submissions while the request is pending.
    button.focus({ preventScroll: true });
    fields.forEach(field => { field.disabled = true; });
    button.setAttribute('aria-disabled', 'true');
    button.setAttribute('aria-busy', 'true');
    button.textContent = 'Sending…';
    status.textContent = 'Sending your request…';
    let postStarted = false;
    let timer;
    try {
      data.set('g-recaptcha-response', await getToken());
      const controller = new AbortController();
      timer = setTimeout(() => controller.abort(), 15000);
      postStarted = true;
      const response = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
        signal: controller.signal,
        redirect: 'error'
      });
      if (response.status === 429) {
        showError('Too many requests. Please wait a few minutes before trying again or email Miss Ani.');
        return;
      }
      const result = response.ok && response.status !== 204 ? await response.json() : null;
      if (!response.ok || result?.ok === false || result?.error || result?.errors?.length) {
        showError('We couldn’t accept your request. Please try again or contact Miss Ani directly.');
        return;
      }
      if (response.status !== 204 && (!result || typeof result !== 'object' || Array.isArray(result))) {
        throw new Error('Unexpected confirmation');
      }
      const stillInForm = form.contains(document.activeElement);
      form.hidden = true;
      success.hidden = false;
      if (stillInForm) success.focus();
    } catch (err) {
      // After a POST the server may have received the inquiry even if the response was lost.
      showError(postStarted
        ? 'We couldn’t confirm delivery. Please email Miss Ani to check before sending again.'
        : 'We couldn’t verify your request. Please try again or contact Miss Ani directly.');
    } finally {
      clearTimeout(timer);
      fields.forEach(field => { field.disabled = false; });
      button.removeAttribute('aria-disabled');
      button.removeAttribute('aria-busy');
      button.textContent = buttonLabel;
      status.textContent = '';
    }
  });

  // Keep the email fallback available until the submission handler is installed.
  document.getElementById('formFallback').hidden = true;
  form.hidden = false;
});


// ----- IN-PAGE NAV (smooth scroll, clean URL) — runs independently of other init -----
(function () {
  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function getCleanUrl() {
    return window.location.pathname + window.location.search;
  }

  function clearUrlHash() {
    try {
      history.replaceState(null, document.title, getCleanUrl());
    } catch (err) {
      /* file:// or other contexts where the History API is restricted */
    }
  }

  function scrollToSection(id) {
    var el = document.getElementById(id);
    if (!el) return false;
    // Move the keyboard starting point along with the custom hash navigation.
    if (el.matches('main, section, article')) {
      if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
      el.focus({ preventScroll: true });
    }
    el.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start'
    });
    return true;
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented) return;
    var anchor = e.target.closest('a[href^="#"]');
    if (!anchor || anchor.target === '_blank') return;
    var href = anchor.getAttribute('href');
    if (!href) return;

    if (href === '#') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      clearUrlHash();
      return;
    }

    var id = href.slice(1);
    if (!document.getElementById(id)) return;

    e.preventDefault();
    scrollToSection(id);
    clearUrlHash();
  });

  function handleInitialHash() {
    if (!window.location.hash) return;
    var hashId = window.location.hash.slice(1);
    if (!document.getElementById(hashId)) {
      clearUrlHash();
      return;
    }
    requestAnimationFrame(function () {
      scrollToSection(hashId);
      clearUrlHash();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', handleInitialHash);
  } else {
    handleInitialHash();
  }
})();

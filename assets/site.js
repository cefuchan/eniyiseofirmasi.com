(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const english = root.lang === 'en';
  const localized = (tr, en) => english ? en : tr;
  const nav = document.querySelector('.nav');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const measurementId = '';
  const analyticsConfigured = /^G-[A-Z0-9]+$/.test(measurementId) && measurementId !== 'G-XXXXXXX';
  const consentKey = 'eniyiseofirmasi_analytics_consent';
  const consentDuration = 180 * 24 * 60 * 60 * 1000;
  let analyticsEnabled = false;
  let analyticsTagAdded = false;

  function readConsent() {
    try {
      const saved = JSON.parse(localStorage.getItem(consentKey));
      if (saved && (saved.choice === 'granted' || saved.choice === 'denied')
          && Number.isFinite(saved.expiresAt) && saved.expiresAt > Date.now()) {
        return saved.choice;
      }
    } catch {
      // The controls still work for the current page without storage.
    }
    return null;
  }

  function applyConsent(choice) {
    analyticsEnabled = analyticsConfigured && choice === 'granted';
    if (analyticsConfigured) window[`ga-disable-${measurementId}`] = !analyticsEnabled;
    window.gtag('consent', 'update', { analytics_storage: choice || 'denied' });

    if (!analyticsEnabled || analyticsTagAdded) return;

    analyticsTagAdded = true;
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.append(tag);
  }

  function clearAnalyticsCookies() {
    if (!analyticsConfigured) return;
    const names = ['_ga', `_ga_${measurementId.slice(2)}`];
    for (const name of names) {
      const expired = `${name}=; Max-Age=0; Path=/`;
      document.cookie = expired;
      document.cookie = `${expired}; Domain=${location.hostname}`;
      if (location.hostname.endsWith('.eniyiseofirmasi.com')) {
        document.cookie = `${expired}; Domain=eniyiseofirmasi.com`;
      }
    }
  }

  const banner = document.createElement('div');
  banner.id = 'cerez-tercihleri';
  banner.className = 'cookie-consent';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', localized('Çerez tercihleri', 'Cookie preferences'));
  banner.innerHTML = english ? `
    <p>We use analytics cookies to improve the website. With your consent, Google Analytics measures your visits.
      <a href="/en/privacy-policy/">Privacy policy</a>
    </p>
    <div class="cookie-consent__actions">
      <button type="button" class="btn btn--ghost" data-consent="granted">Accept</button>
      <button type="button" class="btn btn--ghost" data-consent="denied">Reject</button>
    </div>` : `
    <p>Siteyi geliştirmek için analiz çerezleri kullanıyoruz. Onay verirseniz ziyaret verileriniz Google Analytics ile ölçülür.
      <a href="/gizlilik-politikasi/">Gizlilik politikası</a>
    </p>
    <div class="cookie-consent__actions">
      <button type="button" class="btn btn--ghost" data-consent="granted">Kabul et</button>
      <button type="button" class="btn btn--ghost" data-consent="denied">Reddet</button>
    </div>`;
  const savedConsent = readConsent();
  banner.hidden = !analyticsConfigured || savedConsent !== null;
  body.append(banner);
  if (savedConsent) applyConsent(savedConsent);

  let preferencesLink;
  let openedFromFooter = false;
  const footerLinks = document.querySelector('.site-footer__bottom ul');
  if (footerLinks && analyticsConfigured) {
    const item = document.createElement('li');
    preferencesLink = document.createElement('a');
    preferencesLink.href = '#cerez-tercihleri';
    preferencesLink.textContent = localized('Çerez tercihleri', 'Cookie preferences');
    preferencesLink.setAttribute('aria-controls', banner.id);
    preferencesLink.setAttribute('aria-expanded', String(!banner.hidden));
    item.append(preferencesLink);
    footerLinks.append(item);
    preferencesLink.addEventListener('click', (event) => {
      event.preventDefault();
      openedFromFooter = true;
      banner.hidden = false;
      preferencesLink.setAttribute('aria-expanded', 'true');
      banner.querySelector('button').focus();
    });
  }

  banner.querySelectorAll('button[data-consent]').forEach((button) => {
    button.addEventListener('click', () => {
      const choice = button.dataset.consent;
      try {
        localStorage.setItem(consentKey, JSON.stringify({ choice, expiresAt: Date.now() + consentDuration }));
      } catch {
        // Apply the choice even if the browser cannot persist it.
      }
      applyConsent(choice);
      if (choice === 'denied') clearAnalyticsCookies();
      banner.hidden = true;
      preferencesLink?.setAttribute('aria-expanded', 'false');
      if (openedFromFooter) preferencesLink.focus({ preventScroll: true });
      openedFromFooter = false;
    });
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== consentKey && event.key !== null) return;
    const choice = readConsent();
    applyConsent(choice);
    if (choice !== 'granted') clearAnalyticsCookies();
    banner.hidden = choice !== null;
    preferencesLink?.setAttribute('aria-expanded', String(!banner.hidden));
  });

  document.querySelectorAll('[data-year]').forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  const menuButton = nav?.querySelector('.menu-btn[aria-controls="menu"]');
  const menu = document.getElementById('menu');

  if (menuButton && menu) {
    const mobile = window.matchMedia('(max-width: 1100px)');
    const menuLinks = [...menu.querySelectorAll('a[href]')];
    let menuOpen = false;

    function setMenuOpen(open, restoreFocus = false) {
      menuOpen = open;
      menuButton.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
      body.classList.toggle('menu-open', open);

      if (open) {
        menuLinks[0]?.focus();
      } else if (restoreFocus) {
        menuButton.focus();
      }
    }

    setMenuOpen(false);
    root.classList.add('menu-ready');

    menuButton.addEventListener('click', () => {
      if (mobile.matches) {
        setMenuOpen(!menuOpen, menuOpen);
      }
    });

    menu.addEventListener('click', (event) => {
      if (event.target.closest('a[href]')) {
        setMenuOpen(false, true);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (!menuOpen) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false, true);
        return;
      }

      if (event.key !== 'Tab') return;

      const focusOrder = [menuButton, ...nav.querySelectorAll('.language-switch a'), ...menuLinks];
      const currentIndex = focusOrder.indexOf(document.activeElement);
      const direction = event.shiftKey ? -1 : 1;
      const nextIndex = currentIndex === -1
        ? (event.shiftKey ? focusOrder.length - 1 : 0)
        : (currentIndex + direction + focusOrder.length) % focusOrder.length;

      event.preventDefault();
      focusOrder[nextIndex].focus();
    });

    mobile.addEventListener('change', (event) => {
      if (event.matches || !menuOpen) return;

      const focusWasInMenu = menu.contains(document.activeElement)
        || document.activeElement === menuButton;

      setMenuOpen(false);

      if (focusWasInMenu) {
        nav.querySelector('.nav__links a[href], .logo[href]')?.focus();
      }
    });
  }

  const themeSections = [...document.querySelectorAll('main [data-theme]')];
  const subpageNav = body.classList.contains('sub') ? nav : null;
  const parallaxItems = [];

  document.querySelectorAll('[data-speed]').forEach((element) => {
    const section = element.closest('section');
    const speed = Number(element.dataset.speed);
    const rotation = Number(element.dataset.rot || 0);

    if (section && Number.isFinite(speed) && Number.isFinite(rotation)) {
      parallaxItems.push({
        element,
        section,
        speed,
        rotation,
        originalTransform: element.style.transform,
      });
    }
  });

  if (subpageNav || themeSections.length || parallaxItems.length) {
    let framePending = false;
    let parallaxApplied = false;

    function updateScrollEffects() {
      framePending = false;
      const viewportHeight = window.innerHeight;
      const themeLine = viewportHeight * .06;

      const currentSection = themeSections.find((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= themeLine && rect.bottom > themeLine;
      });

      body.classList.toggle('on-dark', currentSection?.dataset.theme === 'dark');
      subpageNav?.classList.toggle('solid', window.scrollY > 24);
      if (!body.classList.contains('sub')) {
        nav?.classList.toggle('scrolled', window.scrollY > 24);
      }

      if (reducedMotion.matches) {
        if (parallaxApplied) {
          parallaxItems.forEach(({ element, originalTransform }) => {
            element.style.transform = originalTransform;
          });
          parallaxApplied = false;
        }
        return;
      }

      const transforms = parallaxItems.map(({ element, section, speed, rotation }) => {
        const progress = -section.getBoundingClientRect().top / viewportHeight;
        const offset = progress * speed * viewportHeight;
        const angle = progress * rotation;

        return {
          element,
          transform: `translate3d(0, ${offset}px, 0) rotate(${angle}deg)`,
        };
      });

      transforms.forEach(({ element, transform }) => {
        element.style.transform = transform;
      });
      parallaxApplied = transforms.length > 0;
    }

    function scheduleScrollEffects() {
      if (framePending) return;
      framePending = true;
      window.requestAnimationFrame(updateScrollEffects);
    }

    window.addEventListener('scroll', scheduleScrollEffects, { passive: true });
    window.addEventListener('resize', scheduleScrollEffects);
    window.addEventListener('pageshow', scheduleScrollEffects);
    reducedMotion.addEventListener('change', scheduleScrollEffects);
    updateScrollEffects();
  }

  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observedTargets = new Set();

    document.querySelectorAll('.reveal').forEach((element) => {
      const group = element.closest('section, [data-reveal-group]');

      if (group && group !== element && !group.classList.contains('in')) {
        observedTargets.add(group);
      }
    });

    if (observedTargets.size) {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const viewportHeight = entry.rootBounds?.height || window.innerHeight;
          const minRatio = Math.min(.3, viewportHeight * .3 / entry.boundingClientRect.height);

          if (!entry.isIntersecting || entry.intersectionRatio < minRatio) return;

          entry.target.classList.add('in');
          entry.target.classList.remove('reveal-pending');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: [0, .05, .1, .2, .3] });

      const tallGroupObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add('in');
          entry.target.classList.remove('reveal-pending');
          tallGroupObserver.unobserve(entry.target);
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: '-30% 0px -30% 0px' });

      observedTargets.forEach((target) => {
        const rect = target.getBoundingClientRect();
        const visibleOnLoad = rect.bottom > 0 && rect.top < window.innerHeight;

        if (visibleOnLoad) {
          target.classList.add('in');
          return;
        }

        target.classList.add('reveal-pending');
        if (rect.height > window.innerHeight / .3) {
          tallGroupObserver.observe(target);
        } else {
          revealObserver.observe(target);
        }
      });

      root.classList.add('reveal-ready');
    }
  }

  if (typeof window.fetch === 'function') {
    document.querySelectorAll('form.js-form').forEach((form) => {
      const endpoint = form.getAttribute('action')?.trim() || '';
      const configured = /^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(endpoint);
      const submitButton = form.querySelector('button[type="submit"]');
      if (submitButton) submitButton.disabled = !configured;
      let status = form.querySelector('.form-status');

      if (!status) {
        status = document.createElement('p');
        status.className = 'form-status';
        form.append(status);
      }

      status.setAttribute('role', 'status');
      status.setAttribute('aria-atomic', 'true');
      status.textContent = configured ? '' : localized('Form şu anda gönderime kapalı.', 'This form is currently unavailable.');

      const successMessage = form.dataset.success || localized('Mesajınız gönderildi.', 'Your message has been sent.');
      const errorMessage = form.dataset.error
        || localized('Mesajınız gönderilemedi. Lütfen tekrar deneyin.', 'Your message could not be sent. Please try again.');
      let sending = false;

      function showSuccess() {
        const message = document.createElement('p');
        message.className = 'form-status';
        message.setAttribute('role', 'status');
        message.tabIndex = -1;

        form.replaceWith(message);
        message.textContent = successMessage;
        message.focus();
      }

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (sending || !configured) return;

        const honeypot = form.elements.namedItem('_gotcha');
        if (honeypot?.value.trim()) {
          showSuccess();
          return;
        }

        if (!form.reportValidity()) return;

        const submitter = event.submitter || form.querySelector(
          'button[type="submit"], button:not([type]), input[type="submit"]'
        );
        const formData = new FormData(form);

        if (submitter?.name) {
          formData.append(submitter.name, submitter.value);
        }

        const isInput = submitter instanceof HTMLInputElement;
        const originalValue = isInput ? submitter.value : '';
        const originalContent = document.createDocumentFragment();

        status.textContent = '';
        sending = true;

        if (submitter) {
          submitter.disabled = true;

          if (isInput) {
            submitter.value = localized('Gönderiliyor…', 'Sending…');
          } else {
            originalContent.append(...submitter.childNodes);
            submitter.textContent = localized('Gönderiliyor…', 'Sending…');
          }
        }

        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            body: formData,
            headers: { Accept: 'application/json' },
          });

          if (!response.ok) throw new Error(`HTTP ${response.status}`);

          const formName = form.dataset.formName;
          if (analyticsEnabled && formName) {
            window.gtag('event', 'generate_lead', { form_name: formName });
          }
          showSuccess();
        } catch {
          status.textContent = errorMessage;
          sending = false;

          if (submitter) {
            submitter.disabled = false;

            if (isInput) {
              submitter.value = originalValue;
            } else {
              submitter.replaceChildren(originalContent);
            }
          }
        }
      });
    });
  }

  const filterButtons = [...document.querySelectorAll('button[data-filter]')];
  const posts = [...document.querySelectorAll('.post-card[data-cat]')];

  if (filterButtons.length && posts.length) {
    function applyFilter(activeButton) {
      const filter = activeButton.dataset.filter.trim();
      const showAll = filter === 'all'
        || filter.toLocaleLowerCase('tr-TR') === 'tümü';

      filterButtons.forEach((button) => {
        button.setAttribute('aria-pressed', String(button === activeButton));
      });

      posts.forEach((post) => {
        const categories = post.dataset.cat.trim().split(/\s+/);
        post.hidden = !showAll && !categories.includes(filter);
      });
    }

    const initialFilter = filterButtons.find(
      (button) => button.getAttribute('aria-pressed') === 'true'
    ) || filterButtons[0];

    applyFilter(initialFilter);

    filterButtons.forEach((button) => {
      button.addEventListener('click', () => applyFilter(button));
    });
  }
})();

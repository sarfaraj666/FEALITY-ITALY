(() => {
  'use strict';
  const main = document.getElementById('mainContent');
  if (!main || !('IntersectionObserver' in window)) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = window.matchMedia('(min-width: 901px)');
  const mobile = window.matchMedia('(max-width: 768px)');
  const isHomePage = document.body.classList.contains('home-page');
  const isIPhoneSafari = /iPhone|iPod/.test(navigator.userAgent) && /Safari/.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent);

  if (isHomePage && isIPhoneSafari) document.documentElement.classList.add('ios-safari');

  if (isHomePage) {
    const homeTargets = main.querySelectorAll(
      '.home-portfolio h2, .home-portfolio p, .home-showcase-panel, .home-benefits-eyebrow, #home-benefits-title, .home-benefits-subtitle, .home-benefit, .home-editorial figure, .home-editorial > div, .home-assurance-badge-col, .home-assurance-text-col, .home-process-intro h2, .home-process-steps > li, .home-pathway-header, .home-pathway-content, .home-footer-art--mobile, .home-cypress-copy'
    );
    const homeObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        homeObserver.unobserve(entry.target);
      }
    }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });

    function initHomeReveal() {
      if (reducedMotion.matches) return;
      document.documentElement.classList.add('js-scroll');
      const vh = window.innerHeight;
      const isDesktop = desktop.matches;
      homeTargets.forEach((el, i) => {
        el.classList.add('scroll-reveal');
        el.style.setProperty('--reveal-delay', isDesktop ? `${(i % 4) * 85}ms` : '0ms');
        if (el.getBoundingClientRect().top < vh * 0.92) {
          el.classList.add('is-visible');
        } else {
          homeObserver.observe(el);
        }
      });
      main.querySelectorAll('.home-showcase-panel, .home-editorial figure').forEach(el => {
        el.classList.add('image-reveal');
      });
    }

    function revealAllHome() {
      homeObserver.disconnect();
      homeTargets.forEach(el => el.classList.add('is-visible'));
    }

    initHomeReveal();
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) revealAllHome();
      else initHomeReveal();
    });
    window.addEventListener('pageshow', event => { if (event.persisted) revealAllHome(); });

    const hero = main.querySelector('.home-hero');
    const cypressSection = main.querySelector('.home-cypress-transition');
    const cypressPhoto = main.querySelector('.home-cypress-photo');
    const pathwaySection = main.querySelector('.home-pathway');
    const processSteps = main.querySelector('.home-process-layout');
    const collectionPanels = [...main.querySelectorAll('.home-showcase-panel')];
    let queued = false;

    if (processSteps) {
      let dragStartX = 0;
      let dragScrollLeft = 0;
      let draggingProcess = false;
      processSteps.addEventListener('pointerdown', event => {
        if (event.pointerType !== 'mouse' || event.button !== 0 || processSteps.scrollWidth <= processSteps.clientWidth) return;
        draggingProcess = true;
        dragStartX = event.clientX;
        dragScrollLeft = processSteps.scrollLeft;
        processSteps.classList.add('is-dragging');
        processSteps.setPointerCapture(event.pointerId);
      });
      processSteps.addEventListener('pointermove', event => {
        if (draggingProcess) processSteps.scrollLeft = dragScrollLeft - (event.clientX - dragStartX);
      });
      const stopProcessDrag = () => {
        draggingProcess = false;
        processSteps.classList.remove('is-dragging');
      };
      processSteps.addEventListener('pointerup', stopProcessDrag);
      processSteps.addEventListener('pointercancel', stopProcessDrag);
      processSteps.addEventListener('lostpointercapture', stopProcessDrag);
    }

    function paintHomeScroll() {
      queued = false;
      if (reducedMotion.matches) {
        if (hero) hero.style.removeProperty('--hero-scroll-offset');
        if (cypressPhoto) cypressPhoto.style.transform = '';
        if (pathwaySection) pathwaySection.style.removeProperty('--home-pathway-scroll-y');
        collectionPanels.forEach(panel => panel.querySelector('img')?.style.removeProperty('--home-card-scroll-y'));
        return;
      }
      if (hero) {
        const rect = hero.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, -rect.top / rect.height));
        const distance = Math.min(48, rect.height * 0.055) * progress;
        hero.style.setProperty('--hero-scroll-offset', `${distance.toFixed(2)}px`);
      }
      if (cypressSection && cypressPhoto) {
        const r = cypressSection.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          const factor = desktop.matches ? 0.13 : 0.08;
          const scale = desktop.matches ? 1.12 : 1.08;
          const offset = (window.innerHeight / 2 - (r.top + r.height / 2)) * factor;
          cypressPhoto.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0) scale(${scale})`;
        }
      }
      if (pathwaySection) {
        if (!mobile.matches) {
          pathwaySection.style.removeProperty('--home-pathway-scroll-y');
        } else {
          const rect = pathwaySection.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < window.innerHeight) {
            const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
            const offset = (progress - 0.5) * 150;
            pathwaySection.style.setProperty('--home-pathway-scroll-y', `${offset.toFixed(1)}px`);
          } else {
            pathwaySection.style.removeProperty('--home-pathway-scroll-y');
          }
        }
      }
      collectionPanels.forEach(panel => {
        const image = panel.querySelector('img');
        if (!image) return;
        if (!mobile.matches) {
          image.style.removeProperty('--home-card-scroll-y');
          return;
        }
        const rect = panel.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
          image.style.removeProperty('--home-card-scroll-y');
          return;
        }
        const distanceFromCenter = window.innerHeight / 2 - (rect.top + rect.height / 2);
        const offset = Math.max(-7, Math.min(7, distanceFromCenter * 0.035));
        image.style.setProperty('--home-card-scroll-y', `${offset.toFixed(1)}px`);
      });
    }

    function requestHomePaint() {
      if (!queued) {
        queued = true;
        requestAnimationFrame(paintHomeScroll);
      }
    }

    window.addEventListener('scroll', requestHomePaint, { passive: true });
    window.addEventListener('resize', requestHomePaint, { passive: true });
    window.addEventListener('pageshow', requestHomePaint);
    reducedMotion.addEventListener('change', requestHomePaint);
    mobile.addEventListener('change', requestHomePaint);
    desktop.addEventListener('change', () => { initHomeReveal(); requestHomePaint(); });
    requestHomePaint();
    return;
  }

  if (document.body.classList.contains('about-page')) {
    const aboutTargets = main.querySelectorAll(
      '.about-welcome-media, .about-welcome-copy, .about-trust-pillar, .about-mv-header, .about-mv-card, .about-stat, .about-assurance-item, .brand-intro, .brand-photo, .brand-enquiry-inner'
    );
    const aboutObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        aboutObserver.unobserve(entry.target);
      }
    }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });

    function initAboutReveal() {
      if (reducedMotion.matches) return;
      document.documentElement.classList.add('js-scroll');
      const vh = window.innerHeight;
      const isDesktop = desktop.matches;
      aboutTargets.forEach((el, i) => {
        el.classList.add('scroll-reveal');
        el.style.setProperty('--reveal-delay', isDesktop ? `${(i % 4) * 85}ms` : '0ms');
        if (el.getBoundingClientRect().top < vh * 0.92) {
          el.classList.add('is-visible');
        } else {
          aboutObserver.observe(el);
        }
      });
      main.querySelectorAll('.about-welcome-figure, .brand-photo').forEach(el => {
        el.classList.add('image-reveal');
      });
    }

    function revealAllAbout() {
      aboutObserver.disconnect();
      aboutTargets.forEach(el => el.classList.add('is-visible'));
    }

    initAboutReveal();
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) revealAllAbout();
      else initAboutReveal();
    });
    window.addEventListener('pageshow', event => { if (event.persisted) revealAllAbout(); });

    const aboutHero = main.querySelector('.brand-hero');
    const stackCards = [...main.querySelectorAll('[data-stack-card]')];
    let aboutQueued = false;
    function paintAboutScroll() {
      aboutQueued = false;
      if (reducedMotion.matches || !aboutHero) {
        if (aboutHero) aboutHero.style.removeProperty('--about-hero-y');
        stackCards.forEach(item => {
          const card = item.querySelector('.brand-card');
          if (card) {
            card.style.removeProperty('transform');
            card.style.removeProperty('opacity');
          }
        });
        return;
      }
      const rect = aboutHero.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -rect.top / rect.height));
      const distance = Math.min(44, rect.height * 0.055) * progress;
      aboutHero.style.setProperty('--about-hero-y', `${distance.toFixed(2)}px`);

      const isMobile = window.innerWidth <= 768;
      const stickyTop = isMobile ? 76 : window.innerWidth <= 1024 ? 82 : 94;
      const stackHeight = isMobile
        ? Math.min(window.innerHeight * 0.70, 600)
        : Math.min(window.innerHeight * 0.78, 710);
      stackCards.forEach((item, index) => {
        const card = item.querySelector('.brand-card');
        if (!card) return;
        const next = stackCards[index + 1];
        if (!next) {
          card.style.removeProperty('transform');
          card.style.removeProperty('opacity');
          return;
        }
        const nextTop = next.getBoundingClientRect().top;
        const progress = Math.min(1, Math.max(0, (stickyTop + stackHeight - nextTop) / stackHeight));
        const scale = 1 - progress * 0.035;
        const lift = progress * -14;
        const tilt = progress * -1.25;
        card.style.transform = `perspective(1400px) translate3d(0, ${lift.toFixed(2)}px, 0) rotateX(${tilt.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.style.opacity = String(1 - progress * 0.12);
      });
    }
    function requestAboutPaint() {
      if (!aboutQueued) {
        aboutQueued = true;
        requestAnimationFrame(paintAboutScroll);
      }
    }
    window.addEventListener('scroll', requestAboutPaint, { passive: true });
    window.addEventListener('resize', requestAboutPaint, { passive: true });
    window.addEventListener('pageshow', requestAboutPaint);
    reducedMotion.addEventListener('change', requestAboutPaint);
    desktop.addEventListener('change', () => { initAboutReveal(); requestAboutPaint(); });
    requestAboutPaint();
    return;
  }

  const selector = '.section-header, .home-collections-grid > article, .home-pathway-grid > div, .collection-featured-grid > *, .collection-detail-grid > *, .collection-editorial-copy, #kitchen-grid > *, .intro-grid, .statement-content, .showroom-copy, .journal-grid > article';
  const seen = new WeakSet();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('is-pending');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.06, rootMargin: '0px 0px 24px 0px' });

  function register() {
    if (reducedMotion.matches) return;
    const nodes = main.querySelectorAll(selector);
    const windowH = window.innerHeight;
    const toObserve = [];
    nodes.forEach(node => {
      if (!seen.has(node)) {
        seen.add(node);
        toObserve.push({ node, top: node.getBoundingClientRect().top });
      }
    });
    toObserve.forEach(({ node, top }, index) => {
      if (top < windowH) return;
      node.style.setProperty('--collection-motion-delay', `${(index % 4) * 50}ms`);
      node.classList.add('collection-motion', 'is-pending');
      observer.observe(node);
    });
  }
  register();
  // Gallery filters rebuild their cards; observe only this existing dynamic grid.
  const grid = document.getElementById('kitchen-grid');
  if (grid) new MutationObserver(register).observe(grid, { childList: true });
  function revealAll() {
    observer.disconnect();
    main.querySelectorAll('.is-pending').forEach(node => node.classList.remove('is-pending'));
  }
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) revealAll();
    else register();
  });
  // Never leave restored browser-history content hidden.
  window.addEventListener('pageshow', event => { if (event.persisted) revealAll(); });

  // Gentle image depth on desktop. A shared hero variable also applies to new slider images.
  const hero = main.querySelector('.home-hero, .collection-hero');
  if (!hero) return;
  let frame = 0;
  function paintHero() {
    frame = 0;
    if (reducedMotion.matches || !desktop.matches) {
      hero.style.removeProperty('--hero-scroll-offset');
      return;
    }
    const rect = hero.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, -rect.top / rect.height));
    // Stay inside the image overscan so no empty edges appear while scrolling.
    const distance = Math.min(24, rect.height * .025) * progress;
    hero.style.setProperty('--hero-scroll-offset', `${distance.toFixed(2)}px`);
  }
  function queueHero() {
    if (!desktop.matches || reducedMotion.matches) return;
    if (!frame) frame = requestAnimationFrame(paintHero);
  }
  window.addEventListener('scroll', queueHero, { passive: true });
  window.addEventListener('resize', queueHero, { passive: true });
  window.addEventListener('pageshow', queueHero);
  reducedMotion.addEventListener('change', queueHero);
  desktop.addEventListener('change', queueHero);
  queueHero();
})();

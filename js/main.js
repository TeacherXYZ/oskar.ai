/* ============================================================
   oskar.ai – main.js
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Theme ---------- */
  const THEME_KEY = 'oskar-theme';
  const themeToggle = document.getElementById('themeToggle');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeToggle) themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    localStorage.setItem(THEME_KEY, theme);
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  initTheme();

  /* ---------- Navbar scroll ---------- */
  const navbar = document.querySelector('.navbar');
  function handleScroll() {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    }
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
    }
  }
  window.addEventListener('scroll', handleScroll, { passive: true });

  /* ---------- Active nav link ---------- */
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  const sections = [];
  navLinks.forEach(link => {
    const id = link.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if (el) sections.push({ link, el });
  });

  function updateActiveLink() {
    let closest = null;
    let closestDist = Infinity;
    sections.forEach(({ link, el }) => {
      const rect = el.getBoundingClientRect();
      const dist = Math.abs(rect.top - 90);
      if (dist < closestDist) { closestDist = dist; closest = link; }
    });
    navLinks.forEach(l => l.classList.remove('active'));
    if (closest) closest.classList.add('active');
  }
  window.addEventListener('scroll', updateActiveLink, { passive: true });

  /* ---------- Mobile menu ---------- */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });

    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- Scroll-to-top ---------- */
  const scrollTopBtn = document.getElementById('scrollTop');
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---------- Intersection Observer – fade-up ---------- */
  const fadeEls = document.querySelectorAll('.fade-up');
  if ('IntersectionObserver' in window && fadeEls.length) {
    const io = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } }),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    fadeEls.forEach(el => io.observe(el));
  } else {
    fadeEls.forEach(el => el.classList.add('visible'));
  }

  /* ---------- Counter animation ---------- */
  function animateCounters() {
    document.querySelectorAll('[data-count]').forEach(el => {
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      let start = 0;
      const duration = 1800;
      const step = timestamp => {
        if (!start) start = timestamp;
        const progress = Math.min((timestamp - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target).toLocaleString('de-DE') + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  if ('IntersectionObserver' in window) {
    const statsEl = document.querySelector('.hero-stats');
    if (statsEl) {
      const once = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) { animateCounters(); once.disconnect(); }
      }, { threshold: 0.5 });
      once.observe(statsEl);
    }
  } else {
    animateCounters();
  }

  /* ---------- Progress bar animation ---------- */
  function animateProgressBars() {
    document.querySelectorAll('.progress-fill[data-width]').forEach(bar => {
      bar.style.width = bar.dataset.width + '%';
    });
  }

  if ('IntersectionObserver' in window) {
    const heroCard = document.querySelector('.card-main');
    if (heroCard) {
      const once = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) { animateProgressBars(); once.disconnect(); }
      }, { threshold: 0.1 });
      once.observe(heroCard);
    }
  } else {
    animateProgressBars();
  }

  /* ---------- Newsletter form ---------- */
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterSuccess = document.getElementById('newsletterSuccess');

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', e => {
      e.preventDefault();
      const email = newsletterForm.querySelector('input[type="email"]').value;
      if (!email) return;
      newsletterForm.style.display = 'none';
      if (newsletterSuccess) {
        newsletterSuccess.style.display = 'flex';
      }
    });
  }

  /* ---------- Cookie banner ---------- */
  const COOKIE_KEY = 'oskar-cookies';
  const cookieBanner = document.getElementById('cookieBanner');

  function initCookieBanner() {
    if (!cookieBanner) return;
    if (localStorage.getItem(COOKIE_KEY)) {
      cookieBanner.classList.add('hidden');
      return;
    }
    setTimeout(() => cookieBanner.classList.add('visible'), 1500);
  }

  document.getElementById('cookieAccept')?.addEventListener('click', () => {
    localStorage.setItem(COOKIE_KEY, 'accepted');
    cookieBanner.classList.remove('visible');
    setTimeout(() => cookieBanner.classList.add('hidden'), 400);
  });

  document.getElementById('cookieDecline')?.addEventListener('click', () => {
    localStorage.setItem(COOKIE_KEY, 'declined');
    cookieBanner.classList.remove('visible');
    setTimeout(() => cookieBanner.classList.add('hidden'), 400);
  });

  initCookieBanner();

  /* ---------- Discussion items hover sound indicator ---------- */
  document.querySelectorAll('.discussion-item').forEach(item => {
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') item.click();
    });
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
  });
})();

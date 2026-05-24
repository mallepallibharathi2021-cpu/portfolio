/* =====================================================
   Portfolio Script — Mallepalli Bharathi
   - Smooth interactive cursor (rAF-based, no jank)
   - Scroll reveal via IntersectionObserver (zero-cost)
   - All effects respect prefers-reduced-motion
   ===================================================== */

(function () {
  'use strict';

  // ---------- Year ----------
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Detect touch / no-hover devices ----------
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  // ---------- Custom Cursor (desktop only) ----------
  if (!isTouch) {
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');

    // Target positions (where the cursor actually is)
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;

    // Current eased positions
    let dotX = targetX, dotY = targetY;
    let ringX = targetX, ringY = targetY;

    // Easing factors — dot follows tightly, ring lags for trailing effect
    const dotEase = 0.45;
    const ringEase = 0.18;

    let ticking = false;

    function onMove(e) {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(render);
      }
    }

    function render() {
      // Lerp toward target
      dotX += (targetX - dotX) * dotEase;
      dotY += (targetY - dotY) * dotEase;
      ringX += (targetX - ringX) * ringEase;
      ringY += (targetY - ringY) * ringEase;

      // translate3d forces GPU compositing → silky smooth
      dot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;

      // Keep animating if we haven't settled
      const dx = Math.abs(targetX - ringX);
      const dy = Math.abs(targetY - ringY);
      if (dx > 0.1 || dy > 0.1) {
        requestAnimationFrame(render);
      } else {
        ticking = false;
      }
    }

    window.addEventListener('mousemove', onMove, { passive: true });

    // Hover interactions — grow ring on interactive elements
    document.querySelectorAll('[data-cursor="hover"], a, button').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        ring.classList.add('hover');
        dot.classList.add('hover');
      });
      el.addEventListener('mouseleave', () => {
        ring.classList.remove('hover');
        dot.classList.remove('hover');
      });
    });

    // Hide cursor when it leaves the viewport
    document.addEventListener('mouseleave', () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    });
  }

  // ---------- Scroll Reveal ----------
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !reduced) {
    const reveals = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Tiny stagger if multiple siblings come in together
          const siblings = entry.target.parentElement?.querySelectorAll('.reveal');
          if (siblings && siblings.length > 1) {
            const idx = Array.from(siblings).indexOf(entry.target);
            entry.target.style.transitionDelay = `${Math.min(idx * 60, 240)}ms`;
          }
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    reveals.forEach((el) => io.observe(el));
  } else {
    // Fallback: show everything immediately
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
  }

  // ---------- Resume Modal ----------
  const resumeModal = document.getElementById('resumeModal');
  const openResumeBtn = document.getElementById('openResume');

  function openResume() {
    if (!resumeModal) return;
    resumeModal.classList.add('open');
    resumeModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    const sheet = resumeModal.querySelector('.resume-paper');
    if (sheet) sheet.scrollTop = 0;
  }
  function closeResume() {
    if (!resumeModal) return;
    resumeModal.classList.remove('open');
    resumeModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  if (openResumeBtn) openResumeBtn.addEventListener('click', openResume);
  if (resumeModal) {
    resumeModal.querySelectorAll('[data-close]').forEach((el) => {
      el.addEventListener('click', closeResume);
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && resumeModal?.classList.contains('open')) closeResume();
  });

  // ---------- Smooth anchor offset (account for fixed nav) ----------
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#' || href.length < 2) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const navHeight = document.querySelector('.nav')?.offsetHeight || 0;
      const top = target.getBoundingClientRect().top + window.pageYOffset - navHeight + 10;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

})();

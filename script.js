/* ============================================================
   BIRTHDAY SITE — INTERACTIONS
============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 720px)').matches;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;

  /* ----------------------------------------------------------
     1. LOADER
  ---------------------------------------------------------- */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('is-hidden');
    }, 600);
  });
  setTimeout(() => loader.classList.add('is-hidden'), 2600);


  /* ----------------------------------------------------------
     2. CUSTOM CURSOR (desktop / fine pointer only)
  ---------------------------------------------------------- */
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');
  const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (supportsFinePointer && !prefersReducedMotion && cursorDot && cursorRing) {
    let dotX = 0, dotY = 0, ringX = 0, ringY = 0;
    let mouseX = 0, mouseY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function animateCursor() {
      dotX += (mouseX - dotX) * 0.35;
      dotY += (mouseY - dotY) * 0.35;
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;

      cursorDot.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%,-50%)`;
      cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%,-50%)`;
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    const interactiveEls = document.querySelectorAll('a, button, .reason-card, .memory-card, .player-card');
    interactiveEls.forEach((el) => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('is-active'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-active'));
    });
  }


  /* ----------------------------------------------------------
     3. SCROLL PROGRESS BAR
  ---------------------------------------------------------- */
  const scrollFill = document.getElementById('scrollFill');
  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollFill.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();


  /* ----------------------------------------------------------
     4. RIBBON RAIL
  ---------------------------------------------------------- */
  const ribbonRail = document.querySelector('.ribbon-rail');
  const seals = document.querySelectorAll('.ribbon-seal');

  function positionSeals() {
    if (ribbonRail) {
      ribbonRail.style.height = `${document.documentElement.scrollHeight}px`;
    }
    seals.forEach((seal) => {
      const id = seal.dataset.seal;
      const target = document.getElementById(id);
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const sectionCenter = rect.top + window.scrollY + rect.height / 2;
      seal.style.top = `${sectionCenter}px`;
    });
  }

  // IMPROVED: debounced resize + orientation change
  let resizeTimer;
  function debouncedPositionSeals() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(positionSeals, 120);
  }

  positionSeals();
  window.addEventListener('resize', debouncedPositionSeals);
  window.addEventListener('orientationchange', debouncedPositionSeals);
  window.addEventListener('load', positionSeals);
  setTimeout(positionSeals, 1000);
  // Recalculate after images load
  window.addEventListener('load', () => setTimeout(positionSeals, 2500));

  const sealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const seal = document.querySelector(`.ribbon-seal[data-seal="${entry.target.id}"]`);
      if (!seal) return;
      if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
        seal.classList.add('is-passed');
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40% 0px' });

  document.querySelectorAll('main section[id]').forEach((sec) => sealObserver.observe(sec));


  /* ----------------------------------------------------------
     5. SCROLL-TRIGGERED REVEALS
  ---------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const delay = (entry.target.dataset.staggerIndex || 0) * 80;
        setTimeout(() => entry.target.classList.add('is-visible'), delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: isMobile ? 0.08 : 0.15,
    rootMargin: '0px 0px -8% 0px'
  });

  document.querySelectorAll('.reasons-grid, .gallery-grid, .admire-timeline, .player-list').forEach((grid) => {
    Array.from(grid.children).forEach((child, i) => {
      child.dataset.staggerIndex = i;
    });
  });

  revealEls.forEach((el) => revealObserver.observe(el));


  /* ----------------------------------------------------------
     6. FLOATING PARTICLES
     IMPROVED: fewer particles on mobile for performance,
     disabled entirely if user prefers reduced motion.
  ---------------------------------------------------------- */
  function spawnParticles(container, count) {
    if (!container) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = container.id === 'finaleParticles' ? 'finale-particle' : 'hero-particle';
      const size = 3 + Math.random() * 6;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.left = `${Math.random() * 100}%`;
      p.style.setProperty('--drift', `${(Math.random() - 0.5) * 80}px`);
      const duration = 9 + Math.random() * 10;
      p.style.animationDuration = `${duration}s`;
      p.style.animationDelay = `${Math.random() * duration}s`;
      container.appendChild(p);
    }
  }

  if (!prefersReducedMotion) {
    const heroCount = isMobile ? 14 : 28;
    const finaleCount = isMobile ? 12 : 24;
    spawnParticles(document.getElementById('heroParticles'), heroCount);
    spawnParticles(document.getElementById('finaleParticles'), finaleCount);
  }


  /* ----------------------------------------------------------
     7. SCROLL CUE BUTTON
  ---------------------------------------------------------- */
  const scrollCue = document.getElementById('scrollCue');
  if (scrollCue) {
    scrollCue.addEventListener('click', () => {
      const special = document.getElementById('special');
      if (special) special.scrollIntoView({ behavior: 'smooth' });
    });
  }


  /* ----------------------------------------------------------
     8. CUSTOM AUDIO PLAYERS
     IMPROVED: added touch event support for seeking on mobile
  ---------------------------------------------------------- */
  const playerCards = document.querySelectorAll('.player-card');
  let currentlyPlaying = null;

  function formatTime(seconds) {
    if (!isFinite(seconds) || isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function seekToPosition(audio, bar, clientX) {
    if (!audio.duration) return;
    const rect = bar.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    audio.currentTime = pct * audio.duration;
  }

  playerCards.forEach((card) => {
    const audio = card.querySelector('.player-audio');
    const toggle = card.querySelector('.player-toggle');
    const bar = card.querySelector('.player-bar');
    const fill = card.querySelector('.player-bar-fill');
    const handle = card.querySelector('.player-bar-handle');
    const currentLabel = card.querySelector('.player-current');
    const durationLabel = card.querySelector('.player-duration');

    audio.addEventListener('loadedmetadata', () => {
      if (isFinite(audio.duration)) {
        durationLabel.textContent = formatTime(audio.duration);
      }
    });

    toggle.addEventListener('click', () => {
      if (audio.paused) {
        if (currentlyPlaying && currentlyPlaying !== card) {
          const otherAudio = currentlyPlaying.querySelector('.player-audio');
          otherAudio.pause();
          currentlyPlaying.classList.remove('is-playing');
        }
        audio.play().catch(() => {});
        card.classList.add('is-playing');
        currentlyPlaying = card;
      } else {
        audio.pause();
        card.classList.remove('is-playing');
        currentlyPlaying = null;
      }
    });

    audio.addEventListener('timeupdate', () => {
      const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
      fill.style.width = `${pct}%`;
      handle.style.left = `${pct}%`;
      currentLabel.textContent = formatTime(audio.currentTime);
    });

    audio.addEventListener('ended', () => {
      card.classList.remove('is-playing');
      fill.style.width = '0%';
      handle.style.left = '0%';
      currentLabel.textContent = '0:00';
      currentlyPlaying = null;
    });

    // Click-to-seek (desktop)
    bar.addEventListener('click', (e) => {
      seekToPosition(audio, bar, e.clientX);
    });

    // Touch-to-seek (mobile)
    let isTouchSeeking = false;
    bar.addEventListener('touchstart', (e) => {
      isTouchSeeking = true;
      const touch = e.touches[0];
      seekToPosition(audio, bar, touch.clientX);
    }, { passive: true });

    bar.addEventListener('touchmove', (e) => {
      if (!isTouchSeeking) return;
      const touch = e.touches[0];
      seekToPosition(audio, bar, touch.clientX);
    }, { passive: true });

    bar.addEventListener('touchend', () => {
      isTouchSeeking = false;
    }, { passive: true });
  });

});
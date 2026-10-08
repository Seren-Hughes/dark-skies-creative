window.addEventListener('DOMContentLoaded', () => {
  window.scrollTo(0, 0);

  const loadingState = document.getElementById('loadingState');
  const eryriImage = document.getElementById('eryriImage');
  const beginPrompt = document.getElementById('beginPrompt');
  const scrollPrompt = document.getElementById('scrollPrompt');
  const heroGradient = document.getElementById('heroGradient');
  const silhouette = document.getElementById('silhouette');
  const heroContent = document.getElementById('heroContent');
  const heroPartTwo = document.getElementById('heroPartTwo');
  const partTwoPrompt = document.getElementById('partTwoPrompt');
  const starsEl = document.getElementById('stars');
  const h1 = document.getElementById('h1');
  const h2 = document.getElementById('h2');
  const ptH3 = heroPartTwo.querySelector('h3');
  const ptP = heroPartTwo.querySelector('p');
  const ptButtons = heroPartTwo.querySelector('.hero-buttons');
  const siteNav = document.getElementById('siteNav');

  // ---------- Image preload + intro ---------- //
  const preloadImg = new Image();
  preloadImg.onload = preloadImg.onerror = () => {
    loadingState.classList.add('hidden');
    beginPrompt.classList.add('visible');
  };
  preloadImg.src = 'assets/images/eryri-dark-skies.jpg';

  beginPrompt.addEventListener('click', () => {
    beginPrompt.classList.remove('visible');
    eryriImage.classList.add('fade-out');
    setTimeout(() => h1.classList.add('reveal'), 1900);
    setTimeout(() => h2.classList.add('reveal'), 4000);
    setTimeout(() => scrollPrompt.classList.add('reveal'), 5400);
    setTimeout(() => document.body.classList.remove('intro-locked'), 6000);
  }, { once: true });

  // ---------- Lower starfield ----------//
  function buildLowerStars() {
    const lower = document.createElement('div');
    lower.className = 'stars-lower';
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 60; i++) {
      const star = document.createElement('div');
      const size = (Math.random() * 1.6 + 0.8).toFixed(2);
      star.className = Math.random() < 0.12 ? 'star bright' : 'star';
      star.style.cssText = `
        width:${size}px; height:${size}px;
        left:${(Math.random() * 100).toFixed(2)}%;
        top:${(55 + Math.random() * 40).toFixed(2)}%;
        animation-delay:${(Math.random() * 4).toFixed(2)}s;
        animation-duration:${(2.8 + Math.random() * 3).toFixed(2)}s;
      `;
      frag.appendChild(star);
    }
    lower.appendChild(frag);
    starsEl.parentElement.appendChild(lower);
    return lower;
  }

  const starsLower = buildLowerStars();

  // ---------- Forward transition (hero one to hero part two) ----------
  let transitionStarted = false;

  function runTransition() {
    if (transitionStarted) return;
    if (document.body.classList.contains('intro-locked')) return;
    transitionStarted = true;
    document.body.classList.add('transition-locked');

    // Hide hero part-one scroll prompt
    scrollPrompt.classList.remove('reveal');
    scrollPrompt.classList.add('hide');

    // Environment
    silhouette.classList.add('slide-out');
    heroContent.classList.add('exit');
    heroGradient.classList.add('deepen');
    starsEl.classList.add('rise');
    starsLower.classList.add('rise');
    setTimeout(() => starsLower.classList.add('reveal'), 400);

    // Stagger part-two content — same rhythm as h1 / h2
    setTimeout(() => {
      ptH3.classList.remove('hide');
      ptH3.classList.add('reveal');
    }, 1400);
    setTimeout(() => {
      ptP.classList.remove('hide');
      ptP.classList.add('reveal');
    }, 3000);
    setTimeout(() => {
      ptButtons.classList.remove('hide');
      ptButtons.classList.add('reveal');
      siteNav.classList.add('visible');
      heroPartTwo.style.pointerEvents = 'auto';
    }, 4200);

    // Show part-two scroll prompt then unlock
    setTimeout(() => {
    partTwoPrompt.classList.add('reveal');
    document.body.classList.remove('transition-locked');
    }, 5400);
  }

  // ---------- Reverse transition (part two → part one) ----------
  function reverseTransition() {
    if (!transitionStarted) return;
    if (document.body.classList.contains('transition-locked')) return;
    transitionStarted = false;
    document.body.classList.add('transition-locked');

    // Hide part-two
    heroPartTwo.style.pointerEvents = 'none';
    partTwoPrompt.classList.remove('reveal','hide');
    siteNav.classList.remove('visible');
    [ptH3, ptP, ptButtons].forEach(el => {
      el.classList.remove('reveal');
      el.classList.add('hide');
    });

    // Reverse environment
    heroGradient.classList.remove('deepen');
    starsEl.classList.remove('rise');
    starsLower.classList.remove('rise');
    starsLower.classList.remove('reveal');
    silhouette.classList.remove('slide-out');

    // Restore part-one content
    setTimeout(() => {
      heroContent.classList.remove('exit');
      [h1, h2].forEach(el => {
        el.classList.remove('reveal');
        void el.offsetWidth; // force reflow so animation restarts cleanly
        el.classList.add('reveal');
      });
    }, 700);

    // Restore part-one scroll prompt
    setTimeout(() => {
      scrollPrompt.classList.remove('hide');
      scrollPrompt.classList.add('reveal');
    }, 1800);

    setTimeout(() => document.body.classList.remove('transition-locked'), 2200);
  }

  // ---------- Input handling ----------
  let touchStartY = 0;

  function handleWheel(e) {
    const atTop = window.scrollY <= 1;

    if (e.deltaY > 0 && !transitionStarted && atTop) {
      e.preventDefault();
      runTransition();
      return;
    }

    if (e.deltaY < 0 && transitionStarted && atTop) {
      e.preventDefault();
      reverseTransition();
    }
  }

  function handleTouchStart(e) {
    touchStartY = e.touches[0].clientY;
  }

  function handleTouchMove(e) {
    const delta = touchStartY - e.touches[0].clientY;
    if (delta > 10 && !transitionStarted) {
      e.preventDefault();
      runTransition();
    }

    if (delta < -10 && transitionStarted) {
      e.preventDefault();
      reverseTransition();
    }
  }

  function updatePartTwoPrompt() {
  if (!transitionStarted) return;

  partTwoPrompt.classList.toggle(
    'hide',
    window.scrollY > 24
  );
}

window.addEventListener('scroll', updatePartTwoPrompt, {
  passive: true
});

  window.addEventListener('wheel', handleWheel, { passive: false });
  window.addEventListener('touchstart', handleTouchStart, { passive: true });
  window.addEventListener('touchmove', handleTouchMove, { passive: false });


// ─── Services Carousel ─────────────────────────────────────────

(function () {
  const wrapper = document.querySelector('.services__carousel-wrapper');
  const track   = document.querySelector('.services__carousel');
  const dots    = document.querySelectorAll('.services__scroll-hint span');

  if (!wrapper || !track) return;

  // ── How many cards visible at current breakpoint ──
  function visibleCount() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640)  return 2;
    return 1;
  }

  // ── Card width (including gap) ──
  function cardStepWidth() {
    const card = track.querySelector('.services__card');
    if (!card) return 0;
    const gap = parseFloat(getComputedStyle(track).gap) || 20;
    return card.offsetWidth + gap;
  }

  // ── Total scrollable steps ──
  function totalSteps() {
    const cards = track.querySelectorAll('.services__card');
    return Math.max(0, cards.length - visibleCount());
  }

  // ── Current step based on scroll position ──
  function currentStep() {
    const step = cardStepWidth();
    return step > 0 ? Math.round(wrapper.scrollLeft / step) : 0;
  }

  // ── Scroll to a given step ──
  function scrollToStep(step) {
    const steps = totalSteps();
    step = Math.max(0, Math.min(step, steps));
    wrapper.scrollTo({ left: step * cardStepWidth(), behavior: 'smooth' });
  }

  // ── Update dot indicators ──
  function updateDots() {
    const step  = currentStep();
    const steps = totalSteps();
    dots.forEach((dot, i) => {
      const active = steps === 0
        ? i === 0
        : i === Math.round((step / steps) * (dots.length - 1));
      dot.style.background = active
        ? 'var(--color-accent, #c8a96e)'
        : 'var(--color-border, #222)';
    });
  }

  // ── Arrow buttons (injected) ──
  const prevBtn = document.createElement('button');
  const nextBtn = document.createElement('button');
  prevBtn.className = 'services__arrow services__arrow--prev';
  nextBtn.className = 'services__arrow services__arrow--next';
  prevBtn.setAttribute('aria-label', 'Previous service');
  nextBtn.setAttribute('aria-label', 'Next service');
  prevBtn.innerHTML = '&#8592;';
  nextBtn.innerHTML = '&#8594;';

  const carouselSection = document.querySelector('.services');
  if (carouselSection) {
    const wrapperParent = wrapper.parentElement;
    wrapperParent.style.position = 'relative';
    wrapperParent.appendChild(prevBtn);
    wrapperParent.appendChild(nextBtn);
  }

  prevBtn.addEventListener('click', () => scrollToStep(currentStep() - 1));
  nextBtn.addEventListener('click', () => scrollToStep(currentStep() + 1));

  // ── Update arrows visibility ──
  function updateArrows() {
    const step  = currentStep();
    const steps = totalSteps();
    prevBtn.style.opacity = step <= 0       ? '0.2' : '1';
    nextBtn.style.opacity = step >= steps   ? '0.2' : '1';
    prevBtn.style.pointerEvents = step <= 0     ? 'none' : 'auto';
    nextBtn.style.pointerEvents = step >= steps ? 'none' : 'auto';
  }

  // ── Mouse drag to scroll ──
  let isDragging = false;
  let startX     = 0;
  let startLeft  = 0;

  wrapper.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX     = e.pageX;
    startLeft  = wrapper.scrollLeft;
    wrapper.style.cursor = 'grabbing';
    wrapper.style.userSelect = 'none';
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    wrapper.scrollLeft = startLeft - (e.pageX - startX);
  });

  window.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    wrapper.style.cursor = 'grab';
    wrapper.style.userSelect = '';
    // snap to nearest step on release
    scrollToStep(currentStep());
  });

  // ── Sync dots and arrows on scroll ──
  wrapper.addEventListener('scroll', () => {
    updateDots();
    updateArrows();
  }, { passive: true });

  // ── Recalculate on resize ──
  window.addEventListener('resize', () => {
    updateDots();
    updateArrows();
  });

  // ── Init ──
  updateDots();
  updateArrows();
})();

});
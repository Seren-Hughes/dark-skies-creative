window.addEventListener('DOMContentLoaded', () => {
  // Deep links (for example, back from a resource post) keep their fragment;
  // only a plain landing starts at the top.
  const hashTarget = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
  if (!hashTarget) window.scrollTo(0, 0);

  // Lifts the intro lock once the reveals finish. Only bare and #home
  // landings reach here — section landings bypass the intro altogether below.
  function liftIntroLock() {
    document.body.classList.remove('intro-locked');
    if (hashTarget) {
      hashTarget.scrollIntoView();
      if (hashTarget.id !== 'home') enterPartTwoNow();
    }
  }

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
  const themeToggle = document.getElementById('themeToggle');

  const transitionTimers = new Set();

  function scheduleTransition(callback, delay, instant = false) {
    if (instant) {
      callback();
      return;
    }
    const timer = setTimeout(() => {
      transitionTimers.delete(timer);
      callback();
    }, delay);

    transitionTimers.add(timer);
  }

  function cancelTransitionTimers() {
    transitionTimers.forEach(clearTimeout);
    transitionTimers.clear();
  }

  // Declared here, with the timers, because deep landings can start part two from the intro branch below.
  let transitionStarted = false;

  // Built before the intro branch below, whose deep-link path can enter part two at once.
  const starsLower = buildLowerStars();

  // ---------- Image preload + intro ---------- //
  // How long a return visit skips the Eryri photo for (5 hours, stored in localStorage
  // so closing the tab does not end it). Keep in step with the head script in index.html.
  const introSessionMs = 5 * 60 * 60 * 1000;

  function hasSeenIntro() {
    try {
      const seenAt = window.localStorage.getItem('dark-skies-intro-seen-at');
      return !!seenAt && Date.now() - Number(seenAt) < introSessionMs;
    } catch (error) {
      return false;
    }
  }

  function rememberIntro() {
    try {
      window.localStorage.setItem('dark-skies-intro-seen-at', String(Date.now()));
    } catch (error) {
      /* Storage unavailable — the photo simply shows again next visit. */
    }
  }

  // Section landings (/#contact and the like) bypass the intro entirely: the
  // photo and its scroll lock belong only to bare and #home landings. Holding
  // the lock here stranded a restored tab at the section — fragment-scrolled
  // into place, locked, with the begin prompt off-screen at the top. Settle
  // straight onto the section, unlocked, with the hero state completed.
  if (hashTarget && hashTarget.id !== 'home') {
    eryriImage.style.display = 'none';
    loadingState.style.display = 'none';
    beginPrompt.style.display = 'none';
    rememberIntro();
    document.body.classList.remove('intro-locked');
    h1.classList.add('reveal');
    h2.classList.add('reveal');
    scrollPrompt.classList.add('reveal');
    themeToggle.classList.add('visible');
    hashTarget.scrollIntoView({ behavior: 'instant' });
    enterPartTwoNow();
  } else if (hasSeenIntro()) {
    // Return visit: no photo, no tap-to-begin — but the scroll lock stays held until
    // the title reveals have finished, so scrolling mid-reveal cannot jump the hero
    // transition in early. The head script has already hidden the photo before paint
    // (html.intro-seen); the inline display settings cover any timing difference.
    eryriImage.style.display = 'none';
    loadingState.style.display = 'none';
    beginPrompt.style.display = 'none';
    setTimeout(() => themeToggle.classList.add('visible'), 150);
    setTimeout(() => h1.classList.add('reveal'), 150);
    setTimeout(() => h2.classList.add('reveal'), 600);
    setTimeout(() => scrollPrompt.classList.add('reveal'), 1100);
    setTimeout(liftIntroLock, 2000);
  } else {
    // The photo is a real <img> in the markup, so it starts loading as soon as
    // the parser reaches it; here we only wait for that load to finish.
    const eryriPhoto = eryriImage.querySelector('img');
    const showBeginPrompt = () => {
      loadingState.classList.add('hidden');
      beginPrompt.classList.add('visible');
    };
    if (eryriPhoto.complete) {
      showBeginPrompt();
    } else {
      eryriPhoto.onload = eryriPhoto.onerror = showBeginPrompt;
    }

    beginPrompt.addEventListener('click', () => {
      rememberIntro();
      beginPrompt.classList.remove('visible');
      eryriImage.classList.add('fade-out');
      // The toggle fades in with the titles, not over the Eryri photo.
      setTimeout(() => themeToggle.classList.add('visible'), 1900);
      setTimeout(() => h1.classList.add('reveal'), 1900);
      setTimeout(() => h2.classList.add('reveal'), 4000);
      setTimeout(() => scrollPrompt.classList.add('reveal'), 5400);
      setTimeout(liftIntroLock, 6000);
    }, { once: true });
  }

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

  // ---------- Forward transition (hero one to hero part two) ----------

  function runTransition(instant = false) {
    if (transitionStarted) return;
    if (document.body.classList.contains('intro-locked')) return;

    cancelTransitionTimers();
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
    if (instant) {
      starsLower.classList.add('reveal');
    } else {
      setTimeout(() => starsLower.classList.add('reveal'), 400);
    }

    // Stagger part-two content — same rhythm as h1 / h2
    scheduleTransition(() => {
      ptH3.classList.remove('hide');
      ptH3.classList.add('reveal');
    }, 1400, instant);

    scheduleTransition(() => {
      ptP.classList.remove('hide');
      ptP.classList.add('reveal');
    }, 3000, instant);

    scheduleTransition(() => {
      ptButtons.classList.remove('hide');
      ptButtons.classList.add('reveal');
      siteNav.classList.add('visible');
      heroPartTwo.style.pointerEvents = 'auto';
    }, 4200, instant);

    // Show part-two scroll prompt then unlock
    scheduleTransition(() => {
      partTwoPrompt.classList.add('reveal');
      document.body.classList.remove('transition-locked');
    }, 5400, instant);
  }

  // Deep-linked landings jump straight to the settled part-two state, with no morph —
  // the visitor is already looking at the section they linked to.
  function enterPartTwoNow() {
    document.documentElement.classList.add('no-transitions');
    runTransition(true);
    void document.documentElement.offsetWidth;
    document.documentElement.classList.remove('no-transitions');
  }

  // ---------- Reverse transition (part two → part one) ----------
  function reverseTransition() {
    if (!transitionStarted) return;
    if (document.body.classList.contains('transition-locked')) return;
    cancelTransitionTimers();
    transitionStarted = false;
    document.body.classList.add('transition-locked');

    // Hide part-two
    heroPartTwo.style.pointerEvents = 'none';
    partTwoPrompt.classList.remove('reveal','hide');
    siteNav.classList.remove('visible');
    [ptH3, ptP, ptButtons].forEach((element) => {
      element.classList.remove('reveal', 'hide');
    });

    // Reverse environment
    heroGradient.classList.remove('deepen');
    starsEl.classList.remove('rise');
    starsLower.classList.remove('rise');
    starsLower.classList.remove('reveal');
    silhouette.classList.remove('slide-out');

    // Restore part-one content
    scheduleTransition(() => {
      heroContent.classList.remove('exit');

      [h1, h2].forEach((element) => {
        element.classList.remove('reveal');
        void element.offsetWidth;
        element.classList.add('reveal');
      });
    }, 700);

    scheduleTransition(() => {
      scrollPrompt.classList.remove('hide');
      scrollPrompt.classList.add('reveal');
    }, 1800);

    scheduleTransition(() => {
      document.body.classList.remove('transition-locked');
    }, 2200);
  }

  // ---------- Input handling ----------
  let touchStartY = 0;
  let reverseWheelIntent = 0;
  let reverseWheelReset;
  const reverseWheelThreshold = 240;

  function handleWheel(e) {
    const atTop = window.scrollY <= 1;

    if (e.deltaY > 0 && !transitionStarted && atTop) {
      e.preventDefault();
      runTransition();
      return;
    }

    if (e.deltaY < 0 && transitionStarted && atTop) {
      const delta = e.deltaMode === 1
        ? e.deltaY * 16
        : e.deltaMode === 2
          ? e.deltaY * window.innerHeight
          : e.deltaY;

      reverseWheelIntent += Math.abs(delta);

      clearTimeout(reverseWheelReset);
      reverseWheelReset = setTimeout(() => {
        reverseWheelIntent = 0;
      }, 180);

      if (reverseWheelIntent < reverseWheelThreshold) {
        return;
      }

      e.preventDefault();
      reverseWheelIntent = 0;
      reverseTransition();
    }
  }

  function handleTouchStart(e) {
    touchStartY = e.touches[0].clientY;
  }

  function handleTouchMove(e) {
    // Hero transitions only belong at the top of the page (as with the wheel
    // handler above) — deep in a section a swipe is just ordinary reading scroll.
    const atTop = window.scrollY <= 1;
    const delta = touchStartY - e.touches[0].clientY;
    if (delta > 10 && !transitionStarted && atTop) {
      e.preventDefault();
      runTransition();
    }

    if (delta < -100 && transitionStarted && atTop) {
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

  // ---------- Frozen tab recovery ----------
  // Returning to a tab the browser froze (notably iOS back-forward cache)
  // can leave timers pending at freeze time never firing, so a scroll lock
  // that was on then stays on indefinitely - loaded page, no scrolling,
  // until a manual reload. On a persisted restore, settle whichever state
  // was in progress instead of waiting on those timers. Before the intro
  // has begun (photo still awaiting its tap) there is nothing to settle.
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    if (!eryriImage.classList.contains('fade-out') && !hasSeenIntro()) return;

    cancelTransitionTimers();
    document.body.classList.remove('intro-locked', 'transition-locked');
    themeToggle.classList.add('visible');

    if (transitionStarted) {
      [ptH3, ptP, ptButtons].forEach((element) => {
        element.classList.remove('hide');
        element.classList.add('reveal');
      });
      siteNav.classList.add('visible');
      heroPartTwo.style.pointerEvents = 'auto';
      partTwoPrompt.classList.add('reveal');
      starsLower.classList.add('reveal');
    } else {
      heroContent.classList.remove('exit');
      silhouette.classList.remove('slide-out');
      heroGradient.classList.remove('deepen');
      starsEl.classList.remove('rise');
      starsLower.classList.remove('rise', 'reveal');
      scrollPrompt.classList.remove('hide');
      scrollPrompt.classList.add('reveal');
      h1.classList.add('reveal');
      h2.classList.add('reveal');
    }
  });

});
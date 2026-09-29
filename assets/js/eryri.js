window.addEventListener('DOMContentLoaded', () => {
  window.scrollTo(0, 0); // guard against a restored scroll position on reload

  const loadingState = document.getElementById('loadingState');
  const eryriImage = document.getElementById('eryriImage');
  const beginPrompt = document.getElementById('beginPrompt');
  const scrollPrompt = document.getElementById('scrollPrompt');

  const imagePath = 'assets/images/eryri-dark-skies.jpg';
  const preloadImg = new Image();

  preloadImg.onload = () => {
    loadingState.classList.add('hidden');
    beginPrompt.classList.add('visible');
  };

  preloadImg.onerror = () => {
    loadingState.classList.add('hidden');
    beginPrompt.classList.add('visible');
  };

  preloadImg.src = imagePath;

  beginPrompt.addEventListener('click', () => {
    beginPrompt.classList.remove('visible');
    eryriImage.classList.add('fade-out');

    const h1 = document.querySelector('.hero-content h1');
    const h2 = document.querySelector('.hero-content h2');


    setTimeout(() => h1.classList.add('reveal'), 1900);
    setTimeout(() => h2.classList.add('reveal'), 4000);
    setTimeout(() => scrollPrompt.classList.add('reveal'), 5400);
    setTimeout(() => {
      document.body.classList.remove('intro-locked');
    }, 6000);
  }, { once: true });

  const silhouette = document.querySelector('.silhouette');
  const heroPartTwo = document.querySelector('.hero-part-two');
  const introTitles = document.querySelectorAll('.hero-content h1, .hero-content h2');

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function updateScrollEffect() {
    // Don't run the transition logic until the intro has actually unlocked scrolling
    if (document.body.classList.contains('intro-locked')) return;

    const progress = clamp(window.scrollY / window.innerHeight, 0, 1);
    const titleProgress = clamp(
      window.scrollY / (window.innerHeight * 0.30), 0, 1);

    if (progress > 0) {
      scrollPrompt.classList.add('is-hidden');

      introTitles.forEach((title) => {
        title.style.animation = 'none';
      });
    }

    silhouette.style.transform = `translateY(${progress * 120}%)`;

    introTitles.forEach((title) => {
      title.style.opacity = String(1 - titleProgress);
      title.style.transform = `translateY(${-titleProgress * 50}px)`;
    });

    heroPartTwo.classList.toggle('is-visible', progress > 0.46);
  }

  window.addEventListener('scroll', updateScrollEffect, { passive: true });
  updateScrollEffect();
});
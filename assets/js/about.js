window.addEventListener('DOMContentLoaded', () => {
  const nameButton = document.querySelector('.about-name');
  if (!nameButton) return;
  const images = nameButton.querySelectorAll('.about-photo-stack img');
  if (!images.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let timer = null;

  function show(index) {
    images.forEach((image, i) => image.classList.toggle('is-active', i === index));
    current = index;
  }

  // Cycle through the photos only while the preview is open, and not at all
  // when reduced motion is preferred — the first photo simply stays.
  function startCycle() {
    if (timer || reducedMotion.matches || images.length < 2) return;
    timer = setInterval(() => show((current + 1) % images.length), 2500);
  }

  function stopCycle() {
    if (!timer) return;
    clearInterval(timer);
    timer = null;
  }

  function openPreview() {
    show(0);
    startCycle();
  }

  function closePreview() {
    if (!nameButton.classList.contains('photo-open')) stopCycle();
  }

  // A tap or click anywhere else dismisses a pinned preview, as does Escape.
  function closePinnedPreview() {
    if (!nameButton.classList.contains('photo-open')) return;
    nameButton.classList.remove('photo-open');
    nameButton.setAttribute('aria-expanded', 'false');
    stopCycle();
  }

  nameButton.addEventListener('mouseenter', openPreview);
  nameButton.addEventListener('mouseleave', closePreview);
  nameButton.addEventListener('focus', openPreview);
  nameButton.addEventListener('blur', closePreview);

  // Taps (and clicks) pin the preview open or closed, since touch has no hover.
  nameButton.addEventListener('click', () => {
    const open = nameButton.classList.toggle('photo-open');
    nameButton.setAttribute('aria-expanded', String(open));
    if (open) {
      startCycle();
    } else {
      stopCycle();
    }
  });

  document.addEventListener('click', (event) => {
    if (!nameButton.contains(event.target)) closePinnedPreview();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closePinnedPreview();
  });
});

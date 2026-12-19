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
    // Some mobile browsers (notably Safari) never fetch lazy images inside
    // the initially hidden preview, leaving an empty panel — force-load
    // them now that the preview is actually being shown.
    images.forEach((image) => {
      image.loading = 'eager';
    });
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
  // Opening must activate the first photo here too: some mobile browsers fire
  // click on tap without any preceding focus or mouseenter to do it.
  nameButton.addEventListener('click', () => {
    const open = nameButton.classList.toggle('photo-open');
    nameButton.setAttribute('aria-expanded', String(open));
    if (open) {
      openPreview();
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

window.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('themeToggle');

  // Keep the toggle's label and pressed state in step with the sky in use.
  function syncToggle() {
    const dusk = document.documentElement.dataset.theme === 'dusk';
    themeToggle.setAttribute('aria-pressed', String(dusk));
    themeToggle.setAttribute('aria-label', dusk ? 'Switch to night sky' : 'Switch to dusk sky');
  }

  themeToggle.addEventListener('click', () => {
    const dusk = document.documentElement.dataset.theme !== 'dusk';
    if (dusk) {
      document.documentElement.dataset.theme = 'dusk';
    } else {
      delete document.documentElement.dataset.theme;
    }
    // Remember the choice so the same sky is waiting on the next visit.
    try {
      window.localStorage.setItem('dark-skies-theme', dusk ? 'dusk' : 'night');
    } catch (error) {
      /* Storage unavailable — the sky still changes for this visit. */
    }
    syncToggle();
  });

  syncToggle();
});

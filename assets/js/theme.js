window.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('themeToggle');

  // Keep the toggle's label and pressed state in step with the sky in use.
  function syncToggle() {
    const dusk = document.documentElement.dataset.theme === 'dusk';
    themeToggle.setAttribute('aria-pressed', String(dusk));
    themeToggle.setAttribute('aria-label', dusk ? 'Switch to night sky' : 'Switch to dusk sky');
  }

  themeToggle.addEventListener('click', () => {
    if (document.documentElement.dataset.theme === 'dusk') {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = 'dusk';
    }
    syncToggle();
  });

  syncToggle();
});

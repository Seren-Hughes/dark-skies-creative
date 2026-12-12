window.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('themeToggle');

  // The toggle cycles through the three skies: night, then dusk, then light.
  const skies = ['night', 'dusk', 'light'];
  const nextLabel = {
    night: 'Switch to dusk sky',
    dusk: 'Switch to light sky',
    light: 'Switch to night sky'
  };

  function currentSky() {
    const theme = document.documentElement.dataset.theme;
    return skies.includes(theme) ? theme : 'night';
  }

  // The label names the sky the toggle switches to next, like the icon in the corner.
  function syncToggle() {
    themeToggle.setAttribute('aria-label', nextLabel[currentSky()]);
  }

  themeToggle.addEventListener('click', () => {
    const next = skies[(skies.indexOf(currentSky()) + 1) % skies.length];
    if (next === 'night') {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = next;
    }
    // Remember the choice so the same sky is waiting on the next visit.
    try {
      window.localStorage.setItem('dark-skies-theme', next);
    } catch (error) {
      /* Storage unavailable — the sky still changes for this visit. */
    }
    syncToggle();
  });

  syncToggle();
});

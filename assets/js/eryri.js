// Waits for the Eryri image to actually finish loading before showing the
// "tap to begin" prompt — avoids showing a half-loaded or blank image.
// Once the visitor taps/clicks anywhere, triggers the darken-and-fade
// sequence, then reveals the hero text afterward.

window.addEventListener('DOMContentLoaded', () => {
  const loadingState = document.getElementById('loadingState');
  const eryriImage = document.getElementById('eryriImage');
  const beginPrompt = document.getElementById('beginPrompt');
  const heroContent = document.getElementById('heroContent');

  const imagePath = 'assets/images/eryri-dark-skies.jpg';
  const preloadImg = new Image();

  preloadImg.onload = () => {
    loadingState.classList.add('hidden');
    beginPrompt.classList.add('visible');
  };

  preloadImg.onerror = () => {
    // show the prompt even if the image fails to load, so users can still interact with the page
    loadingState.classList.add('hidden');
    beginPrompt.classList.add('visible');
  };

  preloadImg.src = imagePath;

  beginPrompt.addEventListener('click', () => {
  beginPrompt.classList.remove('visible');
  eryriImage.classList.add('fade-out');

  const h1 = document.querySelector('.hero-content h1');
  const h2 = document.querySelector('.hero-content h2');
  const scrollPrompt = document.querySelector('#scrollPrompt');

  // hero h1 appears first
  setTimeout(() => {
    h1.classList.add('reveal');
  }, 1900); 

  // hero h2 follows after
  setTimeout(() => {
    h2.classList.add('reveal');
  }, 4000);

  // vertical dots scrollPrompt appears after h2
  setTimeout(() => {
    scrollPrompt.classList.add('reveal');
  }, 5400);
}, { once: true });



  
});
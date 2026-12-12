window.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  const submitButton = form.querySelector('.form-submit');

  // Send without leaving the page; the worker answers with JSON.
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    status.textContent = 'Sending…';
    status.classList.remove('success', 'error');
    submitButton.disabled = true;

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'send failed');
      }
      status.textContent = 'Thank you — your message is on its way. I will reply in person.';
      status.classList.add('success');
      form.reset();
    } catch (error) {
      status.textContent = error.message && error.message !== 'send failed'
        ? error.message
        : 'Sorry, that did not go through. Please email hello@darkskiescreative.co.uk instead.';
      status.classList.add('error');
    } finally {
      // Turnstile tokens are single-use, so clear the widget either way before a retry.
      if (window.turnstile) window.turnstile.reset();
      submitButton.disabled = false;
    }
  });
});

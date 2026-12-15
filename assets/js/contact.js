let turnstileWidget = null;
let pendingToken = null;

// Rendered explicitly so the challenge only runs when the form is sent.
// The widget stays hidden unless Cloudflare needs the visitor to interact.
function renderTurnstile() {
  const turnstileContainer = document.getElementById('contactTurnstile');
  if (!window.turnstile || !turnstileContainer || turnstileWidget !== null) return;
  turnstileWidget = window.turnstile.render(turnstileContainer, {
    sitekey: turnstileContainer.dataset.sitekey,
    action: 'contact',
    size: 'compact',
    appearance: 'interaction-only',
    execution: 'execute',
    callback: (token) => {
      const resolve = pendingToken;
      pendingToken = null;
      if (resolve) resolve(token);
    },
    'error-callback': () => {
      const resolve = pendingToken;
      pendingToken = null;
      if (resolve) resolve('');
    }
  });
}

// The head script fires this event when Turnstile finishes loading.
window.addEventListener('turnstile-ready', renderTurnstile);

window.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  const submitButton = form.querySelector('.form-submit');

  // Turnstile may already have loaded before this script ran.
  if (window.turnstileLoaded) renderTurnstile();

  // Runs the challenge and waits for its token callback (tokens are single-use).
  function getToken() {
    if (!window.turnstile || turnstileWidget === null) return Promise.resolve('');
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        pendingToken = null;
        resolve('');
      }, 120000);
      pendingToken = (token) => {
        clearTimeout(timer);
        resolve(token || '');
      };
      try {
        window.turnstile.execute(turnstileWidget);
      } catch (error) {
        clearTimeout(timer);
        pendingToken = null;
        resolve('');
      }
    });
  }

  // Send without leaving the page; the worker answers with JSON.
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    status.textContent = 'Sending…';
    status.classList.remove('success', 'error');
    submitButton.disabled = true;

    try {
      const body = new FormData(form);
      const token = await getToken();
      body.delete('cf-turnstile-response');
      if (token) body.append('cf-turnstile-response', token);

      const response = await fetch(form.action, {
        method: 'POST',
        body
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'send failed');
      }
      status.textContent = 'Thank you - your message is on its way.';
      status.classList.add('success');
      form.reset();
    } catch (error) {
      status.textContent = error.message && error.message !== 'send failed'
        ? error.message
        : 'Sorry, that did not go through. Please email hello@darkskiescreative.co.uk instead.';
      status.classList.add('error');
    } finally {
      if (window.turnstile && turnstileWidget !== null) window.turnstile.reset(turnstileWidget);
      submitButton.disabled = false;
    }
  });
});

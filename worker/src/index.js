function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return json({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (!env.EMAIL || !env.TO_ADDRESS || !env.TURNSTILE_SECRET_KEY) {
      return json({ ok: false, error: 'Email is not configured yet.' }, 500);
    }

    let form;
    try {
      form = await request.formData();
    } catch (error) {
      return json({ ok: false, error: 'Invalid submission.' }, 400);
    }

    // Honeypot: real visitors never fill this in, so quietly drop bot submissions.
    if (String(form.get('company') || '').trim()) {
      return json({ ok: true });
    }

    const name = String(form.get('name') || '').trim();
    const email = String(form.get('email') || '').trim();
    const message = String(form.get('message') || '').trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || name.length > 120 || !emailPattern.test(email) || email.length > 254 || !message || message.length > 5000) {
      return json({ ok: false, error: 'Please add your name, a valid email address and a message.' }, 400);
    }

    // Verify the Turnstile token server-side; fail closed on anything unexpected.
    const expectedHostnames = new Set(
      String(env.TURNSTILE_HOSTNAMES || '')
        .split(',')
        .map((hostname) => hostname.trim())
        .filter(Boolean)
    );
    const token = String(form.get('cf-turnstile-response') || '');
    if (!token || token.length > 2048 || expectedHostnames.size === 0) {
      return json({ ok: false, error: 'Verification failed. Please try again.' }, 403);
    }

    let result;
    try {
      const verifyResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          secret: env.TURNSTILE_SECRET_KEY,
          response: token,
          remoteip: request.headers.get('CF-Connecting-IP') || ''
        })
      });
      if (!verifyResponse.ok) throw new Error('siteverify ' + verifyResponse.status);
      result = await verifyResponse.json();
    } catch (error) {
      return json({ ok: false, error: 'Verification failed. Please try again.' }, 403);
    }

    if (!result.success || result.action !== 'contact' || !expectedHostnames.has(result.hostname)) {
      console.log('Turnstile check:', result.success, result.action, result.hostname, result['error-codes']);
      return json({ ok: false, error: 'Verification failed. Please try again.' }, 403);
    }

    try {
      await env.EMAIL.send({
        from: { email: 'hello@darkskiescreative.co.uk', name: 'Dark Skies Creative (website)' },
        to: env.TO_ADDRESS,
        replyTo: { email, name },
        subject: 'Website enquiry from ' + name,
        text: 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message + '\n'
      });
    } catch (error) {
      console.log('Email send failed:', error && error.message ? error.message : error);
      return json({ ok: false, error: 'Sorry, that did not go through. Please email hello@darkskiescreative.co.uk instead.' }, 502);
    }

    return json({ ok: true });
  }
};

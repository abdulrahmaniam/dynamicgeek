import { createClient } from '@supabase/supabase-js';

const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');

if (form && status) {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  const submitButton = form.querySelector('button[type="submit"]');
  const isConfigured = Boolean(supabaseUrl && publishableKey);
  const delivery = document.querySelector('#form-delivery');

  if (delivery) {
    delivery.textContent = isConfigured
      ? 'Your inquiry will be sent directly to Dynamic Geek.'
      : 'Submitting opens a prepared email with your details.';
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const values = new FormData(form);
    if (String(values.get('website') || '').trim()) {
      form.reset();
      status.textContent = 'Please email info@dynamicgeek.net if you need to reach us.';
      return;
    }

    if (!isConfigured) {
      const subject = `Project inquiry from ${String(values.get('name')).trim()}`;
      const body = [
        `Name: ${String(values.get('name')).trim()}`,
        `Email: ${String(values.get('email')).trim()}`,
        `Company: ${String(values.get('business_name') || '').trim() || 'Not provided'}`,
        `Project: ${String(values.get('service'))}`,
        '',
        String(values.get('message')).trim(),
      ].join('\n');
      const emailUrl = `mailto:info@dynamicgeek.net?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const link = document.createElement('a');
      link.href = emailUrl;
      link.textContent = 'Open the prepared email';
      status.replaceChildren('Your email app should open with your message ready to send. If it does not, ', link, '.');
      window.location.href = emailUrl;
      return;
    }

    const supabase = createClient(supabaseUrl, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    submitButton.disabled = true;
    submitButton.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending your inquiry…';

    try {
      const { error } = await supabase.from('contact_inquiries').insert({
        name: String(values.get('name')).trim(),
        email: String(values.get('email')).trim(),
        business_name: String(values.get('business_name') || '').trim() || null,
        service: String(values.get('service')),
        message: String(values.get('message')).trim(),
      });

      if (error) {
        status.textContent = 'We couldn’t send that just now. Please try again or email info@dynamicgeek.net.';
        return;
      }

      form.reset();
      status.textContent = 'Thanks. Your inquiry has been received. We’ll be in touch by email.';
    } catch {
      status.textContent = 'We couldn’t send that just now. Please try again or email info@dynamicgeek.net.';
    } finally {
      submitButton.disabled = false;
      submitButton.removeAttribute('aria-busy');
    }
  });
}

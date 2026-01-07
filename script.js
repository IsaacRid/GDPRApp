function setCookie(name, value, days) {
  const expires = days ? `; expires=${new Date(Date.now() + days * 864e5).toUTCString()}` : '';
  document.cookie = `${name}=${encodeURIComponent(value || '')}${expires}; path=/; SameSite=Lax`;
}

function getCookie(name) {
  return document.cookie.split('; ').reduce((r, v) => {
    const parts = v.split('=');
    return parts[0] === name ? decodeURIComponent(parts[1]) : r;
  }, '');
}

const BANNER_ID = 'cookie-banner';
const PREF_NAME = 'cookie_pref';

function showBannerIfNeeded() {
  const pref = getCookie(PREF_NAME);
  const banner = document.getElementById(BANNER_ID);
  if (!banner) return;
  banner.hidden = !pref;
}

document.addEventListener('DOMContentLoaded', () => {
  showBannerIfNeeded();

  const acceptBtn = document.getElementById('accept-cookies');
  const rejectBtn = document.getElementById('reject-cookies');
  const resetBtn = document.getElementById('reset-cookies');
  const banner = document.getElementById(BANNER_ID);

  if (acceptBtn) acceptBtn.addEventListener('click', () => {
    setCookie(PREF_NAME, 'accepted', 365);
    if (banner) banner.hidden = true;
  });

  if (rejectBtn) rejectBtn.addEventListener('click', () => {
    setCookie(PREF_NAME, 'rejected', 365);
    if (banner) banner.hidden = true;
  });

  if (resetBtn) resetBtn.addEventListener('click', () => {
    setCookie(PREF_NAME, '', -1);
    if (banner) banner.hidden = false;
  });

  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if (status) status.setAttribute('tabindex', '-1');

  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();

    const emailEl = document.getElementById('email');
    const consentEl = document.getElementById('consent');
    const email = (emailEl && emailEl.value || '').trim();
    const consentChecked = consentEl ? consentEl.checked : false;

    if (!email) {
      if (status) status.textContent = 'Enter a valid email address.';
      return;
    }
    if (!consentChecked) {
      if (status) status.textContent = 'You must give explicit consent to store your email.';
      return;
    }

    try {
      const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
      submissions.push({ email, timestamp: new Date().toISOString() });
      localStorage.setItem('submissions', JSON.stringify(submissions));

      if (status) status.textContent = 'Thank you. Your message has been received.';
      form.reset();
      status.focus();
    } catch (err) {
      console.error('Saving failed', err);
      if (status) status.textContent = 'There was an error saving your message. Try again.';
    }
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      const pref = getCookie(PREF_NAME);
      if (!pref && banner) {
        banner.hidden = true;
      }
    }
  });
});

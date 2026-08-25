/**
 * form.js — validates the quote-request form and drives its visual states
 * (idle / sending / success / error). The actual submission is a placeholder:
 * there is no backend or CRM connected yet, so we simulate a network call
 * and log the payload. Replace `submitLead()` with a real fetch() to the
 * backend/CRM endpoint once it exists — the rest of the flow (validation,
 * states, error handling) does not need to change.
 */

function validateField(field) {
  const input = field.querySelector('input, select, textarea');
  if (!input) return true;

  const value = input.value.trim();
  const isRequired = input.hasAttribute('required');
  let isValid = true;

  if (isRequired && !value) {
    isValid = false;
  } else if (input.type === 'email' && value) {
    isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  } else if (input.type === 'tel' && value) {
    isValid = value.replace(/[^\d]/g, '').length >= 8;
  }

  field.classList.toggle('has-error', !isValid);
  return isValid;
}

function setFormState(form, state) {
  const submitBtn = form.querySelector('[data-form-submit]');
  const statusSuccess = form.querySelector('[data-form-status="success"]');
  const statusError = form.querySelector('[data-form-status="error"]');

  submitBtn.disabled = state === 'sending';
  submitBtn.classList.toggle('is-loading', state === 'sending');
  submitBtn.textContent = state === 'sending' ? 'Enviando…' : 'Solicitar una cotización';

  statusSuccess?.classList.toggle('is-visible', state === 'success');
  statusError?.classList.toggle('is-visible', state === 'error');

  // The mobile sticky CTA bar sits fixed at the bottom of the viewport, so a
  // status message that appears below the fold (relative to where the user
  // had scrolled) needs to be brought into view explicitly.
  const activeStatus = state === 'success' ? statusSuccess : state === 'error' ? statusError : null;
  activeStatus?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/**
 * PLACEHOLDER SUBMISSION — no backend/CRM connected yet.
 * TODO: replace this simulated delay with a real request, e.g.:
 *   const res = await fetch('/api/leads', { method: 'POST', body: JSON.stringify(payload) });
 *   if (!res.ok) throw new Error('request failed');
 */
function submitLead(payload) {
  console.log('[lead:submit]', payload);
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      Math.random() > 0.05 ? resolve() : reject(new Error('simulated failure'));
    }, 1200);
  });
}

function initForm() {
  const form = document.querySelector('[data-quote-form]');
  if (!form) return;

  const fields = form.querySelectorAll('.field');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    let isFormValid = true;
    fields.forEach((field) => {
      if (!validateField(field)) isFormValid = false;
    });

    if (!isFormValid) return;

    setFormState(form, 'sending');

    const payload = Object.fromEntries(new FormData(form).entries());

    try {
      await submitLead(payload);
      setFormState(form, 'success');
      form.reset();
    } catch (err) {
      setFormState(form, 'error');
    }
  });

  fields.forEach((field) => {
    const input = field.querySelector('input, select, textarea');
    input?.addEventListener('blur', () => validateField(field));
  });
}

window.Aetheria = window.Aetheria || {};
window.Aetheria.initForm = initForm;

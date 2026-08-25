/**
 * whatsapp.js — builds wa.me links with a prefilled message and wires up
 * every [data-whatsapp] trigger on the page. Keeping the phone number and
 * default message here (instead of hardcoded per-button) means both can be
 * changed once and update everywhere.
 */

const AETHERIA_WHATSAPP_NUMBER = '50374351282'; // +503 7435-1282, wa.me format: no "+", no spaces
const AETHERIA_WHATSAPP_MESSAGE =
  'Hola, vi la página de Aetheria y quiero saber cómo un agente de IA puede atender el WhatsApp de mi clínica o negocio.';

function buildWhatsAppLink(message = AETHERIA_WHATSAPP_MESSAGE) {
  return `https://wa.me/${AETHERIA_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function trackCta(ctaId) {
  // Placeholder for analytics: swap for gtag('event', ...) / fbq('trackCustom', ...)
  // once Google Analytics / Meta Pixel are installed.
  console.log('[cta]', ctaId);
}

function initWhatsApp() {
  const triggers = document.querySelectorAll('[data-whatsapp]');

  triggers.forEach((el) => {
    const customMessage = el.getAttribute('data-whatsapp-message');
    el.setAttribute('href', buildWhatsAppLink(customMessage || undefined));
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener noreferrer');

    el.addEventListener('click', () => {
      trackCta(el.getAttribute('data-cta') || 'whatsapp');
    });
  });

  document.querySelectorAll('[data-cta]:not([data-whatsapp])').forEach((el) => {
    el.addEventListener('click', () => trackCta(el.getAttribute('data-cta')));
  });
}

window.Aetheria = window.Aetheria || {};
window.Aetheria.initWhatsApp = initWhatsApp;

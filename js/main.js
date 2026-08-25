/**
 * main.js — entry point. Wires up the independent modules once the DOM
 * is ready. Kept last in the load order (see index.html) so it can safely
 * assume whatsapp.js / form.js / animations.js already ran.
 */

document.addEventListener('DOMContentLoaded', () => {
  window.Aetheria?.initWhatsApp?.();
  window.Aetheria?.initForm?.();
  window.Aetheria?.initAnimations?.();

  // Smooth-scroll for in-page anchors (nav links, hero/CTA "Solicitar cotización")
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      if (targetId.length <= 1) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  document.getElementById('year').textContent = new Date().getFullYear();
});

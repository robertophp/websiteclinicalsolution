/**
 * animations.js — scroll reveals, header state, the "Cómo funciona" flow
 * diagram connectors, and the WhatsApp showreel chat sequencer.
 *
 * Deliberately dependency-free (IntersectionObserver + requestAnimationFrame
 * timers) instead of pulling in GSAP: the motion here is simple enough that
 * a small animation library would add weight without adding capability.
 */

function initScrollReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

function initHeaderState() {
  const header = document.querySelector('.header');
  if (!header) return;

  const toggle = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
  toggle();
  window.addEventListener('scroll', toggle, { passive: true });
}

function initFlowDiagram() {
  const flow = document.querySelector('.flow');
  if (!flow) return;

  const steps = flow.querySelectorAll('.flow__step');
  if (!steps.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = Array.from(steps).indexOf(entry.target);
          steps.forEach((step, i) => {
            if (i <= index) step.setAttribute('data-connected', '');
          });
        }
      });
    },
    { threshold: 0.6 }
  );

  steps.forEach((step) => observer.observe(step));
}

/* ── Showreel chat sequencer ──────────────────────────────────────────── */

const SHOWREEL_SCRIPT = [
  { role: 'in', text: '¿Tienen disponibilidad esta semana para una limpieza dental?' },
  { role: 'typing' },
  { role: 'out', text: 'Sí, tenemos espacio el jueves a las 3:00pm o el viernes a las 10:00am. ¿Cuál prefieres?' },
  { role: 'in', text: 'El viernes a las 10 está perfecto' },
  { role: 'typing' },
  { role: 'out', text: 'Listo, tu cita quedó agendada para el viernes 10:00am ✅. Te enviaré un recordatorio un día antes.' },
  { role: 'system', text: 'Un día después' },
  { role: 'typing' },
  { role: 'out', text: 'Hola de nuevo 👋 Te escribo para confirmar tu cita de mañana viernes a las 10:00am. ¿Sigue en pie?' },
  { role: 'in', text: 'Sí, ahí estaré' },
  { role: 'typing' },
  { role: 'out', text: 'Perfecto, te esperamos ✅' },
];

function initShowreel() {
  const body = document.querySelector('[data-showreel-body]');
  const replayBtn = document.querySelector('[data-showreel-replay]');
  const section = document.querySelector('[data-showreel-section]');
  if (!body) return;

  let timers = [];
  let hasPlayed = false;

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function play() {
    clearTimers();
    body.innerHTML = '';

    let elapsed = 0;

    SHOWREEL_SCRIPT.forEach((entry) => {
      const duration = entry.role === 'typing' ? 900 : 1500;

      timers.push(
        setTimeout(() => {
          if (entry.role === 'typing') {
            const typingEl = document.createElement('div');
            typingEl.className = 'chat-typing';
            typingEl.setAttribute('data-typing', '');
            typingEl.innerHTML = '<span></span><span></span><span></span>';
            body.appendChild(typingEl);
          } else {
            body.querySelector('[data-typing]')?.remove();

            const bubble = document.createElement('div');
            bubble.className =
              entry.role === 'system' ? 'chat-bubble chat-bubble--system' : `chat-bubble chat-bubble--${entry.role}`;
            bubble.textContent = entry.text;
            body.appendChild(bubble);
          }

          body.scrollTop = body.scrollHeight;
        }, elapsed)
      );

      elapsed += duration;
    });

    timers.push(setTimeout(() => body.querySelector('[data-typing]')?.remove(), elapsed));
  }

  replayBtn?.addEventListener('click', play);

  if (section && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasPlayed) {
            hasPlayed = true;
            play();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.4 }
    );
    observer.observe(section);
  } else {
    play();
  }
}

window.Aetheria = window.Aetheria || {};
window.Aetheria.initAnimations = function initAnimations() {
  initScrollReveal();
  initHeaderState();
  initFlowDiagram();
  initShowreel();
};

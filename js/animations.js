/**
 * animations.js — scroll reveals, header state, the "Cómo funciona" flow
 * diagram connectors, the WhatsApp showreel chat sequencer, the "Cómo
 * trabajamos" stepper, and the hero's cursor-reactive glow.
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

/* ── "Cómo trabajamos" stepper ────────────────────────────────────────── */

function initStepper() {
  const stepper = document.querySelector('[data-stepper]');
  if (!stepper) return;

  const tabs = Array.from(stepper.querySelectorAll('.stepper__tab'));
  const panels = stepper.querySelectorAll('.stepper__panel-item');

  function activate(tab, { focus = false } = {}) {
    const step = tab.getAttribute('data-step');

    tabs.forEach((t) => {
      const isActive = t === tab;
      t.classList.toggle('is-active', isActive);
      t.setAttribute('aria-selected', String(isActive));
      t.setAttribute('tabindex', isActive ? '0' : '-1');
    });

    panels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.getAttribute('data-step-panel') === step);
    });

    if (focus) tab.focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab));

    // WAI-ARIA "automatic activation" tabs pattern: arrow keys move focus
    // between tabs and activate the newly focused one; Home/End jump to
    // the first/last tab.
    tab.addEventListener('keydown', (event) => {
      let targetIndex = null;

      if (event.key === 'ArrowRight') targetIndex = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') targetIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') targetIndex = 0;
      else if (event.key === 'End') targetIndex = tabs.length - 1;

      if (targetIndex === null) return;

      event.preventDefault();
      activate(tabs[targetIndex], { focus: true });
    });
  });
}

/* ── Hero cursor-reactive glow ────────────────────────────────────────── */

function initCursorGlow() {
  const hero = document.querySelector('.hero');
  const glow = document.querySelector('[data-glow-mint]');
  if (!hero || !glow) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  if (prefersReducedMotion || !isFinePointer) return;

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let raf = null;

  const maxOffset = 40;

  function render() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    glow.style.transform = `translate(${currentX}px, ${currentY}px)`;
    raf = requestAnimationFrame(render);
  }

  hero.addEventListener('mousemove', (event) => {
    const rect = hero.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    targetX = relX * maxOffset * 2;
    targetY = relY * maxOffset * 2;
  });

  hero.addEventListener('mouseleave', () => {
    targetX = 0;
    targetY = 0;
  });

  raf = requestAnimationFrame(render);
}

/* ── Card spotlight (cursor-following glow inside cards) ─────────────── */

function initCardSpotlight() {
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  if (!isFinePointer) return;

  const cards = document.querySelectorAll('.problem-card, .capability-card');

  cards.forEach((card) => {
    card.addEventListener('mousemove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    });
  });
}

window.Aetheria = window.Aetheria || {};
window.Aetheria.initAnimations = function initAnimations() {
  initScrollReveal();
  initHeaderState();
  initFlowDiagram();
  initShowreel();
  initStepper();
  initCursorGlow();
  initCardSpotlight();
};

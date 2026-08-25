# Aetheria IA Consulting — Landing Page

Landing page one-page para Aetheria IA Consulting: agentes de inteligencia artificial que atienden WhatsApp para clínicas y negocios. HTML/CSS/JS vanilla, sin frameworks ni build step.

## Cómo verla localmente

No requiere instalación. Basta con levantar cualquier servidor estático desde la raíz del proyecto, por ejemplo:

```bash
npx serve .
# o
python -m http.server 8080
```

Abrir directamente `index.html` con doble clic también funciona, salvo por rutas relativas de fuentes/íconos que dependen de que se sirva desde la raíz del proyecto.

## Estructura

```
index.html
css/
  reset.css        → normalización base
  variables.css     → tokens de marca (color, tipografía, espaciado)
  components.css    → botones, header, formulario, tarjetas, mockup de chat
  sections.css      → layout específico de cada sección
  responsive.css     → breakpoints (mobile-first: 768px, 1024px, 1280px)
js/
  whatsapp.js       → número, mensaje prellenado y wa.me links
  form.js            → validación y estados del formulario (envío es un placeholder, ver abajo)
  animations.js      → scroll reveals, diagrama de flujo y simulador de chat del showreel
  main.js            → punto de entrada, inicializa los módulos anteriores
assets/
  icons/favicon.svg
  images/, videos/, fonts/  → vacíos por ahora, sin material real disponible
references/
  Aetheria_IdentidadDeMarca.html → manual de marca (fuente de los tokens de diseño)
```

## Pendientes conocidos (no resueltos a propósito, no inventados)

- **Backend del formulario**: `js/form.js` simula el envío (`submitLead()`) y solo hace `console.log` del payload — no hay CRM ni backend conectado todavía. El punto exacto de integración está marcado con un comentario `TODO` en ese archivo.
- **Analytics**: cada CTA tiene un atributo `data-cta` y se loguea en consola vía `trackCta()` en `js/whatsapp.js`. Cuando se instale Google Analytics / Meta Pixel, ese es el único lugar que hay que tocar.
- **⚠️ Autorización de Clínica Dental Tu Sonrisa**: antes de publicar, confirmar con el cliente que autoriza el uso público de su nombre, logo, imágenes y el caso de éxito (sección `#casos`) en material de marketing de Aetheria. Esta landing ya asume ese permiso — si no existe, la sección debe anonimizarse o retirarse antes de salir a producción.
- **Caso de éxito — métricas**: el caso de Bernardo no incluye métricas cuantitativas porque el sistema lleva poco tiempo en producción y aún no existen. Actualizar la sección `#casos` en `index.html` cuando haya datos.
- **Imagen Open Graph**: no se referenció `og:image` porque no existe ningún asset real todavía. El `<head>` de `index.html` ya tiene las etiquetas comentadas listas para descomentar cuando exista el archivo en `assets/images/`.

## Decisiones de conversión (por qué está así)

- **WhatsApp es el CTA principal** (botón relleno) en todo el sitio; "Solicitar cotización" es secundario (botón outline) y lleva al formulario. Decisión basada en el público objetivo (doctores y dueños de negocio, no técnicos, con alta preferencia cultural por WhatsApp sobre formularios corporativos), no en preferencia estética.
- **"Cómo funciona"** y **"Capacidades"** tienen funciones distintas a propósito: la primera explica el proceso de una conversación (con el diagrama Cliente → WhatsApp → Agente → Resultado y la demo interactiva), la segunda es el catálogo de lo que el agente puede hacer. Antes se solapaban — si se agrega contenido nuevo a cualquiera de las dos, evitar volver a repetir la misma idea en ambas.
- **Formulario**: solo Nombre, Empresa/Clínica, WhatsApp y Tipo de negocio son obligatorios. Email y "qué automatizar" son opcionales a propósito, para minimizar fricción.

## Cómo agregar contenido nuevo

- **Otro caso de éxito**: duplicar el bloque `<div class="case-study">` en `index.html`.
- **Nuevo servicio/capacidad**: duplicar un `.capability-card` en la sección `#capacidades`.
- **Nueva landing**: este proyecto no usa build tools, así que una segunda página puede vivir como otro `.html` en la raíz reutilizando el mismo `css/` y `js/`.

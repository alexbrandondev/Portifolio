const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');
const navLinks = document.querySelectorAll('.site-nav a');
const revealItems = document.querySelectorAll('.reveal');
const counters = document.querySelectorAll('.counter');
const cursorGlow = document.querySelector('.cursor-glow');
const form = document.getElementById('contactForm');
const feedback = document.getElementById('formFeedback');

const escapeXml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');

const buildSvgDataUri = ({
  title,
  subtitle,
  gradientA = '#31403a',
  gradientB = '#8dc483',
  accent = '#e0bf89',
}) => {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500" role="img" aria-label="${escapeXml(title)}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${gradientA}" />
        <stop offset="55%" stop-color="${gradientB}" />
        <stop offset="100%" stop-color="${accent}" />
      </linearGradient>
      <radialGradient id="glow" cx="30%" cy="22%" r="75%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".22" />
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="1200" height="1500" fill="url(#bg)" />
    <circle cx="980" cy="180" r="390" fill="url(#glow)" />
    <circle cx="260" cy="1120" r="320" fill="#ffffff" fill-opacity=".08" />
    <rect x="88" y="88" width="300" height="84" rx="24" fill="rgba(8,12,10,.28)" stroke="rgba(255,255,255,.16)" />
    <text x="126" y="142" fill="white" font-family="Inter, Arial, sans-serif" font-size="30" font-weight="700" letter-spacing="5">${escapeXml(title.toUpperCase())}</text>
    <text x="88" y="1030" fill="white" font-family="Inter, Arial, sans-serif" font-size="76" font-weight="800" letter-spacing="-2">${escapeXml(title)}</text>
    <text x="88" y="1096" fill="rgba(255,255,255,.9)" font-family="Inter, Arial, sans-serif" font-size="28">${escapeXml(subtitle)}</text>
    <rect x="88" y="1146" width="250" height="72" rx="20" fill="rgba(10,14,11,.28)" stroke="rgba(255,255,255,.14)" />
    <text x="130" y="1192" fill="rgba(255,255,255,.92)" font-family="Inter, Arial, sans-serif" font-size="26" font-weight="600">Prévia 4:5</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const generatedImages = document.querySelectorAll('[data-generated-image]');
generatedImages.forEach((img) => {
  const title = img.dataset.imageTitle || 'Projeto';
  const subtitle = img.dataset.imageSubtitle || 'Visual ampliado';
  const gradientA = img.dataset.gradientA || '#31403a';
  const gradientB = img.dataset.gradientB || '#8dc483';
  const accent = img.dataset.accent || '#e0bf89';
  img.src = buildSvgDataUri({ title, subtitle, gradientA, gradientB, accent });
});

if (menuToggle && siteNav) {
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.classList.toggle('is-open');
    siteNav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      menuToggle.classList.remove('is-open');
      siteNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    observer.unobserve(entry.target);
  });
}, { threshold: 0.14 });

revealItems.forEach((item) => revealObserver.observe(item));

const animateCounter = (element) => {
  const target = Number(element.dataset.target || 0);
  const duration = 1200;
  const startTime = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(target * eased);
    if (progress < 1) requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
};

const counterObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    animateCounter(entry.target);
    observer.unobserve(entry.target);
  });
}, { threshold: 0.6 });

counters.forEach((counter) => counterObserver.observe(counter));

const sections = [...document.querySelectorAll('main section[id]')];
const updateActiveLink = () => {
  const scrollPosition = window.scrollY + 140;
  let currentId = sections[0]?.id ?? 'home';

  sections.forEach((section) => {
    if (scrollPosition >= section.offsetTop) currentId = section.id;
  });

  navLinks.forEach((link) => {
    const active = link.getAttribute('href') === `#${currentId}`;
    link.classList.toggle('active', active);
  });
};

window.addEventListener('scroll', updateActiveLink, { passive: true });
window.addEventListener('load', updateActiveLink);

window.addEventListener('mousemove', (event) => {
  if (!cursorGlow) return;
  cursorGlow.style.left = `${event.clientX}px`;
  cursorGlow.style.top = `${event.clientY}px`;
});

if (form && feedback) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const nome = String(data.get('nome') || '').trim();
    feedback.textContent = `Obrigado, ${nome || 'visitante'}! Este formulário está em modo front-end demonstrativo.`;
    form.reset();
  });
}

const modal = document.querySelector('[data-project-modal]');
const modalMedia = modal?.querySelector('[data-project-modal-media]');
const modalImage = modal?.querySelector('[data-project-modal-image]');
const modalVideo = modal?.querySelector('[data-project-modal-video]');
const modalTitle = modal?.querySelector('[data-project-modal-title]');
const modalDescription = modal?.querySelector('[data-project-modal-description]');
const modalClose = modal?.querySelector('[data-project-modal-close]');
const mediaTriggers = document.querySelectorAll('[data-project-trigger]');

const applyMediaAspect = (value) => {
  if (!modalMedia) return;
  modalMedia.style.setProperty('--media-aspect', value || '4 / 5');
  const portrait = /9\s*\/\s*16|3\s*\/\s*4|4\s*\/\s*5/.test(value || '');
  modalMedia.classList.toggle('is-portrait', portrait);
};

const openProjectModal = (trigger) => {
  if (!modal || !modalMedia || !modalImage || !modalVideo || !modalTitle || !modalDescription) return;

  const type = trigger.dataset.mediaType || 'image';
  const title = trigger.dataset.mediaTitle || 'Visualização';
  const description = trigger.dataset.mediaDescription || '';
  const aspect = trigger.dataset.mediaAspect || (type === 'video' ? '16 / 9' : '4 / 5');
  const previewTitle = trigger.dataset.previewTitle || title;
  const previewSubtitle = trigger.dataset.previewSubtitle || 'Visual ampliado';
  const gradientA = trigger.dataset.gradientA || '#31403a';
  const gradientB = trigger.dataset.gradientB || '#8dc483';
  const accent = trigger.dataset.accent || '#e0bf89';
  const previewImage = trigger.querySelector('[data-generated-image]');

  modalTitle.textContent = title;
  modalDescription.textContent = description;
  applyMediaAspect(aspect);

  if (type === 'video') {
    modalImage.hidden = true;
    modalVideo.hidden = false;
    modalVideo.poster = previewImage?.src || buildSvgDataUri({
      title: previewTitle,
      subtitle: previewSubtitle,
      gradientA,
      gradientB,
      accent,
    });
    modalVideo.src = trigger.dataset.mediaSrc || '';
    modalVideo.load();

    modalVideo.onloadedmetadata = () => {
      const width = modalVideo.videoWidth || 16;
      const height = modalVideo.videoHeight || 9;
      applyMediaAspect(`${width} / ${height}`);
    };
  } else {
    modalVideo.pause();
    modalVideo.removeAttribute('src');
    modalVideo.load();
    modalVideo.hidden = true;
    modalImage.hidden = false;
    modalImage.src = trigger.dataset.mediaSrc || previewImage?.src || buildSvgDataUri({
      title: previewTitle,
      subtitle: previewSubtitle,
      gradientA,
      gradientB,
      accent,
    });
    modalImage.alt = title;
  }

  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  modalClose?.focus();
};

const closeProjectModal = () => {
  if (!modal || !modalVideo) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  modalVideo.pause();
};

mediaTriggers.forEach((trigger) => {
  trigger.addEventListener('click', () => openProjectModal(trigger));
  trigger.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openProjectModal(trigger);
    }
  });
});

modalClose?.addEventListener('click', closeProjectModal);
modal?.addEventListener('click', (event) => {
  if (event.target === modal) closeProjectModal();
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeProjectModal();
});

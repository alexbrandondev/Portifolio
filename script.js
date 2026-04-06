
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');
const navLinks = document.querySelectorAll('.site-nav a');
const revealItems = document.querySelectorAll('.reveal');
const counters = document.querySelectorAll('.counter');
const cursorGlow = document.querySelector('.cursor-glow');
const DEFAULT_PREVIEW_IMAGE_SRC = 'assets/demo_foto.jpg';
const DEFAULT_VIDEO_SRC = 'assets/video/DEMOS.mp4';
const FALLBACK_VIDEO_SRC = 'assets/videos/DEMOS.mp4';
const form = document.getElementById('contactForm');
const feedback = document.getElementById('formFeedback');


const toAbsoluteUrl = (src) => new URL(src, document.baseURI).href;

const resetMediaElement = (element) => {
  if (!element) return;
  try { element.pause?.(); } catch (_) {}
  element.removeAttribute('src');
  element.querySelectorAll('source').forEach((source) => source.removeAttribute('src'));
  if (typeof element.load === 'function') {
    try { element.load(); } catch (_) {}
  }
};

const setElementVisible = (element, visible) => {
  if (!element) return;
  element.hidden = !visible;
  element.style.display = visible ? 'block' : 'none';
};




// Fill generated previews
const previewImages = document.querySelectorAll('[data-preview-kind]');
previewImages.forEach((img) => {
  const title = img.dataset.previewTitle || 'Projeto';
  const subtitle = img.dataset.previewSubtitle || 'Visual ampliado';
  const gradientA = img.dataset.gradientA || '#31403a';
  const gradientB = img.dataset.gradientB || '#8dc483';
  const accent = img.dataset.accent || '#e0bf89';

  img.src = DEFAULT_PREVIEW_IMAGE_SRC;
  img.onerror = () => {
    img.onerror = null;
    img.src = svgPreview({
      title,
      subtitle,
      gradientA,
      gradientB,
      accent,
      kind: img.dataset.previewKind || 'image',
    });
  };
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
  entries.forEach((entry, index) => {
    if (!entry.isIntersecting) return;
    entry.target.style.transitionDelay = `${index * 0.08}s`;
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
  cursorGlow.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%)`;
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

// Modal + swipe across each gallery group
const modal = document.querySelector('[data-gallery-modal]');
const modalPanel = modal?.querySelector('.gallery-modal__panel');
const modalMedia = modal?.querySelector('[data-gallery-modal-media]');
const modalImage = modal?.querySelector('[data-gallery-modal-image]');
const modalVideo = modal?.querySelector('[data-gallery-modal-video]');
const modalVideoOverlay = modal?.querySelector('[data-gallery-video-controls]');
const modalVideoPlayBtn = modal?.querySelector('.video-play-pause');
const modalVideoProgressWrap = modal?.querySelector('.video-progress-bar');
const modalVideoProgressFill = modal?.querySelector('.video-progress-fill');
const modalTitle = modal?.querySelector('[data-gallery-modal-title]');
const modalDescription = modal?.querySelector('[data-gallery-modal-description]');
const modalClose = modal?.querySelector('[data-gallery-modal-close]');
const modalPrev = modal?.querySelector('[data-gallery-modal-prev]');
const modalNext = modal?.querySelector('[data-gallery-modal-next]');
const modalCounter = modal?.querySelector('[data-gallery-modal-counter]');
const triggers = [...document.querySelectorAll('[data-gallery-trigger]')];

const groups = new Map();
triggers.forEach((trigger) => {
  const group = trigger.dataset.galleryGroup || 'default';
  if (!groups.has(group)) groups.set(group, []);
  groups.get(group).push(trigger);
});

let currentGroup = null;
let currentIndex = 0;
let touchStartX = null;
let touchStartY = null;

const setAspect = (val1, val2) => {
  if (!modalMedia) return;
  let aspectString = '4 / 5';
  let isPortrait = true;
  if (val2 !== undefined) {
    aspectString = `${val1} / ${val2}`;
    isPortrait = val2 > val1;
  } else {
    aspectString = val1 || '4 / 5';
    isPortrait = /5\s*\/\s*4|9\s*\/\s*16|3\s*\/\s*4|1080\s*\/\s*1920/.test(aspectString || '');
  }
  modalMedia.style.setProperty('--modal-media-aspect', aspectString);
  modalMedia.classList.toggle('is-portrait', isPortrait);
  if (modalPanel) modalPanel.classList.toggle('is-portrait', isPortrait);
};

const getCurrentItems = () => groups.get(currentGroup) || [];

const renderModal = () => {
  const items = getCurrentItems();
  const trigger = items[currentIndex];
  if (!trigger || !modal || !modalMedia || !modalImage || !modalVideo || !modalTitle || !modalDescription) return;

  const type = trigger.dataset.mediaType || 'image';
  const title = trigger.dataset.mediaTitle || 'Visualização';
  const description = trigger.dataset.mediaDescription || '';
  const aspect = trigger.dataset.mediaAspect || (type === 'video' ? '16 / 9' : '4 / 5');
  const previewTitle = trigger.dataset.previewTitle || title;
  const previewSubtitle = trigger.dataset.previewSubtitle || 'Visual ampliado';
  const gradientA = trigger.dataset.gradientA || '#31403a';
  const gradientB = trigger.dataset.gradientB || '#8dc483';
  const accent = trigger.dataset.accent || '#e0bf89';

  modalTitle.textContent = title;
  modalDescription.textContent = description;
  setAspect(aspect);
  modalCounter.textContent = `${currentIndex + 1} / ${items.length}`;

  if (type === 'video') {
    setElementVisible(modalImage, false);
    setElementVisible(modalVideo, true);
    setElementVisible(modalVideoOverlay, true);
    modalVideo.controls = false;
    modalVideo.preload = 'metadata';
    modalVideo.poster = svgPreview({
      title: previewTitle,
      subtitle: previewSubtitle,
      gradientA,
      gradientB,
      accent,
      kind: 'video',
    });

    const requestedSrc = trigger.dataset.mediaSrc || DEFAULT_VIDEO_SRC;
    const absoluteRequestedSrc = toAbsoluteUrl(requestedSrc);
    const absoluteCurrentSrc = modalVideo.dataset.currentSrc || '';

    const sourceChanged = absoluteCurrentSrc !== absoluteRequestedSrc;

    modalVideo.onloadedmetadata = () => {
      const width = modalVideo.videoWidth || 16;
      const height = modalVideo.videoHeight || 9;
      setAspect(width, height);
    };

    if (sourceChanged) {
      resetMediaElement(modalVideo);
      modalVideo.src = requestedSrc;
      modalVideo.dataset.currentSrc = absoluteRequestedSrc;
      modalVideo.load();
      modalVideo.currentTime = 0;
    } else if (modalVideo.readyState >= 1) { // HAVE_METADATA
      const width = modalVideo.videoWidth || 16;
      const height = modalVideo.videoHeight || 9;
      setAspect(width, height);
    }
    modalVideo.onerror = () => {
      const fallbackSrc = absoluteRequestedSrc === toAbsoluteUrl(FALLBACK_VIDEO_SRC) ? DEFAULT_VIDEO_SRC : FALLBACK_VIDEO_SRC;
      const absoluteFallbackSrc = toAbsoluteUrl(fallbackSrc);
      if (modalVideo.dataset.currentSrc === absoluteFallbackSrc) return;
      resetMediaElement(modalVideo);
      modalVideo.src = fallbackSrc;
      modalVideo.dataset.currentSrc = absoluteFallbackSrc;
      modalVideo.load();
    };
  } else {
    resetMediaElement(modalVideo);
    modalVideo.dataset.currentSrc = '';
    setElementVisible(modalVideo, false);
    setElementVisible(modalVideoOverlay, false);
    setElementVisible(modalImage, true);
    modalImage.alt = title;
    modalImage.src = trigger.dataset.mediaSrc || DEFAULT_PREVIEW_IMAGE_SRC;
  }
};

const openModal = (trigger) => {
  currentGroup = trigger.dataset.galleryGroup || 'default';
  currentIndex = Number(trigger.dataset.galleryIndex || 0);
  renderModal();
  modal?.classList.add('is-open');
  modal?.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  modalClose?.focus();
};
const closeModal = () => {
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  if (modalVideo) {
    modalVideo.pause();
    modalVideo.currentTime = 0;
  }
};

const goPrev = () => {
  const items = getCurrentItems();
  if (!items.length) return;
  currentIndex = (currentIndex - 1 + items.length) % items.length;
  renderModal();
};

const goNext = () => {
  const items = getCurrentItems();
  if (!items.length) return;
  currentIndex = (currentIndex + 1) % items.length;
  renderModal();
};

triggers.forEach((trigger) => {
  trigger.addEventListener('click', () => openModal(trigger));
  trigger.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openModal(trigger);
    }
  });
});

if (modalVideo && modalVideoPlayBtn) {
  const togglePlay = () => {
    if (modalVideo.paused) modalVideo.play();
    else modalVideo.pause();
  };
  modalVideoPlayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePlay();
  });
  modalVideo.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePlay();
  });
  modalVideo.addEventListener('play', () => {
    modalVideoPlayBtn.classList.add('is-playing');
  });
  modalVideo.addEventListener('pause', () => {
    modalVideoPlayBtn.classList.remove('is-playing');
  });
  modalVideo.addEventListener('timeupdate', () => {
    if (!modalVideo.duration) return;
    const progress = (modalVideo.currentTime / modalVideo.duration) * 100;
    if (modalVideoProgressFill) modalVideoProgressFill.style.width = `${progress}%`;
  });
  if (modalVideoProgressWrap) {
    modalVideoProgressWrap.addEventListener('click', (e) => {
      e.stopPropagation();
      const rect = modalVideoProgressWrap.getBoundingClientRect();
      const pos = (e.clientX - rect.left) / rect.width;
      modalVideo.currentTime = pos * modalVideo.duration;
    });
  }

  let interactionTimeout;
  const wakeControls = () => {
    if (!modalVideoOverlay) return;
    modalVideoOverlay.classList.add('is-active');
    clearTimeout(interactionTimeout);
    interactionTimeout = setTimeout(() => {
      if (!modalVideo.paused) modalVideoOverlay.classList.remove('is-active');
    }, 2500);
  };
  modalVideoOverlay?.addEventListener('mousemove', wakeControls);
  modalVideoOverlay?.addEventListener('touchstart', wakeControls, { passive: true });
  modalVideo.addEventListener('mousemove', wakeControls);
  modalVideo.addEventListener('touchstart', wakeControls, { passive: true });
  modalVideo.addEventListener('play', wakeControls);
  modalVideo.addEventListener('pause', () => {
     modalVideoOverlay?.classList.add('is-active');
     clearTimeout(interactionTimeout);
  });
}

modalClose?.addEventListener('click', closeModal);
modalPrev?.addEventListener('click', goPrev);
modalNext?.addEventListener('click', goNext);
modal?.addEventListener('click', (event) => {
  if (event.target === modal) closeModal();
});
window.addEventListener('keydown', (event) => {
  if (!modal?.classList.contains('is-open')) return;
  if (event.key === 'Escape') closeModal();
  if (event.key === 'ArrowLeft') goPrev();
  if (event.key === 'ArrowRight') goNext();
});

const swipeTarget = modalMedia;
if (swipeTarget) {
  swipeTarget.addEventListener('pointerdown', (event) => {
    touchStartX = event.clientX;
    touchStartY = event.clientY;
  });
  swipeTarget.addEventListener('pointerup', (event) => {
    if (touchStartX === null || touchStartY === null) return;
    const dx = event.clientX - touchStartX;
    const dy = event.clientY - touchStartY;
    touchStartX = null;
    touchStartY = null;
    if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) goNext();
    else goPrev();
  });
  swipeTarget.addEventListener('pointercancel', () => {
    touchStartX = null;
    touchStartY = null;
  });
}

// --- SVG PREVIEW GENERATOR ---
const escapeXml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');

const svgPreview = ({ title, subtitle, gradientA = '#31403a', gradientB = '#8dc483', accent = '#e0bf89', kind = 'image' }) => {
  const icon = kind === 'video'
    ? '<circle cx="1280" cy="180" r="110" fill="rgba(255,255,255,.18)"/><path d="M1245 135l115 45-115 45z" fill="#fff"/>'
    : '<rect x="1210" y="104" width="180" height="150" rx="30" fill="rgba(255,255,255,.18)"/><circle cx="1290" cy="184" r="32" fill="#fff"/>';
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" role="img" aria-label="${escapeXml(title)}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${gradientA}" />
        <stop offset="55%" stop-color="${gradientB}" />
        <stop offset="100%" stop-color="${accent}" />
      </linearGradient>
      <radialGradient id="glow" cx="35%" cy="22%" r="72%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".28" />
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="800" height="1000" fill="url(#bg)" />
    <circle cx="600" cy="110" r="320" fill="url(#glow)" />
    <circle cx="210" cy="690" r="180" fill="#ffffff" fill-opacity=".08" />
    ${icon}
    <rect x="58" y="60" width="246" height="62" rx="20" fill="rgba(8,12,10,.35)" stroke="rgba(255,255,255,.16)" />
    <text x="84" y="102" fill="#fff" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="700" letter-spacing="4">${escapeXml(kind.toUpperCase())}</text>
    <text x="60" y="720" fill="#fff" font-family="Inter, Arial, sans-serif" font-size="54" font-weight="800">${escapeXml(title)}</text>
    <text x="60" y="780" fill="rgba(255,255,255,.92)" font-family="Inter, Arial, sans-serif" font-size="25">${escapeXml(subtitle)}</text>
    <rect x="60" y="840" width="254" height="62" rx="18" fill="rgba(10,14,11,.28)" stroke="rgba(255,255,255,.14)" />
    <text x="88" y="880" fill="rgba(255,255,255,.94)" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="600">Prévia 4:5</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

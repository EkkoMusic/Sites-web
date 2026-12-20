/* ═══════════════════════════════════════════════════════
   ONDORA PRODUCTIONS — Script
   ═══════════════════════════════════════════════════════ */

// ─── Navbar scroll effect ───
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  const currentScroll = window.scrollY;
  if (currentScroll > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });

// ─── Mobile nav toggle ───
const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');

navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  // Animate hamburger
  const spans = navToggle.querySelectorAll('span');
  if (navLinks.classList.contains('open')) {
    spans[0].style.transform = 'translateY(7px) rotate(45deg)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
  } else {
    spans[0].style.transform = '';
    spans[1].style.opacity = '';
    spans[2].style.transform = '';
  }
});

// Close mobile nav on link click
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    const spans = navToggle.querySelectorAll('span');
    spans[0].style.transform = '';
    spans[1].style.opacity = '';
    spans[2].style.transform = '';
  });
});

// ─── Scroll reveal ───
const revealElements = document.querySelectorAll(
  '.section-header, .manifesto-text, .manifesto-visual, .apropos-visual, .apropos-content, .contact-content, .contact-visual'
);

revealElements.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger reveal for cards in same parent
      const siblings = [...entry.target.parentElement.querySelectorAll('.reveal')];
      const index = siblings.indexOf(entry.target);
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, index * 80);
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.1,
  rootMargin: '0px 0px -60px 0px'
});

revealElements.forEach(el => revealObserver.observe(el));

// ─── Effet perspective souris sur le bandeau diagonal ───
const heroEl = document.querySelector('.hero');
const albumsInner = document.getElementById('heroAlbumsInner');

let targetTiltX = 0, targetTiltY = 0;
let currentTiltX = 0, currentTiltY = 0;
let tiltRafId = null;

if (heroEl && albumsInner) {
  heroEl.addEventListener('mousemove', (e) => {
    const rect = heroEl.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    // Normalise entre -1 et +1
    const nx = (e.clientX - rect.left - cx) / cx;
    const ny = (e.clientY - rect.top - cy) / cy;
    targetTiltX = ny * -3;   // rotateX : ±3°
    targetTiltY = nx * 4;    // rotateY : ±4°
  }, { passive: true });

  heroEl.addEventListener('mouseleave', () => {
    targetTiltX = 0;
    targetTiltY = 0;
  });

  function animateTilt() {
    // Lerp pour un mouvement fluide et retardé
    currentTiltX += (targetTiltX - currentTiltX) * 0.07;
    currentTiltY += (targetTiltY - currentTiltY) * 0.07;

    albumsInner.style.transform =
      `rotate(-7deg) perspective(1400px) rotateX(${currentTiltX}deg) rotateY(${currentTiltY}deg)`;

    tiltRafId = requestAnimationFrame(animateTilt);
  }
  animateTilt();
}

// ─── Services — carousel vertical style Resort Kaskady ───
const servicesScrollZone = document.getElementById('servicesScrollZone');
const svcCards           = document.querySelectorAll('.svc-card');
const svcDots            = document.querySelectorAll('.svc-dot');
const servicesGhostEl    = document.getElementById('servicesGhost');
const svcScrollHintEl    = document.getElementById('svcScrollHint');
const TOTAL_SLIDES       = 3;
const SLIDE_NAMES        = ['Post-Production', 'Composition', 'Enregistrement'];

let svcTargetOffset  = 0;
let svcCurrentOffset = 0;
let svcActiveDot     = -1;
let svcRafRunning    = false;

function isSvcMobile() { return window.innerWidth <= 768; }

function updateServicesTarget() {
  if (!servicesScrollZone || isSvcMobile()) return;
  const rect      = servicesScrollZone.getBoundingClientRect();
  const zoneH     = servicesScrollZone.offsetHeight;
  const vh        = window.innerHeight;
  const scrolled  = Math.max(0, -rect.top);
  const maxScroll = zoneH - vh;
  const progress  = Math.min(1, scrolled / maxScroll);

  svcTargetOffset = progress * (TOTAL_SLIDES - 1) * 100;

  // Scroll hint : disparaît dès qu'on entre dans la zone
  if (svcScrollHintEl) {
    svcScrollHintEl.style.opacity = scrolled > 40 ? '0' : '1';
  }
}

function animateServicesCarousel() {
  // Sur mobile : pas de carousel, on s'arrête
  if (isSvcMobile()) {
    svcCards.forEach(card => { card.style.transform = ''; });
    svcRafRunning = false;
    return;
  }
  svcRafRunning = true;

  svcCurrentOffset += (svcTargetOffset - svcCurrentOffset) * 0.08;

  // Positionnement vertical de chaque carte (en vh)
  const scrollFrac = svcCurrentOffset / 100;
  svcCards.forEach((card, i) => {
    const yVh = (i - scrollFrac) * 100;
    card.style.transform = `translateY(${yVh}vh)`;
  });

  // Slide active (dot + texte fantôme)
  const dotIndex = Math.min(Math.round(scrollFrac), TOTAL_SLIDES - 1);
  if (dotIndex !== svcActiveDot) {
    svcActiveDot = dotIndex;
    svcDots.forEach((d, i) => d.classList.toggle('active', i === dotIndex));

    // Fondu du texte fantôme
    if (servicesGhostEl) {
      servicesGhostEl.style.opacity = '0';
      setTimeout(() => {
        servicesGhostEl.textContent = SLIDE_NAMES[dotIndex];
        servicesGhostEl.style.opacity = '1';
      }, 200);
    }
  }

  requestAnimationFrame(animateServicesCarousel);
}

// Redémarrer le carousel si on passe de mobile → desktop
window.addEventListener('resize', () => {
  if (!isSvcMobile() && !svcRafRunning) {
    animateServicesCarousel();
  }
}, { passive: true });

window.addEventListener('scroll', updateServicesTarget, { passive: true });
updateServicesTarget();
animateServicesCarousel();

// ─── Projets — chargement depuis projects.json ───
function buildProjectCard(p) {
  const article = document.createElement('article');
  article.className = 'pj-card';
  article.dataset.video = p.video;
  article.dataset.title = p.title;
  if (p.format)   article.dataset.format = p.format;
  if (p.annee)    article.dataset.annee  = p.annee;
  if (p.duree)    article.dataset.duree  = p.duree;
  if (p.real)     article.dataset.real   = p.real;
  if (p.prod)     article.dataset.prod   = p.prod;
  if (p.desc)     article.dataset.desc   = p.desc;

  const bgStyle = [`background-image:url('https://img.youtube.com/vi/${p.video}/maxresdefault.jpg')`];
  if (p.bgSize)     bgStyle.push(`background-size: ${p.bgSize}`);
  if (p.bgPosition) bgStyle.push(`background-position: ${p.bgPosition}`);
  const bgClass = p.bgSize ? 'pj-bg pj-bg--zoom' : 'pj-bg';

  article.innerHTML = `
    <span class="pj-br pj-br--tl"></span><span class="pj-br pj-br--tr"></span>
    <span class="pj-br pj-br--bl"></span><span class="pj-br pj-br--br"></span>
    <div class="${bgClass}" style="${bgStyle.join('; ')};"></div>
    <div class="pj-label"><h3>${p.title}</h3></div>`;
  return article;
}

async function loadProjects() {
  const grid = document.getElementById('projetsGrid');
  if (!grid) return;
  try {
    const res  = await fetch('projects.json?v=' + Date.now());
    const data = await res.json();
    grid.innerHTML = '';
    data.forEach(p => grid.appendChild(buildProjectCard(p)));
  } catch (e) {
    console.error('Impossible de charger projects.json', e);
  }
}

loadProjects();

// ─── Projets — brackets inversion + panel vidéo ───
const PJ_OFFSET = 10; // distance bracket / bord de la carte (px)
const PJ_SIZE   = 16; // taille du bracket (px)
let   pjActiveCard = null;

function pjOpenProject(card) {
  // Animer les brackets vers leurs coins inverses
  const W  = card.offsetWidth;
  const H  = card.offsetHeight;
  const dx = W - 2 * PJ_OFFSET - PJ_SIZE;
  const dy = H - 2 * PJ_OFFSET - PJ_SIZE;

  card.querySelector('.pj-br--tl').style.transform = `translate(${dx}px, ${dy}px)`;
  card.querySelector('.pj-br--tr').style.transform = `translate(-${dx}px, ${dy}px)`;
  card.querySelector('.pj-br--bl').style.transform = `translate(${dx}px, -${dy}px)`;
  card.querySelector('.pj-br--br').style.transform = `translate(-${dx}px, -${dy}px)`;

  pjActiveCard = card;

  // Ouvrir le panel après la mi-animation (250ms)
  setTimeout(() => {
    document.getElementById('pjTitle').textContent = card.dataset.title;
    const metaEl = document.getElementById('pjMeta');
    metaEl.innerHTML = '';
    const metaFields = [
      { key: 'format',  label: 'Format' },
      { key: 'annee', label: 'Année' },
      { key: 'duree', label: 'Durée' },
      { key: 'real',  label: 'Réalisation' },
      { key: 'prod',  label: 'Production' },
    ];
    metaFields.forEach(({ key, label }) => {
      if (card.dataset[key]) {
        const li = document.createElement('li');
        li.innerHTML = `<span class="pj-meta-label">${label}</span><span class="pj-meta-value">${card.dataset[key]}</span>`;
        metaEl.appendChild(li);
      }
    });
    document.getElementById('pjDesc').textContent  = card.dataset.desc;
    document.getElementById('pjIframe').src =
      `https://www.youtube.com/embed/${card.dataset.video}?autoplay=1&rel=0`;
    document.getElementById('pjPanel').classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }, 250);
}

function pjCloseProject() {
  // Remettre les brackets à leur position initiale
  if (pjActiveCard) {
    pjActiveCard.querySelectorAll('.pj-br').forEach(br => {
      br.style.transform = '';
    });
    pjActiveCard = null;
  }
  document.getElementById('pjPanel').classList.remove('is-open');
  document.getElementById('pjIframe').src = '';
  document.body.style.overflow = '';
}

// Clic sur une carte (délégation — fonctionne avec les cartes chargées dynamiquement)
document.addEventListener('click', e => {
  const card = e.target.closest('.pj-card');
  if (card) pjOpenProject(card);
});

// Fermeture
const pjClose    = document.getElementById('pjClose');
const pjBackdrop = document.getElementById('pjPanelBackdrop');
if (pjClose)    pjClose.addEventListener('click',   pjCloseProject);
if (pjBackdrop) pjBackdrop.addEventListener('click', pjCloseProject);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') pjCloseProject();
});


// ─── Smooth anchor scrolling ───
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ─── Active nav link on scroll ───
const sections = document.querySelectorAll('section[id]');
const navAnchorLinks = document.querySelectorAll('.nav-links a[href^="#"]');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 120;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  navAnchorLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
}, { passive: true });

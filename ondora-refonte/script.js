/* ═══════════════════════════════════════════════════════
   ONDORA PRODUCTIONS - Script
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

    tiltRafId = heroVisible ? requestAnimationFrame(animateTilt) : null;
  }
  let heroVisible = true;
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    if (heroVisible && !tiltRafId) tiltRafId = requestAnimationFrame(animateTilt);
  }).observe(heroEl);
  animateTilt();
}

// ─── Projets - chargement depuis projects.json ───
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

  const bgStyle = [];
  if (p.bgSize)     bgStyle.push(`background-size: ${p.bgSize}`);
  if (p.bgPosition) bgStyle.push(`background-position: ${p.bgPosition}`);
  const bgClass = p.bgSize ? 'pj-bg pj-bg--zoom' : 'pj-bg';

  article.innerHTML = `
    <span class="pj-br pj-br--tl"></span><span class="pj-br pj-br--tr"></span>
    <span class="pj-br pj-br--bl"></span><span class="pj-br pj-br--br"></span>
    <div class="${bgClass}" data-bg="https://img.youtube.com/vi/${p.video}/maxresdefault.jpg" style="${bgStyle.join('; ')}"></div>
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
    const thumbObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.style.backgroundImage = `url('${el.dataset.bg}')`;
        thumbObserver.unobserve(el);
      });
    }, { rootMargin: '600px 0px' });
    grid.querySelectorAll('.pj-bg[data-bg]').forEach(el => thumbObserver.observe(el));
  } catch (e) {
    console.error('Impossible de charger projects.json', e);
  }
}

loadProjects();

// ─── Projets - brackets inversion + panel vidéo ───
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

// Clic sur une carte (délégation - fonctionne avec les cartes chargées dynamiquement)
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

// ─── Magnétophone : bobines liées au défilement, aiguille du vu-mètre ───
(function () {
  const reelL  = document.getElementById('tapeReelL');
  const reelR  = document.getElementById('tapeReelR');
  const needle = document.getElementById('tapeNeedle');
  if (!reelL || !reelR || !needle) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const REST = -38.5, MAX = 32;
  let visible = false, rafId = null;
  let lastY = window.scrollY, level = 0, angle = REST;

  function frame() {
    const y = window.scrollY;
    reelL.setAttribute('transform', `rotate(${(y * 0.3) % 360} 188.1 77.6)`);
    reelR.setAttribute('transform', `rotate(${(y * 0.45) % 360} 923.8 97)`);

    const speed = Math.min(1, Math.abs(y - lastY) / 35);
    lastY = y;
    level += (speed - level) * (speed > level ? 0.35 : 0.05);
    const flutter = level > 0.03 ? (Math.random() - 0.5) * 7 * level : 0;
    const target = REST + level * (MAX - REST) + flutter;
    angle += (target - angle) * (target > angle ? 0.25 : 0.08);
    needle.setAttribute('transform', `rotate(${angle.toFixed(2)} 667.5 762.5)`);

    rafId = visible ? requestAnimationFrame(frame) : null;
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !rafId) { lastY = window.scrollY; rafId = requestAnimationFrame(frame); }
  }).observe(reelL.ownerSVGElement);
})();

// ─── Vu-mètre (À propos) : l'aiguille réagit au défilement ───
(function () {
  const needle = document.getElementById('vuNeedle');
  if (!needle) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const REST = -44.25, MAX = -16;  // butée gauche (position de la photo), jamais plus loin que le « 5 »
  let visible = false, rafId = null;
  let lastY = window.scrollY, level = 0, angle = REST;

  function frame() {
    const y = window.scrollY;
    const speed = Math.min(1, Math.abs(y - lastY) / 30);
    lastY = y;
    level += (speed - level) * (speed > level ? 0.3 : 0.045);
    const flutter = level > 0.03 ? (Math.random() - 0.5) * 3 * level : 0;
    const target = Math.min(MAX, REST + level * (MAX - REST) + flutter);
    angle += (target - angle) * (target > angle ? 0.22 : 0.07);
    angle = Math.min(MAX, angle);
    needle.setAttribute('transform', `rotate(${angle.toFixed(2)} 336 605)`);
    rafId = visible ? requestAnimationFrame(frame) : null;
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !rafId) { lastY = window.scrollY; rafId = requestAnimationFrame(frame); }
  }).observe(needle.ownerSVGElement);
})();

// ─── Formulaire de contact (Web3Forms) ───
(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const status = form.querySelector('.cf-status');
  const button = form.querySelector('button[type="submit"]');

  function setStatus(text, kind) {
    status.textContent = text;
    status.className = 'cf-status' + (kind ? ' is-' + kind : '');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // vérification simple des champs obligatoires
    let ok = true;
    form.querySelectorAll('[required]').forEach((el) => {
      const bad = !el.value.trim() || (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      el.closest('.cf-field').classList.toggle('is-invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) { setStatus('Merci de remplir votre nom, un email valide et votre message.', 'error'); return; }

    button.disabled = true;
    setStatus('Envoi en cours…');
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify((() => {
          const fd = new FormData(form), out = Object.fromEntries(fd);
          out.projet = fd.getAll('projet').join(', ') || 'Non précisé';
          return out;
        })()),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        form.reset();
        setStatus('Merci, votre message est bien envoyé. On vous répond très vite.', 'ok');
      } else {
        throw new Error(data.message || 'Erreur');
      }
    } catch (err) {
      setStatus("L'envoi n'a pas fonctionné. Réessayez, ou appelez-nous au 07 68 84 66 48.", 'error');
    } finally {
      button.disabled = false;
    }
  });

  form.querySelectorAll('[required]').forEach((el) =>
    el.addEventListener('input', () => el.closest('.cf-field').classList.remove('is-invalid')));
})();


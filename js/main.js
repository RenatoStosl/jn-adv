/* ═══════════════════════════════════════════════════════════
   JN Advocacia — main.js
   ═══════════════════════════════════════════════════════════ */

/* ── Navbar scroll effect ───────────────────────────────────── */
const navbar = document.getElementById('navbar');

function updateNavbar() {
  if (window.scrollY > 40) {
    navbar.classList.add('navbar--scrolled');
  } else {
    navbar.classList.remove('navbar--scrolled');
  }
}

window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar();

/* ── Mobile menu toggle ─────────────────────────────────────── */
const menuToggle   = document.getElementById('menu-toggle');
const mainNav      = document.getElementById('main-nav');
const menuOverlay  = document.getElementById('menu-overlay');

function closeMenu() {
  menuToggle.classList.remove('open');
  mainNav.classList.remove('open');
  menuOverlay.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.classList.toggle('open');
  mainNav.classList.toggle('open', isOpen);
  menuOverlay.classList.toggle('open', isOpen);
  menuToggle.setAttribute('aria-expanded', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

menuOverlay.addEventListener('click', closeMenu);

mainNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeMenu);
});

/* ── Reveal on scroll (Intersection Observer) ───────────────── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ── Animated counter ───────────────────────────────────────── */
function animateCounter(el, target, decimal) {
  const duration = 1600;
  const start    = performance.now();

  function update(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const value    = eased * target;

    const prefix = el.dataset.prefix || '';
    if (decimal !== undefined) {
      el.textContent = prefix + value.toFixed(1).replace('.', ',');
    } else {
      el.textContent = prefix + Math.floor(value).toString();
    }

    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el      = entry.target;
      const target  = parseFloat(el.dataset.target);
      const decimal = el.dataset.decimal !== undefined ? parseInt(el.dataset.decimal) : undefined;
      animateCounter(el, target, decimal);
      counterObserver.unobserve(el);
    });
  },
  { threshold: 0.5 }
);

document.querySelectorAll('.stat__number').forEach(el => counterObserver.observe(el));

/* ── Particle canvas ────────────────────────────────────────── */
(function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;

  const canvas  = document.createElement('canvas');
  const ctx     = canvas.getContext('2d');
  container.appendChild(canvas);

  const PARTICLE_COUNT = 55;
  const particles = [];
  let W, H, animId;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function randomBetween(a, b) {
    return a + Math.random() * (b - a);
  }

  function createParticle() {
    return {
      x:    randomBetween(0, W),
      y:    randomBetween(0, H),
      r:    randomBetween(0.6, 2.2),
      vx:   randomBetween(-0.18, 0.18),
      vy:   randomBetween(-0.3, -0.08),
      alpha: randomBetween(0.15, 0.55),
      gold: Math.random() < 0.2,
    };
  }

  function init() {
    particles.length = 0;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(createParticle());
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.gold
        ? `rgba(200, 169, 110, ${p.alpha})`
        : `rgba(255, 255, 255, ${p.alpha})`;
      ctx.fill();

      p.x += p.vx;
      p.y += p.vy;

      if (p.y < -10) {
        p.y = H + 5;
        p.x = randomBetween(0, W);
      }
      if (p.x < -10) p.x = W + 5;
      if (p.x > W + 10) p.x = -5;
    });

    animId = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => {
    resize();
    init();
  }, { passive: true });

  resize();
  init();
  draw();

  const hero = document.getElementById('home');
  const heroObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      if (!animId) draw();
    } else {
      cancelAnimationFrame(animId);
      animId = null;
    }
  });
  heroObserver.observe(hero);
})();

/* ── FAQ accordion ──────────────────────────────────────────── */
document.querySelectorAll('.faq__question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item   = btn.closest('.faq__item');
    const answer = item.querySelector('.faq__answer');
    const isOpen = item.classList.contains('open');

    // Close all others
    document.querySelectorAll('.faq__item.open').forEach(openItem => {
      const a = openItem.querySelector('.faq__answer');
      openItem.classList.remove('open');
      openItem.querySelector('.faq__question').setAttribute('aria-expanded', 'false');
      a.style.maxHeight = null;
      setTimeout(() => { a.hidden = true; }, 400);
    });

    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      answer.hidden = false;
      answer.style.maxHeight = answer.scrollHeight + 'px';
    }
  });
});

/* ── Active nav link on scroll ──────────────────────────────── */
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.navbar__nav a');

function updateActiveLink() {
  let current = '';
  sections.forEach(sec => {
    const top = sec.offsetTop - 120;
    if (window.scrollY >= top) current = sec.id;
  });

  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
}

window.addEventListener('scroll', updateActiveLink, { passive: true });

/* ── Contact form → WhatsApp redirect ──────────────────────── */
const form = document.getElementById('contact-form');

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const name    = form.name.value.trim();
  const phone   = form.phone.value.trim();
  const area    = form.area.value || 'Não informada';
  const message = form.message.value.trim();

  if (!name || !phone || !message) {
    highlightEmpty(form);
    return;
  }

  const text = [
    `Olá! Vim pelo site da JN Advocacia.`,
    `*Nome:* ${name}`,
    `*Telefone:* ${phone}`,
    `*Área de interesse:* ${area}`,
    `*Mensagem:* ${message}`,
  ].join('\n');

  const encoded = encodeURIComponent(text);
  window.open(`https://wa.me/558398709929?text=${encoded}`, '_blank', 'noopener,noreferrer');
});

function highlightEmpty(frm) {
  frm.querySelectorAll('[required]').forEach(field => {
    if (!field.value.trim()) {
      field.style.borderColor = '#e05555';
      field.addEventListener('input', () => (field.style.borderColor = ''), { once: true });
    }
  });
}

/* ── Smooth active state for nav on click ───────────────────── */
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
  });
});

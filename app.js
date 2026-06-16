/* ═══════════════════════════════════════════
   RPG PORTFOLIO — app.js
═══════════════════════════════════════════ */

/* ── Particle System ── */
const canvas = document.getElementById('particles');
const ctx    = canvas.getContext('2d');
let W, H;

function resize() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', () => { resize(); });

const COLORS = ['rgba(124,58,237,', 'rgba(0,229,255,', 'rgba(255,215,0,'];

class Particle {
  constructor() { this.reset(true); }
  reset(init = false) {
    this.x     = Math.random() * W;
    this.y     = init ? Math.random() * H : H + 10;
    this.size  = Math.random() * 1.8 + 0.3;
    this.speed = Math.random() * 0.5 + 0.1;
    this.vx    = (Math.random() - 0.5) * 0.3;
    this.alpha = Math.random() * 0.4 + 0.05;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
  }
  update() {
    this.x += this.vx;
    this.y -= this.speed;
    if (this.y < -10) this.reset();
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color + this.alpha + ')';
    ctx.fill();
  }
}

const particles = Array.from({ length: 150 }, () => new Particle());

function drawParticles() {
  ctx.clearRect(0, 0, W, H);
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(drawParticles);
}
drawParticles();

/* ── Navbar scroll + hamburger ── */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobileMenu= document.getElementById('mobileMenu');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});

document.querySelectorAll('.mob-a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

/* ── Smooth scroll ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});

/* ── XP Bar Animation ── */
function animateXP() {
  const bar     = document.getElementById('xpBar');
  const xpText  = document.getElementById('xpText');
  const xpPct   = document.getElementById('xpPercent');
  const target  = 8500;
  const max     = 10000;
  const pct     = Math.round((target / max) * 100);

  setTimeout(() => {
    bar.style.width = pct + '%';
    // Count up XP number
    const duration = 2500;
    const start    = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur   = Math.floor(eased * target);
      xpText.textContent  = cur.toLocaleString() + ' / 10,000';
      xpPct.textContent   = Math.round(eased * pct) + '%';
      if (p < 1) requestAnimationFrame(tick);
      else {
        xpText.textContent = '8,500 / 10,000';
        xpPct.textContent  = pct + '%';
        showXPToast('+500 XP GAINED');
      }
    };
    requestAnimationFrame(tick);
  }, 600);
}

/* ── XP Toast ── */
function showXPToast(msg) {
  const toast = document.getElementById('xpToast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ── Counter animations ── */
function animateCounter(el) {
  const target   = parseInt(el.dataset.target, 10);
  const duration = 1800;
  const start    = performance.now();
  const tick = (now) => {
    const p    = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.floor(ease * target);
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = target;
  };
  requestAnimationFrame(tick);
}

/* ── Intersection Observers ── */
// Hero: trigger XP + counters once
const heroObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    animateXP();
    document.querySelectorAll('.fstat-n').forEach(animateCounter);
    heroObs.unobserve(entry.target);
  });
}, { threshold: 0.3 });
const charCard = document.getElementById('charCard');
if (charCard) heroObs.observe(charCard);

// Skill bars
const skillsObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('.skill-bar').forEach(bar => {
      bar.style.width = bar.dataset.w + '%';
    });
    skillsObs.unobserve(entry.target);
  });
}, { threshold: 0.2 });
const skillsGrid = document.querySelector('.skills-grid');
if (skillsGrid) skillsObs.observe(skillsGrid);

// Boss HP bar
const bossObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const hpBar = entry.target.querySelector('.boss-hp-bar');
    if (hpBar) hpBar.style.width = '88%';
    bossObs.unobserve(entry.target);
  });
}, { threshold: 0.3 });
const bossCard = document.querySelector('.boss-card');
if (bossCard) bossObs.observe(bossCard);

// Generic reveal
const revealEls = document.querySelectorAll('.reveal, .section-title, .section-tag, .section-sub');
revealEls.forEach(el => {
  if (!el.classList.contains('reveal')) {
    el.classList.add('reveal');
  }
});
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    revealObs.unobserve(entry.target);
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

// Skill cards staggered
const skillCardObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const cards = entry.target.querySelectorAll('.skill-card');
    cards.forEach((card, i) => {
      setTimeout(() => card.classList.add('visible'), i * 100);
    });
    skillCardObs.unobserve(entry.target);
  });
}, { threshold: 0.1 });
document.querySelectorAll('.skills-grid').forEach(g => {
  g.querySelectorAll('.skill-card').forEach(c => { c.classList.add('reveal'); revealObs.observe(c); });
  skillCardObs.observe(g);
});

// Timeline items
const tlObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    tlObs.unobserve(entry.target);
  });
}, { threshold: 0.2 });
document.querySelectorAll('.timeline-item').forEach(el => tlObs.observe(el));

// Achievement cards
const achObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const cards = entry.target.querySelectorAll('.ach-card');
    cards.forEach((card, i) => {
      const delay = (parseInt(card.dataset.delay) || 0) * 120;
      setTimeout(() => {
        card.classList.add('visible');
        showXPToast('🏆 ACHIEVEMENT UNLOCKED!');
      }, delay);
    });
    achObs.unobserve(entry.target);
  });
}, { threshold: 0.1 });
const achGrid = document.querySelector('.achievements-grid');
if (achGrid) achObs.observe(achGrid);

// Quest cards
document.querySelectorAll('.quest-card').forEach(card => {
  card.classList.add('reveal');
  revealObs.observe(card);
});

// Inventory slots
document.querySelectorAll('.inv-slot').forEach((slot, i) => {
  slot.style.transitionDelay = (i * 0.07) + 's';
  slot.classList.add('reveal');
  revealObs.observe(slot);
});

/* ── Quest Tabs ── */
document.querySelectorAll('.q-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.q-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.quest-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    const panel = document.getElementById('tab-' + tab.dataset.tab);
    if (panel) panel.classList.add('active');
  });
});

/* ── Start Quest Modal ── */
const startQuestBtn  = document.getElementById('startQuestBtn');
const questOverlay   = document.getElementById('questOverlay');
const questModalClose= document.getElementById('questModalClose');

if (startQuestBtn) {
  startQuestBtn.addEventListener('click', () => {
    questOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    showXPToast('⚔ QUEST STARTED!');
  });
}
if (questModalClose) {
  questModalClose.addEventListener('click', () => {
    questOverlay.classList.remove('open');
    document.body.style.overflow = '';
  });
}
if (questOverlay) {
  questOverlay.addEventListener('click', e => {
    if (e.target === questOverlay) {
      questOverlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    questOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }
});

/* ── Skill card XP toast on hover ── */
let toastTimeout;
document.querySelectorAll('.skill-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    clearTimeout(toastTimeout);
    const pts = card.dataset.skill;
    toastTimeout = setTimeout(() => showXPToast('⚡ +' + pts + ' STAT POINTS'), 300);
  });
});

/* ── Active nav highlight on scroll ── */
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-a');

const navHighlight = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    navLinks.forEach(a => {
      a.style.color = a.getAttribute('href') === '#' + id ? 'var(--cyan)' : '';
    });
  });
}, { threshold: 0.4 });

sections.forEach(s => navHighlight.observe(s));

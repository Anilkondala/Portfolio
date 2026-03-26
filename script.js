/* ================================================
   script.js – Anil Kondala Portfolio
   Features:
     • Particle canvas background
     • Typing / typewriter animation
     • Scroll-reveal (IntersectionObserver)
     • Navbar: active link + scroll shadow
     • Mobile hamburger menu
     • 3D card tilt on mouse move
     • Contact form feedback
     • Footer year
   ================================================ */

'use strict';

/* ================================================
   1. FOOTER YEAR
   ================================================ */
document.getElementById('year').textContent = new Date().getFullYear();


/* ================================================
   2. PARTICLE CANVAS BACKGROUND
   ================================================ */
(function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  const ctx    = canvas.getContext('2d');

  let W, H, particles = [];
  const COUNT       = 90;
  const MAX_DIST    = 130;
  const PARTICLE_R  = 1.8;

  const COLORS = ['#7c3aed', '#a78bfa', '#06b6d4', '#f472b6'];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : H + 10;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = -(Math.random() * 0.4 + 0.15);
      this.r  = PARTICLE_R * (0.5 + Math.random() * 0.8);
      this.alpha = 0.25 + Math.random() * 0.5;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.y < -10) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle   = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur  = 8;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function buildParticles() {
    particles = Array.from({ length: COUNT }, () => new Particle());
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const pa = particles[i], pb = particles[j];
        const dx = pa.x - pb.x, dy = pa.y - pb.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.15;
          ctx.save();
          ctx.globalAlpha  = alpha;
          ctx.strokeStyle  = '#a78bfa';
          ctx.lineWidth    = 0.8;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', () => { resize(); buildParticles(); });
  resize();
  buildParticles();
  animate();
})();


/* ================================================
   3. TYPING / TYPEWRITER ANIMATION
   ================================================ */
(function initTyping() {
  const el     = document.getElementById('typed-text');
  const phrases = [
    'Computer Science Engineer',
    'DSA Enthusiast',
    'Backend Developer',
    'Problem Solver',
    'Flask Developer',
    'Open Source Contributor',
  ];

  let phraseIdx = 0;
  let charIdx   = 0;
  let deleting  = false;
  let delay     = 110;

  function tick() {
    const current = phrases[phraseIdx];

    if (!deleting) {
      // Typing forward
      el.textContent = current.slice(0, ++charIdx);
      if (charIdx === current.length) {
        deleting = true;
        delay = 1800; // pause at full word
      } else {
        delay = 95 + Math.random() * 40;
      }
    } else {
      // Erasing
      el.textContent = current.slice(0, --charIdx);
      delay = 50;
      if (charIdx === 0) {
        deleting  = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        delay     = 300;
      }
    }

    setTimeout(tick, delay);
  }

  // Start after a short boot delay
  setTimeout(tick, 600);
})();


/* ================================================
   4. NAVBAR – SCROLL SHADOW + ACTIVE LINK
   ================================================ */
(function initNavbar() {
  const navbar  = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  // Add shadow on scroll
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    highlightNav();
  }, { passive: true });

  function highlightNav() {
    let current = '';
    const offset = window.innerHeight * 0.35;

    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - offset) {
        current = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === current);
    });
  }

  // Smooth scroll on nav click
  navLinks.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = document.getElementById(link.dataset.section);
      if (target) {
        const navH = navbar.offsetHeight;
        const top  = target.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top, behavior: 'smooth' });
      }
      // Close mobile menu if open
      hamburger.classList.remove('open');
      navLinksEl.classList.remove('open');
    });
  });

  highlightNav();
})();


/* ================================================
   5. HAMBURGER / MOBILE MENU
   ================================================ */
const hamburger   = document.getElementById('hamburger');
const navLinksEl  = document.getElementById('nav-links');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinksEl.classList.toggle('open');
});

// Close menu on outside click
document.addEventListener('click', e => {
  if (!hamburger.contains(e.target) && !navLinksEl.contains(e.target)) {
    hamburger.classList.remove('open');
    navLinksEl.classList.remove('open');
  }
});


/* ================================================
   6. SCROLL-REVEAL (IntersectionObserver)
   ================================================ */
(function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    // Fallback – make everything visible
    revealEls.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // fire once
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach(el => observer.observe(el));
})();


/* ================================================
   7. 3D CARD TILT ON MOUSE MOVE
   ================================================ */
(function initTilt() {
  const cards = document.querySelectorAll(
    '.project-card, .cert-card, .achieve-card, .about-card, .skill-category'
  );

  const MAX_TILT = 10; // degrees

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const rx     = ((e.clientY - cy) / (rect.height / 2)) * -MAX_TILT;
      const ry     = ((e.clientX - cx) / (rect.width  / 2)) *  MAX_TILT;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px) scale(1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();


/* ================================================
   8. CONTACT FORM – FEEDBACK
   ================================================ */
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    const btn  = form.querySelector('button[type="submit"]');
    const name = form.name.value.trim();

    if (!name || !form.email.value.trim() || !form.message.value.trim()) {
      showToast('Please fill in all fields.', 'error');
      return;
    }

    // Simulate sending
    btn.disabled    = true;
    btn.textContent = 'Sending…';

    setTimeout(() => {
      btn.disabled    = false;
      btn.innerHTML   = 'Send Message <i class="fa-solid fa-paper-plane"></i>';
      form.reset();
      showToast(`Thanks ${name}! I'll get back to you soon. 🚀`, 'success');
    }, 1400);
  });
})();


/* ================================================
   9. TOAST NOTIFICATION
   ================================================ */
function showToast(msg, type = 'success') {
  // Remove existing toast
  const old = document.querySelector('.toast');
  if (old) old.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.textContent = msg;

  // Inline styles so no extra CSS is needed
  Object.assign(toast.style, {
    position:     'fixed',
    bottom:       '28px',
    right:        '28px',
    zIndex:       '9999',
    padding:      '14px 22px',
    borderRadius: '12px',
    fontFamily:   "'Inter', sans-serif",
    fontSize:     '0.9rem',
    fontWeight:   '600',
    color:        '#fff',
    background:   type === 'success'
                  ? 'linear-gradient(135deg,#7c3aed,#06b6d4)'
                  : 'linear-gradient(135deg,#dc2626,#f97316)',
    boxShadow:    '0 8px 32px rgba(0,0,0,0.4)',
    opacity:      '0',
    transform:    'translateY(20px)',
    transition:   'opacity 0.4s ease, transform 0.4s ease',
    maxWidth:     '340px',
    lineHeight:   '1.4',
  });

  document.body.appendChild(toast);

  // Trigger entrance
  requestAnimationFrame(() => {
    toast.style.opacity   = '1';
    toast.style.transform = 'translateY(0)';
  });

  // Auto-hide after 3.5 s
  setTimeout(() => {
    toast.style.opacity   = '0';
    toast.style.transform = 'translateY(20px)';
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}


/* ================================================
   10. SMOOTH SCROLL POLYFILL FOR ANCHOR BUTTONS
       (.btn links like "Get In Touch", "View Projects")
   ================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href').slice(1);
    const target   = document.getElementById(targetId);
    if (target) {
      e.preventDefault();
      const navH = document.getElementById('navbar').offsetHeight;
      window.scrollTo({
        top:      target.getBoundingClientRect().top + window.scrollY - navH,
        behavior: 'smooth',
      });
    }
  });
});

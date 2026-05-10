(() => {
  // --- Utilities ---
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // --- Typing animation ---
  const typingWords = [
    'Front-End UI Systems',
    'Back-End Logic',
    'Database-Driven Apps',
    'Glass UI Design',
  ];

  const typingEl = $('#typingText');
  if (typingEl) {
    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let speed = 60;

    const tick = () => {
      const word = typingWords[wordIndex % typingWords.length];

      if (!deleting) {
        charIndex++;
        typingEl.textContent = word.slice(0, charIndex);
        if (charIndex >= word.length) {
          deleting = true;
          speed = 28;
        }
      } else {
        charIndex--;
        typingEl.textContent = word.slice(0, charIndex);
        if (charIndex <= 0) {
          deleting = false;
          wordIndex++;
          speed = 60;
        }
      }

      setTimeout(tick, speed);
    };

    tick();
  }

  // --- Smooth scroll (native handles, keep for older browsers) ---
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // --- Scroll reveal ---
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const ent of entries) {
        if (ent.isIntersecting) {
          ent.target.classList.add('revealed');
          io.unobserve(ent.target);
        }
      }
    }, { threshold: 0.12 });

    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('revealed'));
  }

  // --- 3D tilt for project cards ---
  $$('[data-tilt]').forEach(card => {
    const glass = card.querySelector('.proj__glass') || card;
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rotY = (px - 0.5) * 10; // left-right
      const rotX = (0.5 - py) * 10; // top-bottom

      glass.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(0)`;
    });

    card.addEventListener('mouseleave', () => {
      glass.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  });

  // --- Theme toggle (dark only by default; toggles subtle brightness) ---
  const themeToggle = $('#themeToggle');
  let bright = false;
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      bright = !bright;
      document.documentElement.style.filter = bright ? 'brightness(1.12) contrast(1.02)' : '';
    });
  }

  // --- Contact form (client-side demo) ---
  const form = $('#contactForm');
  const note = $('#formNote');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (note) {
        note.textContent = 'Message ready. Replace this demo handler with your email service (mailto/send API).';
      }
    });
  }

  // --- Footer year ---
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  // --- Particles (canvas) ---
  const canvas = $('#particles');
  if (canvas) {
    const ctx = canvas.getContext('2d', { alpha: true });
    let w = 0, h = 0;
    let dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));

    const rand = (min, max) => Math.random() * (max - min) + min;

    const particles = [];
    const CONFIG = {
      count: 80,
      linkDist: 120,
      speed: 0.22,
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles.length = 0;
      for (let i = 0; i < CONFIG.count; i++) {
        particles.push({
          x: rand(0, w),
          y: rand(0, h),
          r: rand(0.8, 2.2),
          vx: rand(-CONFIG.speed, CONFIG.speed),
          vy: rand(-CONFIG.speed, CONFIG.speed),
          a: rand(0.25, 0.85)
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      // Particles
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;

        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${p.a})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Links
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < CONFIG.linkDist) {
            const alpha = (1 - dist / CONFIG.linkDist) * 0.24;
            ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(draw);
  }
})();


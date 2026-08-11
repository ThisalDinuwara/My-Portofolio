/* cspell:disable */
'use strict';

/* ── PRELOADER ── */
(function () {
  const bar   = document.getElementById('preBar');
  const label = document.getElementById('preLabel');
  const pre   = document.getElementById('preloader');
  let pct = 0;
  document.body.style.overflow = 'hidden';
  const tick = setInterval(() => {
    pct += Math.random() * 18;
    if (pct >= 100) { pct = 100; clearInterval(tick); }
    const v = Math.floor(pct);
    bar.style.width   = v + '%';
    label.textContent = v + '%';
    if (pct === 100) setTimeout(() => {
      pre.classList.add('gone');
      document.body.style.overflow = '';
    }, 400);
  }, 80);
})();

/* ── CUSTOM CURSOR ── */
(function () {
  const cursor = document.getElementById('cursor');
  if (!cursor || window.matchMedia('(hover:none)').matches) return;
  const dot  = cursor.querySelector('.c-dot');
  const ring = cursor.querySelector('.c-ring');
  let mx = 0, my = 0, rx = 0, ry = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  (function animate() {
    dot.style.transform  = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(animate);
  })();
})();

/* ── HERO CANVAS — dark-blue particle field ── */
(function () {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];
  const mouse = { x: -1000, y: -1000 };

  function resize() { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(true); }
    reset(init) {
      this.x    = Math.random() * W;
      this.y    = init ? Math.random() * H : -10;
      this.vx   = (Math.random() - 0.5) * 0.2;
      this.vy   = 0.1 + Math.random() * 0.35;
      this.size = 0.5 + Math.random() * 1.8;
      this.alpha = 0.1 + Math.random() * 0.45;
      this.baseAlpha = this.alpha;
      this.tw = Math.random() * Math.PI * 2;
      this.twSpeed = 0.01 + Math.random() * 0.03;
      this.blue = Math.random() > 0.55;
    }
    update() {
      const dx = this.x - mouse.x, dy = this.y - mouse.y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < 130) { const f = (130 - d) / 130; this.vx += dx / d * f * 0.35; this.vy += dy / d * f * 0.35; }
      this.vx *= 0.97; this.vy *= 0.97;
      this.x += this.vx; this.y += this.vy;
      this.tw += this.twSpeed;
      this.alpha = this.baseAlpha * (0.55 + 0.45 * Math.sin(this.tw));
      if (this.y > H + 10) this.reset(false);
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle   = this.blue ? '#3b82f6' : 'rgba(148,186,255,0.7)';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < 130; i++) particles.push(new Particle());

  // shooting stars
  const meteors = [];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  class Meteor {
    constructor() {
      this.x = Math.random() * W * 0.7 + W * 0.2;
      this.y = -20;
      const ang = Math.PI * (0.62 + Math.random() * 0.16); // down-left-ish
      const sp  = 6 + Math.random() * 5;
      this.vx = Math.cos(ang) * sp;
      this.vy = Math.sin(ang) * sp;
      this.len = 80 + Math.random() * 70;
      this.life = 1;
    }
    update() {
      this.x += this.vx; this.y += this.vy; this.life -= 0.012;
    }
    draw() {
      const tx = this.x - this.vx / Math.hypot(this.vx, this.vy) * this.len;
      const ty = this.y - this.vy / Math.hypot(this.vx, this.vy) * this.len;
      const grad = ctx.createLinearGradient(this.x, this.y, tx, ty);
      grad.addColorStop(0, `rgba(190,220,255,${0.9 * this.life})`);
      grad.addColorStop(1, 'transparent');
      ctx.save();
      ctx.strokeStyle = grad; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(this.x, this.y); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.restore();
    }
  }

  canvas.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  canvas.addEventListener('mouseleave', () => { mouse.x = -1000; mouse.y = -1000; });

  (function loop() {
    ctx.clearRect(0, 0, W, H);

    // subtle blue radial glow
    const g = ctx.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.45, W * 0.6);
    g.addColorStop(0, 'rgba(59,130,246,0.06)');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    particles.forEach(p => { p.update(); p.draw(); });

    // shooting stars: occasional spawn + render
    if (!reduceMotion && meteors.length < 2 && Math.random() < 0.004) meteors.push(new Meteor());
    for (let i = meteors.length - 1; i >= 0; i--) {
      meteors[i].update(); meteors[i].draw();
      if (meteors[i].life <= 0 || meteors[i].y > H + 40) meteors.splice(i, 1);
    }

    // connection lines
    for (let i = 0; i < particles.length; i++)
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < 90) {
          ctx.save();
          ctx.globalAlpha = (1 - d / 90) * 0.07;
          ctx.strokeStyle = '#3b82f6';
          ctx.lineWidth   = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
          ctx.restore();
        }
      }
    requestAnimationFrame(loop);
  })();
})();

/* ── HEADER SCROLL + PROGRESS BAR ── */
(function () {
  const header = document.getElementById('header');
  const bar    = document.getElementById('scrollBar');
  window.addEventListener('scroll', () => {
    const s = window.scrollY;
    if (header) header.classList.toggle('scrolled', s > 30);
    if (bar) {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (total > 0 ? s / total * 100 : 0) + '%';
    }
  }, { passive: true });
})();

/* ── MOBILE MENU ── */
(function () {
  const burger = document.getElementById('burger');
  const menu   = document.getElementById('mobMenu');
  if (!burger || !menu) return;
  function toggle(open) {
    burger.classList.toggle('open', open);
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', () => toggle(!menu.classList.contains('open')));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggle(false)));
})();

/* ── TYPEWRITER ── */
(function () {
  const el = document.getElementById('roleText');
  if (!el) return;
  const roles = ['Full Stack Developer', 'UI/UX Designer', 'C# Developer', 'PHP Developer', 'AI Enthusiast'];
  let ri = 0, ci = 0, deleting = false;
  function type() {
    const word = roles[ri];
    el.textContent = deleting ? word.substring(0, ci--) : word.substring(0, ci++);
    if (!deleting && ci > word.length)  { deleting = true; setTimeout(type, 1600); return; }
    if (deleting && ci < 0)             { deleting = false; ri = (ri + 1) % roles.length; ci = 0; }
    setTimeout(type, deleting ? 48 : 88);
  }
  type();
})();

/* ── SCROLL REVEAL ── */
(function () {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.ru').forEach(el => io.observe(el));
})();

/* ── STAT COUNTERS ── */
(function () {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const target = +e.target.dataset.target;
      let cur = 0;
      const step = () => { cur = Math.min(cur + 1, target); e.target.textContent = cur; if (cur < target) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      io.unobserve(e.target);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.hs-n').forEach(el => io.observe(el));
})();

/* ── SKILL BARS ── */
(function () {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.style.width = e.target.dataset.w + '%'; io.unobserve(e.target); } });
  }, { threshold: 0.3 });
  document.querySelectorAll('.sb-fill').forEach(b => io.observe(b));
})();

/* ── CERTIFICATE VERIFY BUTTONS ── */
document.querySelectorAll('.cert-verify-btn').forEach(function(btn) {
  btn.addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    var url = this.getAttribute('data-url') || this.getAttribute('href');
    if (url) window.open(url, '_blank');
  });
});

/* ── ALL OTHER EXTERNAL LINKS ── */
document.querySelectorAll('a[target="_blank"]').forEach(function(link) {
  link.addEventListener('click', function(e) {
    var href = this.getAttribute('href');
    if (href && (href.startsWith('http://') || href.startsWith('https://'))) {
      e.preventDefault();
      window.open(href, '_blank');
    }
  });
});

/* ── MAGNETIC BUTTONS ── */
(function () {
  document.querySelectorAll('.nav-cta, .hero-cta, .proj-more a').forEach(btn => {
    btn.addEventListener('mousemove', function(e) {
      const r = this.getBoundingClientRect();
      const x = e.clientX - r.left - r.width  / 2;
      const y = e.clientY - r.top  - r.height / 2;
      this.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
    });
    btn.addEventListener('mouseleave', function() {
      this.style.transform = '';
    });
  });
})();

/* ── TILT CARDS ── */
(function () {
  document.querySelectorAll('.proj-card, .edu-card, .about-card').forEach(card => {
    card.addEventListener('mousemove', function(e) {
      const r   = this.getBoundingClientRect();
      const x   = (e.clientX - r.left) / r.width  - 0.5;
      const y   = (e.clientY - r.top)  / r.height - 0.5;
      this.style.transform = `perspective(600px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
      this.style.transition = 'transform 0.05s ease';
      const shine = this.querySelector('.card-shine');
      if (shine) {
        shine.style.opacity = '1';
        shine.style.background = `radial-gradient(circle at ${(x+0.5)*100}% ${(y+0.5)*100}%, rgba(255,255,255,0.08), transparent 60%)`;
      }
    });
    card.addEventListener('mouseleave', function() {
      this.style.transform = '';
      this.style.transition = 'transform 0.5s ease';
      const shine = this.querySelector('.card-shine');
      if (shine) shine.style.opacity = '0';
    });

    // Add shine layer
    const shine = document.createElement('div');
    shine.className = 'card-shine';
    card.style.position = 'relative';
    card.appendChild(shine);
  });
})();

/* ── GLITCH TEXT ON HOVER ── */
(function () {
  const title = document.querySelector('.hero-name');
  if (!title) return;
  let glitching = false;
  const chars = '!<>-_\\/[]{}—=+*^?#@$%';
  const orig = title.textContent;
  title.addEventListener('mouseenter', function() {
    if (glitching) return;
    glitching = true;
    let iter = 0;
    const interval = setInterval(() => {
      title.textContent = orig.split('').map((c, i) => {
        if (i < iter) return orig[i];
        return c === ' ' ? ' ' : chars[Math.floor(Math.random() * chars.length)];
      }).join('');
      if (iter >= orig.length) { clearInterval(interval); title.textContent = orig; glitching = false; }
      iter += 0.5;
    }, 30);
  });
})();

/* ── FLOATING SKILL TAGS ── */
(function () {
  document.querySelectorAll('.edu-tags span, .proj-tags span').forEach((tag, i) => {
    tag.style.animationDelay = (i * 0.08) + 's';
    tag.classList.add('float-tag');
  });
})();

/* ── CURSOR TRAIL ── */
(function () {
  if (window.matchMedia('(hover:none)').matches) return;
  const trail = [];
  const N = 8;
  for (let i = 0; i < N; i++) {
    const dot = document.createElement('div');
    dot.className = 'cursor-trail';
    dot.style.cssText = `position:fixed;pointer-events:none;z-index:9998;border-radius:50%;
      width:${4 - i*0.3}px;height:${4 - i*0.3}px;
      background:rgba(59,130,246,${0.6 - i*0.06});transition:opacity .3s;`;
    document.body.appendChild(dot);
    trail.push({ el: dot, x: 0, y: 0 });
  }
  let mx = 0, my = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  (function animate() {
    trail.forEach((t, i) => {
      const prev = i === 0 ? { x: mx, y: my } : trail[i - 1];
      t.x += (prev.x - t.x) * 0.35;
      t.y += (prev.y - t.y) * 0.35;
      t.el.style.left = t.x + 'px';
      t.el.style.top  = t.y + 'px';
    });
    requestAnimationFrame(animate);
  })();
})();

/* ── SECTION ACTIVE NAV HIGHLIGHT ── */
(function () {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-links a');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-links a[href="#${e.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(s => io.observe(s));
})();

/* ── CONTACT FORM ── */
function submitForm(e) {
  e.preventDefault();
  const btn     = document.getElementById('btnTxt');
  const success = document.getElementById('cSuccess');
  btn.textContent = 'Sending…';
  setTimeout(() => {
    btn.textContent = 'Send Message';
    e.target.reset();
    success.classList.add('show');
    setTimeout(() => success.classList.remove('show'), 5000);
  }, 1200);
}

/* ── TIMELINE SCROLL REVEAL ── */
(function () {
  const io = new IntersectionObserver(entries => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 120);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.tl-item').forEach(el => io.observe(el));
})();
/* ── HERO CARD MOUSE TILT ── */
(function () {
  const card = document.querySelector('.hcard');
  if (!card) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const MAX = 7;
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    card.style.animationPlayState = 'paused';
    card.style.transform =
      `perspective(900px) rotateY(${px * MAX}deg) rotateX(${-py * MAX}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.animationPlayState = '';
  });
})();

/* ── FOOTER: live Sri Lanka clock, year, back-to-top ── */
(function () {
  const clock = document.getElementById('ftClock');
  const yearEl = document.getElementById('ftYear');
  const topBtn = document.getElementById('ftTop');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  if (clock) {
    const tick = () => {
      // Sri Lanka time = UTC + 5:30
      const now = new Date();
      const sl = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
      const p = n => String(n).padStart(2, '0');
      clock.textContent = `${p(sl.getHours())}:${p(sl.getMinutes())}:${p(sl.getSeconds())}`;
    };
    tick(); setInterval(tick, 1000);
  }
  if (topBtn) {
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
})();


/* ══════════════════════════════════════════════════════════════
   SKILLS — CATEGORY TABS
   ══════════════════════════════════════════════════════════════ */
(function () {
  const bar = document.querySelector('.sk-tabs');
  if (!bar) return;

  const tabs   = Array.from(bar.querySelectorAll('.sk-tab'));
  const glider = bar.querySelector('.sk-glider');
  const panels = Array.from(document.querySelectorAll('.sk-panel'));

  function moveGlider(tab) {
    if (!glider || !tab) return;
    glider.style.width = tab.offsetWidth + 'px';
    glider.style.transform = 'translateX(' + tab.offsetLeft + 'px)';
  }

  function activate(tab, scrollIntoView) {
    tabs.forEach(t => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    const key = tab.dataset.tab;
    panels.forEach(p => {
      const on = p.dataset.panel === key;
      // remove + reflow + re-add so the stagger animation replays each time
      p.classList.remove('is-active');
      if (on) { void p.offsetWidth; p.classList.add('is-active'); }
    });

    moveGlider(tab);

    if (scrollIntoView && bar.scrollWidth > bar.clientWidth) {
      const target = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
      bar.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
    }
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => activate(tab, true));

    // keyboard: arrow keys move between tabs
    tab.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const i = tabs.indexOf(tab);
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      next.focus();
      activate(next, true);
    });
  });

  // pointer-tracked glow on the skill cards
  if (!window.matchMedia('(pointer: coarse)').matches) {
    document.querySelectorAll('.sk-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });
  }

  // position the glider once fonts/layout settle, and on resize
  const sync = () => moveGlider(bar.querySelector('.sk-tab.is-active'));
  window.addEventListener('load', sync);
  window.addEventListener('resize', sync);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
  requestAnimationFrame(sync);

  // the tab bar starts hidden inside a .ru block — reposition once revealed
  const skillsSec = document.getElementById('skills');
  if (skillsSec && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        setTimeout(sync, 420);
        obs.unobserve(en.target);
      });
    }, { threshold: 0.1 }).observe(skillsSec);
  }
})();


/* ══════════════════════════════════════════════════════════════
   PROJECTS — CATEGORY FILTER
   ══════════════════════════════════════════════════════════════ */
(function () {
  const bar = document.querySelector('.pj-tabs');
  if (!bar) return;

  const tabs   = Array.from(bar.querySelectorAll('.pj-tab'));
  const glider = bar.querySelector('.pj-glider');
  const items  = Array.from(document.querySelectorAll('.proj-item'));
  const empty  = document.getElementById('pjEmpty');

  function moveGlider(tab) {
    if (!glider || !tab) return;
    glider.style.width = tab.offsetWidth + 'px';
    glider.style.transform = 'translateX(' + tab.offsetLeft + 'px)';
  }

  function applyFilter(key) {
    let shown = 0;

    items.forEach(item => {
      const cats  = (item.dataset.cat || '').split(/\s+/).filter(Boolean);
      const match = key === 'all' || cats.includes(key);

      item.classList.remove('pj-in', 'pj-first');
      item.classList.toggle('pj-hidden', !match);

      if (match) {
        // restart the entry animation, staggered by position
        void item.offsetWidth;
        item.style.animationDelay = (shown * 0.08) + 's';
        item.classList.add('pj-in');
        if (shown === 0) item.classList.add('pj-first');
        shown++;
      }
    });

    if (empty) empty.classList.toggle('show', shown === 0);
  }

  function activate(tab, scrollIntoView) {
    tabs.forEach(t => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    applyFilter(tab.dataset.filter);
    moveGlider(tab);

    if (scrollIntoView && bar.scrollWidth > bar.clientWidth) {
      const target = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
      bar.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
    }
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => activate(tab, true));

    tab.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const i = tabs.indexOf(tab);
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      next.focus();
      activate(next, true);
    });
  });

  // set the initial "All" state without replaying animations on load
  const first = items.find(i => !i.classList.contains('pj-hidden'));
  if (first) first.classList.add('pj-first');

  const sync = () => moveGlider(bar.querySelector('.pj-tab.is-active'));
  window.addEventListener('load', sync);
  window.addEventListener('resize', sync);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
  requestAnimationFrame(sync);

  const projSec = document.getElementById('projects');
  if (projSec && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        setTimeout(sync, 420);
        obs.unobserve(en.target);
      });
    }, { threshold: 0.1 }).observe(projSec);
  }
})();
/* =====================================================
   SPARK IUCEE-RVCE v4 — JavaScript
   Full bidirectional scroll animation
   Cursor highlight (no blur)
   Canvas blue particles · 3D card · Stats
   ===================================================== */

// ─────── PRELOADER & PAGE TRANSITION ───────
const preloader = document.getElementById('preloader');
const pageTransition = document.getElementById('pageTransition');

window.addEventListener('load', () => {
  setTimeout(() => {
    if(preloader) preloader.classList.add('done');
    if(pageTransition) pageTransition.classList.add('pt-loaded');
    document.body.style.overflow = 'auto';
    startCanvas();
    initCounters();
    initMouseGlow();
  }, 1800);
});
document.body.style.overflow = 'hidden';

// ─────── CURSOR ───────
const cur = document.getElementById('cursor');
const fol = document.getElementById('cursorFollower');
let mx = 0, my = 0, fx = 0, fy = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cur.style.left = mx + 'px'; cur.style.top = my + 'px';
});
(function loop() {
  fx += (mx - fx) * .13; fy += (my - fy) * .13;
  fol.style.left = fx + 'px'; fol.style.top = fy + 'px';
  requestAnimationFrame(loop);
})();

document.querySelectorAll('a, button, .wing-card, .vm-card, .ev-card, .dig-card, .gg-item, .cs-link')
  .forEach(el => {
    el.addEventListener('mouseenter', () => { cur.classList.add('on'); fol.classList.add('on'); });
    el.addEventListener('mouseleave', () => { cur.classList.remove('on'); fol.classList.remove('on'); });
  });

// ─────── NAVBAR ───────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
  // Active nav
  const sy = window.scrollY;
  document.querySelectorAll('.nl[data-s]').forEach(link => {
    const sec = document.getElementById(link.dataset.s);
    if (!sec) return;
    const top = sec.offsetTop - 120;
    if (sy >= top && sy < top + sec.offsetHeight) {
      document.querySelectorAll('.nl').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    }
  });
}, { passive: true });

// ─────── HAMBURGER ───────
const ham = document.getElementById('ham');
const navLinks = document.getElementById('navLinks');
ham.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  const [s1,s2,s3] = ham.querySelectorAll('span');
  s1.style.transform = open ? 'rotate(45deg) translate(5px,5px)' : '';
  s2.style.opacity   = open ? '0' : '';
  s3.style.transform = open ? 'rotate(-45deg) translate(5px,-5px)' : '';
});

// ─────── SMOOTH ANCHOR ───────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    navLinks.classList.remove('open');
    ham.querySelectorAll('span').forEach(s => { s.style.transform=''; s.style.opacity=''; });
  });
});

// ─────── HERO CANVAS (blue particle network) ───────
function startCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const PTS = [];
  for (let i = 0; i < 95; i++) PTS.push(makeParticle(canvas));

  function makeParticle(c) {
    return {
      x:  Math.random() * c.width,
      y:  Math.random() * c.height,
      vx: (Math.random() - .5) * .55,
      vy: (Math.random() - .5) * .55,
      r:  Math.random() * 2 + .6,
      h:  Math.random() > .5 ? 207 : 190,
      a:  .10 + Math.random() * .22
    };
  }

  (function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    PTS.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      ctx.save();
      ctx.globalAlpha = p.a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${p.h},72%,52%)`;
      ctx.fill();
      ctx.restore();
    });
    // connections
    for (let i = 0; i < PTS.length; i++) {
      for (let j = i+1; j < PTS.length; j++) {
        const dx = PTS[i].x - PTS[j].x, dy = PTS[i].y - PTS[j].y;
        const d  = Math.hypot(dx, dy);
        if (d < 132) {
          ctx.save();
          ctx.globalAlpha = (1 - d/132) * .12;
          ctx.strokeStyle = '#1565C0';
          ctx.lineWidth = .8;
          ctx.beginPath(); ctx.moveTo(PTS[i].x,PTS[i].y); ctx.lineTo(PTS[j].x,PTS[j].y); ctx.stroke();
          ctx.restore();
        }
      }
    }
    requestAnimationFrame(tick);
  })();
}

// ─────── 3D CARD ───────
const hCard = document.getElementById('heroCard');
const hcInner = document.getElementById('hcInner');
let isHover = false, autoA = 0;

if (hCard && hcInner) {
  hCard.addEventListener('mouseenter', () => { isHover = true; });
  hCard.addEventListener('mouseleave', () => {
    isHover = false;
    hcInner.style.transform = '';
  });
  hCard.addEventListener('mousemove', e => {
    const r = hCard.getBoundingClientRect();
    const x = (e.clientX - r.left)/r.width - .5;
    const y = (e.clientY - r.top)/r.height - .5;
    hcInner.style.transform = `perspective(1200px) rotateY(${x*28}deg) rotateX(${-y*28}deg) scale3d(1.03,1.03,1.03)`;
  });
  (function autoRot() {
    if (!isHover) {
      autoA += .28;
      const ry = Math.sin(autoA * .017) * 14;
      const rx = Math.sin(autoA * .011) * 8;
      hcInner.style.transform = `perspective(1200px) rotateY(${ry}deg) rotateX(${rx}deg)`;
    }
    requestAnimationFrame(autoRot);
  })();
}

// ─────── BIDIRECTIONAL SCROLL ANIMATIONS ───────
// Uses threshold 0.18 — triggers while element is STILL PARTIALLY VISIBLE
// so the user sees the full transition in BOTH directions
const animEls = document.querySelectorAll('.anim');

const animObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const el = entry.target;
    const delay = parseInt(el.dataset.delay || 0);

    if (entry.isIntersecting) {
      // Scrolling down — animate IN with stagger delay
      clearTimeout(el._hideTimer);
      el._showTimer = setTimeout(() => {
        el.classList.add('show');
      }, delay);
    } else {
      // Scrolling up (or quickly past) — animate OUT
      // Only reverse if element is ABOVE viewport (user scrolled up)
      clearTimeout(el._showTimer);
      if (entry.boundingClientRect.top < 0) {
        // Element exited TOP — it's now above; reset instantly (no stutter)
        el.style.transition = 'none';
        el.classList.remove('show');
        requestAnimationFrame(() => {
          el.style.transition = '';
        });
      } else {
        // Element exiting BOTTOM (scrolling up, element going back below fold)
        // Animate OUT fully — user can see it
        el.classList.remove('show');
      }
    }
  });
}, {
  threshold: 0.18,           // Trigger when 18% visible
  rootMargin: '0px 0px -5% 0px'  // Trigger slightly before fully visible
});

animEls.forEach(el => animObs.observe(el));

// Parallax blobs
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  document.querySelectorAll('.hero-blob').forEach((b, i) => {
    b.style.transform = `translateY(${y * (i+1) * .10}px)`;
  });
}, { passive: true });

// ─────── STAT COUNTERS ───────
function initCounters() {
  const allNums = document.querySelectorAll('.hs-num, .cstat-n');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el  = e.target;
      const end = parseInt(el.dataset.t);
      countUp(el, end);
      obs.unobserve(el);
    });
  }, { threshold: .5 });
  allNums.forEach(n => obs.observe(n));
}

function countUp(el, end, dur = 1800) {
  const t0 = performance.now();
  (function run(ts) {
    const p = Math.min((ts - t0) / dur, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1-p, 3)));
    if (p < 1) requestAnimationFrame(run);
  })(t0);
}

// ─────── MOUSE GLOW & EASTER EGG ───────
function initMouseGlow() {
  const glow = document.getElementById('mouseGlow');
  if (!glow) return;
  document.addEventListener('mousemove', e => {
    glow.classList.add('active');
    glow.style.setProperty('--x', e.clientX + 'px');
    glow.style.setProperty('--y', e.clientY + 'px');
  });
}

let typedStr = '';
document.addEventListener('keydown', e => {
  if (e.key.length === 1) typedStr += e.key.toLowerCase();
  if (typedStr.length > 5) typedStr = typedStr.slice(-5);
  if (typedStr === 'spark') {
    alert('🔥 Welcome to SPARK Developer Mode!');
    typedStr = '';
    document.body.style.filter = 'hue-rotate(90deg)';
    setTimeout(() => { document.body.style.filter = ''; }, 3000);
  }
});

// ─────── LOGO SECTION RINGS ───────
// Slight parallax tilt on logo wrap with mouse
const logoWrap = document.querySelector('.lb-logo-wrap');
if (logoWrap) {
  document.addEventListener('mousemove', e => {
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;
    logoWrap.style.transform = `perspective(600px) rotateY(${dx*10}deg) rotateX(${-dy*8}deg)`;
  });
}

console.log('%c⚡ SPARK IUCEE-RVCE','color:#1565C0;font-size:28px;font-weight:900;letter-spacing:4px;');
console.log('%cStudying through Projects and Activities for Renewing Knowledge','color:#888;font-size:13px;');

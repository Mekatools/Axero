const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Attaches tactile 3D perspective tilt + dynamic light glare to any card surface.
 */
export function bindTiltSurface(el) {
  if (!el || el.dataset.tiltBound === '1' || prefersReducedMotion()) return;
  el.dataset.tiltBound = '1';

  const maxTilt = el.classList.contains('prism-card') ? 7 : 5.5;

  el.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * (maxTilt * 2);
    const ry = (px - 0.5) * (maxTilt * 2);

    el.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
    el.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
  });

  el.addEventListener('pointerleave', () => {
    el.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
  });
}

/**
 * Kinetic choreography for freshly rendered cards and sections.
 */
export function animateViewEntrance(container) {
  if (!container || prefersReducedMotion() || !window.gsap) return;

  const targets = container.querySelectorAll('.repo-card, .release-panel, .detail-aside, .legal-card');
  if (!targets.length) return;

  window.gsap.fromTo(
    targets,
    { y: 18, opacity: 0.01 },
    {
      y: 0,
      opacity: 1,
      duration: 0.55,
      stagger: 0.045,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    }
  );
}

/**
 * Continuous 60 FPS Magnetic Airflow & Harmonic Field Canvas
 */
function startAtelierField() {
  const canvas = document.getElementById('atelier-field');
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const reduced = prefersReducedMotion();
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let time = 0;
  let scrollVelocity = 0;
  let lastScrollY = window.scrollY;

  const pointer = { x: -9999, y: -9999, active: false };

  // Ambient floating luminous nodes
  const nodes = Array.from({ length: 24 }, (_, idx) => ({
    xFrac: ((idx * 37) % 100) / 100,
    yFrac: ((idx * 61) % 100) / 100,
    radius: 1.5 + (idx % 3) * 1.1,
    speed: 0.00035 + (idx % 5) * 0.00012,
    phase: idx * 0.9,
    accent: idx % 4 === 0 ? 'vermilion' : idx % 3 === 0 ? 'cobalt' : 'ink',
  }));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function onPointerMove(e) {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  }

  function onPointerLeave() {
    pointer.active = false;
  }

  function onScroll() {
    const delta = window.scrollY - lastScrollY;
    lastScrollY = window.scrollY;
    scrollVelocity = Math.max(-24, Math.min(24, delta * 0.45));

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const mix = Math.min(1, Math.max(0, window.scrollY / (maxScroll * 0.75)));
    document.documentElement.style.setProperty('--scroll-mix', mix.toFixed(3));
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    time += 0.014 + Math.abs(scrollVelocity) * 0.0012;
    scrollVelocity *= 0.92;

    const cols = width < 700 ? 11 : 18;
    const rows = width < 700 ? 8 : 11;
    const spacingX = width / cols;
    const spacingY = height / rows;

    // Draw living vector field needles
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++) {
        const baseX = c * spacingX + spacingX * 0.5;
        const baseY = r * spacingY + spacingY * 0.5;

        let angle =
          Math.sin(c * 0.35 + time * 0.85) * 0.55 +
          Math.cos(r * 0.42 - time * 0.65) * 0.55 +
          scrollVelocity * 0.025;

        let alpha = 0.09;
        let len = 13;

        if (pointer.active) {
          const dx = baseX - pointer.x;
          const dy = baseY - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 220) {
            const influence = 1 - dist / 220;
            const pushAngle = Math.atan2(dy, dx);
            angle = angle * (1 - influence) + pushAngle * influence;
            alpha += influence * 0.24;
            len += influence * 10;
          }
        }

        const x1 = baseX - Math.cos(angle) * (len * 0.5);
        const y1 = baseY - Math.sin(angle) * (len * 0.5);
        const x2 = baseX + Math.cos(angle) * (len * 0.5);
        const y2 = baseY + Math.sin(angle) * (len * 0.5);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle =
          (c + r) % 7 === 0
            ? `rgba(31, 94, 255, ${(alpha * 1.15).toFixed(3)})`
            : `rgba(17, 30, 46, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.15;
        ctx.stroke();
      }
    }

    // Draw drifting ambient nodes
    for (const node of nodes) {
      const nx =
        ((node.xFrac + Math.sin(time * 0.4 + node.phase) * 0.035 + 1) % 1) * width;
      const ny =
        ((node.yFrac + Math.cos(time * 0.35 + node.phase) * 0.045 + 1) % 1) * height;

      ctx.beginPath();
      ctx.arc(nx, ny, node.radius, 0, Math.PI * 2);
      if (node.accent === 'vermilion') {
        ctx.fillStyle = 'rgba(232, 74, 39, 0.22)';
      } else if (node.accent === 'cobalt') {
        ctx.fillStyle = 'rgba(31, 94, 255, 0.2)';
      } else {
        ctx.fillStyle = 'rgba(17, 30, 46, 0.14)';
      }
      ctx.fill();
    }

    if (!reduced && !document.hidden) {
      rafId = requestAnimationFrame(drawFrame);
    }
  }

  function handleVisibility() {
    if (document.hidden) {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!reduced && !rafId) {
      rafId = requestAnimationFrame(drawFrame);
    }
  }

  resize();
  onScroll();
  drawFrame();

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', handleVisibility);
  };
}

/**
 * Interactive Closing Footer Wave Canvas ("Ripples of the Commons")
 */
function startCommonsWave() {
  const canvas = document.getElementById('commons-wave');
  const wrap = canvas?.closest('.commons-canvas-wrap');
  if (!canvas || !wrap) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const reduced = prefersReducedMotion();
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let t = 0;
  const ripples = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = wrap.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function addRipple(clientX) {
    const rect = wrap.getBoundingClientRect();
    ripples.push({
      x: clientX - rect.left,
      amp: 26,
      age: 0,
    });
    if (ripples.length > 6) ripples.shift();
  }

  function onClick(e) {
    addRipple(e.clientX);
  }

  function onMove(e) {
    if (e.pointerType !== 'touch' && Math.random() < 0.08) {
      addRipple(e.clientX);
    }
  }

  const waveLayers = [
    { color: 'rgba(31, 94, 255, 0.28)', freq: 0.0085, amp: 18, speed: 0.9, yOffset: 0.56 },
    { color: 'rgba(232, 74, 39, 0.24)', freq: 0.011, amp: 14, speed: -1.15, yOffset: 0.64 },
    { color: 'rgba(17, 30, 46, 0.22)', freq: 0.0065, amp: 22, speed: 0.65, yOffset: 0.72 },
  ];

  function draw() {
    ctx.clearRect(0, 0, width, height);
    t += 0.02;

    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].age += 1;
      ripples[i].amp *= 0.965;
      if (ripples[i].amp < 0.5) ripples.splice(i, 1);
    }

    for (const layer of waveLayers) {
      ctx.beginPath();
      const baseY = height * layer.yOffset;
      for (let x = 0; x <= width; x += 8) {
        let rippleOffset = 0;
        for (const r of ripples) {
          const dist = Math.abs(x - r.x);
          rippleOffset += Math.sin(dist * 0.045 - r.age * 0.22) * r.amp * Math.exp(-dist * 0.005);
        }
        const y =
          baseY +
          Math.sin(x * layer.freq + t * layer.speed) * layer.amp +
          Math.cos(x * layer.freq * 0.5 - t * 0.7) * 7 +
          rippleOffset;

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = layer.color;
      ctx.lineWidth = 1.75;
      ctx.stroke();
    }

    if (!reduced && !document.hidden) {
      rafId = requestAnimationFrame(draw);
    }
  }

  function handleVisibility() {
    if (document.hidden) {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!reduced && !rafId) {
      rafId = requestAnimationFrame(draw);
    }
  }

  resize();
  draw();

  window.addEventListener('resize', resize);
  wrap.addEventListener('click', onClick);
  wrap.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    wrap.removeEventListener('click', onClick);
    wrap.removeEventListener('pointermove', onMove);
    document.removeEventListener('visibilitychange', handleVisibility);
  };
}

function initHeroGSAP() {
  if (prefersReducedMotion() || !window.gsap) return;
  const gsap = window.gsap;
  if (window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
  }

  const lines = document.querySelectorAll('.hero-title .title-line');
  if (lines.length) {
    gsap.from(lines, {
      y: 28,
      opacity: 0.1,
      duration: 0.75,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });
  }
}

export function initLivingMotion() {
  startAtelierField();
  startCommonsWave();
  initHeroGSAP();
}

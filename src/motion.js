export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function mulberry32(seed) {
  let a = seed | 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ridgePath(seed, base, amp, w = 1600, h = 900) {
  const rnd = mulberry32(seed);
  const ph = rnd() * 6.283;
  const n = 40;
  let d = `M0 ${h}`;
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w;
    const y =
      base -
      amp *
        (0.55 * Math.sin(i * 0.33 + ph) +
          0.3 * Math.sin(i * 0.91 + ph * 2) +
          0.15 * (rnd() * 2 - 1));
    d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d} L${w} ${h} Z`;
}

export function populateVistaRidgesAndImages() {
  document.querySelectorAll('.cnl-ridges').forEach((svg) => {
    const p1 = svg.querySelector('.ridge-p1');
    const p2 = svg.querySelector('.ridge-p2');
    const p3 = svg.querySelector('.ridge-p3');
    const p4 = svg.querySelector('.ridge-p4');
    if (p1) p1.setAttribute('d', ridgePath(3, 470, 70));
    if (p2) p2.setAttribute('d', ridgePath(11, 560, 80));
    if (p3) p3.setAttribute('d', ridgePath(23, 660, 70));
    if (p4) p4.setAttribute('d', ridgePath(41, 780, 60));
  });

  document.querySelectorAll('.cnl-img').forEach((img) => {
    if (img.complete && img.naturalWidth > 0) {
      img.dataset.ok = 'true';
    }
    img.addEventListener('load', () => {
      img.dataset.ok = 'true';
    });
    img.addEventListener('error', () => {
      img.dataset.ok = 'false';
      img.style.display = 'none';
    });
  });
}

export function bindMagneticPills(scope = document) {
  if (prefersReducedMotion() || !window.gsap) return;
  const gsap = window.gsap;

  scope.querySelectorAll('[data-magnetic]').forEach((el) => {
    if (el.dataset.magBound === '1') return;
    el.dataset.magBound = '1';

    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      gsap.to(el, {
        x: (e.clientX - r.left - r.width / 2) * 0.22,
        y: (e.clientY - r.top - r.height / 2) * 0.3,
        duration: 0.4,
        ease: 'power3.out',
      });
    });

    el.addEventListener('pointerleave', () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.7,
        ease: 'elastic.out(1, 0.45)',
      });
    });
  });
}

export function initNavDynamics() {
  const nav = document.getElementById('cnl-nav');
  const linksBox = document.getElementById('cnl-links');
  if (!nav) return;

  let last = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 8);
    const sheet = document.getElementById('cnl-mobile-sheet');
    const sheetOpen = sheet && !sheet.hidden;
    if (!sheetOpen) {
      if (y > 640 && y - last > 6) nav.classList.add('is-hidden');
      else if (last - y > 6 || y < 640) nav.classList.remove('is-hidden');
    }
    last = y;
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (linksBox) {
    const hover = (e) => {
      const el = e.currentTarget;
      linksBox.style.setProperty('--cnl-lx', `${el.offsetLeft}px`);
      linksBox.style.setProperty('--cnl-lw', `${el.offsetWidth}px`);
      linksBox.style.setProperty('--cnl-lo', '1');
    };
    const out = () => linksBox.style.setProperty('--cnl-lo', '0');

    linksBox.querySelectorAll('.cnl-link').forEach((a) => {
      a.addEventListener('pointerenter', hover);
      a.addEventListener('focus', hover);
      a.addEventListener('blur', out);
    });
    linksBox.addEventListener('pointerleave', out);
  }
}

export function initScrollChoreography(rootEl) {
  if (!rootEl || prefersReducedMotion() || !window.gsap || !window.ScrollTrigger) return;
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  const absTop = (el) => {
    let y = 0;
    let n = el;
    while (n) {
      y += n.offsetTop;
      n = n.offsetParent;
    }
    return y;
  };

  gsap.context(() => {
    const q = gsap.utils.selector(rootEl);

    const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
    intro
      .from(q('.cnl-nav'), {
        y: -24,
        autoAlpha: 0,
        duration: 1,
        clearProps: 'transform,opacity,visibility',
      })
      .from(q('[data-line]'), { yPercent: 115, rotate: 2.5, duration: 1.3, stagger: 0.1 }, 0.1)
      .from(q('.cnl-hero-copy [data-intro]'), { y: 18, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.3)
      .from(q('[data-hero-stage]'), { y: 110, autoAlpha: 0, scale: 0.94, duration: 1.6 }, 0.35);

    const hv = rootEl.querySelector('.cnl-hero-vista');
    if (hv) {
      const st = {
        start: 0,
        end: () => Math.max(220, absTop(hv) - window.innerHeight * 0.08),
        scrub: 0.6,
      };
      gsap.to(hv, { '--cnl-in': '0px', '--cnl-r': '0px', ease: 'none', scrollTrigger: st });
      gsap.fromTo(
        hv.querySelector('[data-vista-media]'),
        { scale: 1.16 },
        { scale: 1, ease: 'none', scrollTrigger: st }
      );
      gsap.to(hv.querySelector('[data-chat]'), {
        y: -50,
        ease: 'none',
        scrollTrigger: { trigger: hv, start: 'top 40%', end: 'bottom top', scrub: true },
      });

      const drift = hv.querySelector('[data-vista-drift]');
      if (drift) {
        const xTo = gsap.quickTo(drift, 'x', { duration: 1.2, ease: 'power3.out' });
        const yTo = gsap.quickTo(drift, 'y', { duration: 1.2, ease: 'power3.out' });
        const bubbles = Array.from(hv.querySelectorAll('[data-depth]'));
        hv.addEventListener('pointermove', (e) => {
          if (e.pointerType !== 'mouse') return;
          const b = hv.getBoundingClientRect();
          const nx = (e.clientX - b.left) / b.width - 0.5;
          const ny = (e.clientY - b.top) / b.height - 0.5;
          xTo(nx * -26);
          yTo(ny * -16);
          bubbles.forEach((el) => {
            const d = Number(el.dataset.depth || 1);
            gsap.to(el, {
              xPercent: nx * d * 3,
              yPercent: ny * d * 4,
              duration: 1,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          });
        });
      }
    }

    Array.from(rootEl.querySelectorAll('.cnl-vista'))
      .filter((v) => !v.classList.contains('cnl-hero-vista'))
      .forEach((v) => {
        const pc = v.closest('.cnl-canvas-pin');
        const big = v.classList.contains('cnl-cta-vista');
        gsap.fromTo(
          v,
          { clipPath: big ? 'inset(12% 9% 12% 9% round 40px)' : 'inset(7% 5% 7% 5% round 28px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 14px)',
            ease: 'none',
            scrollTrigger: {
              trigger: v,
              start: 'top 96%',
              end: big ? 'top 25%' : 'top 45%',
              scrub: 0.5,
              pinnedContainer: pc || undefined,
            },
          }
        );
        gsap.fromTo(
          v.querySelector('[data-vista-media]'),
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: v,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
              pinnedContainer: pc || undefined,
            },
          }
        );
      });

    rootEl.querySelectorAll('[data-scrub]').forEach((h) => {
      gsap.fromTo(
        h.querySelectorAll('[data-word]'),
        { opacity: 0.13 },
        {
          opacity: 1,
          stagger: 0.12,
          ease: 'none',
          scrollTrigger: { trigger: h, start: 'top 85%', end: 'top 40%', scrub: true },
        }
      );
    });

    const items = Array.from(rootEl.querySelectorAll('[data-reveal]'));
    gsap.set(items, { autoAlpha: 0, y: 28 });
    ScrollTrigger.batch(items, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.08,
          overwrite: true,
        }),
    });

    const fw = rootEl.querySelector('[data-foot-word]');
    if (fw) {
      gsap.fromTo(
        fw,
        { yPercent: 70 },
        {
          yPercent: 0,
          ease: 'none',
          scrollTrigger: { trigger: fw.parentElement, start: 'top bottom', end: 'bottom bottom', scrub: true },
        }
      );
    }
  }, rootEl);

  requestAnimationFrame(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

export function initPinnedCanvasScroll(stepCount, onStepChange) {
  const sec = document.getElementById('cnl-canvas-sec');
  const pin = document.getElementById('cnl-canvas-pin');
  if (!sec || !pin || !window.gsap || !window.ScrollTrigger) {
    return { jumpToStep: (idx) => onStepChange(idx) };
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  let trigger = null;

  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    sec.classList.add('is-pinned');
    trigger = ScrollTrigger.create({
      trigger: sec,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * stepCount * 0.75)}`,
      pin,
      anticipatePin: 1,
      onUpdate: (self) => {
        const p = Math.min(1, Math.max(0, self.progress));
        const k = Math.min(stepCount - 1, Math.max(0, Math.floor(p * stepCount)));
        const local = Math.min(1, Math.max(0, p * stepCount - k));
        sec.style.setProperty('--cnl-sp', String(local));
        onStepChange(k);
      },
    });
    return () => {
      trigger = null;
      sec.classList.remove('is-pinned');
      sec.style.removeProperty('--cnl-sp');
    };
  });

  return {
    jumpToStep(idx) {
      if (trigger) {
        const y = trigger.start + (trigger.end - trigger.start) * ((idx + 0.12) / stepCount);
        window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      } else {
        onStepChange(idx);
      }
    },
  };
}

export function animatePanelMorph(bodyEl, prevHeight) {
  if (!bodyEl || prefersReducedMotion() || !window.gsap) return;
  const gsap = window.gsap;
  const nextHeight = bodyEl.offsetHeight;

  gsap.context(() => {
    if (prevHeight && Math.abs(prevHeight - nextHeight) > 1) {
      gsap.fromTo(
        bodyEl,
        { height: prevHeight },
        { height: nextHeight, duration: 0.7, ease: 'expo.inOut', clearProps: 'height' }
      );
    }
    gsap.fromTo(
      bodyEl.querySelectorAll('[data-st]'),
      { autoAlpha: 0, y: 14, filter: 'blur(6px)' },
      {
        autoAlpha: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.6,
        stagger: 0.045,
        delay: 0.1,
        ease: 'power3.out',
        clearProps: 'filter,transform,opacity,visibility',
      }
    );
  }, bodyEl);
}

export function initStatsCountAnimation(gridEl, items, formatClock, formatStat) {
  if (!gridEl || prefersReducedMotion() || !window.gsap || !window.ScrollTrigger) return;
  const gsap = window.gsap;
  const fmt = (s, v) =>
    s.clock ? formatClock(v) : `${s.prefix || ''}${formatStat(v, s.decimals || 0)}${s.suffix || ''}`;

  const nums = Array.from(gridEl.querySelectorAll('[data-num]'));
  gsap.context(() => {
    nums.forEach((el, k) => {
      const s = items[k];
      if (!s) return;
      const o = { v: s.from != null ? s.from : 0 };
      el.textContent = fmt(s, o.v);
      gsap.to(o, {
        v: s.value,
        duration: s.clock ? 2.6 : 2.2,
        ease: s.clock ? 'power2.inOut' : 'power3.out',
        delay: k * 0.12,
        onUpdate: () => {
          el.textContent = fmt(s, o.v);
        },
        scrollTrigger: { trigger: gridEl, start: 'top 80%', once: true },
      });
    });
  }, gridEl);
}

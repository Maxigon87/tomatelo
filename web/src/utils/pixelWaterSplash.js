const SPLASH_COLORS = ['#22D3EE', '#8AEBFF', '#E0F7FA', '#0284C7'];

export function triggerPixelWaterSplash(event) {
  if (typeof document === 'undefined') return;
  const target = event?.currentTarget;
  let originX = window.innerWidth / 2;
  let originY = window.innerHeight / 2;

  if (target && target.getBoundingClientRect) {
    const rect = target.getBoundingClientRect();
    originX = rect.left + rect.width / 2;
    originY = rect.top + rect.height / 3;
  }

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.inset = '0';
  container.style.pointerEvents = 'none';
  container.style.zIndex = '9999';
  document.body.appendChild(container);

  const drops = Array.from({ length: 22 }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.35;
    const speed = 95 + Math.random() * 145;
    const size = 5 + Math.floor(Math.random() * 4);
    const el = document.createElement('div');
    el.style.position = 'absolute';
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.backgroundColor = SPLASH_COLORS[Math.floor(Math.random() * SPLASH_COLORS.length)];
    el.style.border = '1px solid #0A0E13';
    container.appendChild(el);
    return {
      el,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 35,
    };
  });

  const start = performance.now();
  const duration = 620;
  const gravity = 520;

  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    const alpha = Math.max(0, 1 - t * t);

    drops.forEach((d) => {
      const rawX = originX + d.vx * t;
      const rawY = originY + d.vy * t + 0.5 * gravity * t * t;
      const sx = Math.round(rawX / 2) * 2;
      const sy = Math.round(rawY / 2) * 2;
      d.el.style.transform = `translate(${sx}px, ${sy}px)`;
      d.el.style.opacity = String(alpha);
    });

    if (t < 1) {
      requestAnimationFrame(frame);
    } else {
      container.remove();
    }
  }

  requestAnimationFrame(frame);
}


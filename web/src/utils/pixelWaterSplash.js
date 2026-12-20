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

export function triggerSingleTapBubble(x, y) {
  if (typeof document === 'undefined') return;
  const bubble = document.createElement('div');
  bubble.style.position = 'fixed';
  bubble.style.left = `${x - 6}px`;
  bubble.style.top = `${y - 6}px`;
  bubble.style.width = '12px';
  bubble.style.height = '12px';
  bubble.style.backgroundColor = 'rgba(34, 211, 238, 0.45)';
  bubble.style.border = '2px solid rgba(138, 235, 255, 0.85)';
  bubble.style.boxShadow = 'inset 2px 2px 0 rgba(255,255,255,0.6)';
  bubble.style.pointerEvents = 'none';
  bubble.style.zIndex = '9999';
  document.body.appendChild(bubble);

  const start = performance.now();
  const duration = 750;

  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    if (t < 0.78) {
      const dy = -(t / 0.78) * 75;
      bubble.style.transform = `translateY(${Math.round(dy)}px)`;
      bubble.style.opacity = '0.85';
    } else {
      const popT = (t - 0.78) / 0.22;
      bubble.style.transform = `translateY(-75px) scale(${1 + popT * 0.6})`;
      bubble.style.opacity = String(Math.max(0, 1 - popT));
    }
    if (t < 1) {
      requestAnimationFrame(frame);
    } else {
      bubble.remove();
    }
  }

  requestAnimationFrame(frame);
}

export function triggerHeartBurst(event) {
  if (typeof document === 'undefined') return;
  const target = event?.currentTarget;
  let originX = window.innerWidth / 2;
  let originY = window.innerHeight / 2;
  if (target && target.getBoundingClientRect) {
    const rect = target.getBoundingClientRect();
    originX = rect.left + rect.width / 2;
    originY = rect.top + rect.height / 2;
  }

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.inset = '0';
  container.style.pointerEvents = 'none';
  container.style.zIndex = '9999';
  document.body.appendChild(container);

  const hearts = Array.from({ length: 7 }, () => {
    const el = document.createElement('span');
    el.textContent = '♥';
    el.style.position = 'absolute';
    el.style.fontSize = `${12 + Math.floor(Math.random() * 6)}px`;
    el.style.color = Math.random() > 0.3 ? '#FB7185' : '#F472B6';
    el.style.fontFamily = 'monospace';
    container.appendChild(el);
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
    const speed = 60 + Math.random() * 80;
    return { el, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 20 };
  });

  const start = performance.now();
  const duration = 700;
  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    const alpha = Math.max(0, 1 - t * t);
    hearts.forEach((h) => {
      const dx = h.vx * t;
      const dy = h.vy * t + 90 * t * t;
      h.el.style.transform = `translate(${originX + dx}px, ${originY + dy}px)`;
      h.el.style.opacity = String(alpha);
    });
    if (t < 1) {
      requestAnimationFrame(frame);
    } else {
      container.remove();
    }
  }
  requestAnimationFrame(frame);
}


export function triggerScreenEntrySplash() {
  if (typeof document === 'undefined') return;
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.inset = '0';
  container.style.pointerEvents = 'none';
  container.style.zIndex = '9998';
  container.style.overflow = 'hidden';
  document.body.appendChild(container);

  const w = window.innerWidth;
  const h = window.innerHeight;
  const colors = ['#22D3EE', '#8AEBFF', '#38BDF8', '#0EA5E9'];

  const drops = Array.from({ length: 24 }, () => {
    const size = 8 + Math.floor(Math.random() * 12);
    const el = document.createElement('div');
    el.style.position = 'absolute';
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    el.style.filter = `blur(${(2.0 + Math.random() * 2.5).toFixed(1)}px)`;
    el.style.imageRendering = 'pixelated';
    container.appendChild(el);

    const x = Math.random() * (w - size);
    const y = Math.random() * (h - size);
    const slideDist = 4 + Math.random() * 14;
    return { el, x, y, slideDist };
  });

  const start = performance.now();
  const duration = 2200;

  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    // Aparecen rápido (0..0.12), se quedan en el vidrio (0.12..0.45) y se desvanecen (0.45..1.0)
    const alpha =
      t < 0.12 ? t / 0.12 : t < 0.45 ? 1 : Math.max(0, 1 - (t - 0.45) / 0.55);
    const slideT = Math.min(1, t / 0.85);
    drops.forEach((d) => {
      const curY = d.y + d.slideDist * slideT;
      d.el.style.transform = `translate(${d.x}px, ${curY}px)`;
      d.el.style.opacity = String(alpha * 0.65);
    });
    if (t < 1) {
      requestAnimationFrame(frame);
    } else {
      container.remove();
    }
  }

  requestAnimationFrame(frame);
}

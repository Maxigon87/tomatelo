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
  // Un único pase de blur en GPU en el contenedor en vez de 24 capas con blur individual
  container.style.filter = 'blur(2.6px)';
  container.style.opacity = '0';
  container.style.willChange = 'opacity';
  container.style.transition = 'opacity 240ms ease-out';
  document.body.appendChild(container);

  const w = window.innerWidth;
  const h = window.innerHeight;
  const colors = ['#22D3EE', '#8AEBFF', '#38BDF8', '#0EA5E9'];

  const drops = Array.from({ length: 18 }, () => {
    const size = 9 + Math.floor(Math.random() * 12);
    const x = Math.random() * (w - size);
    const y = Math.random() * (h - size);
    const slideDist = 5 + Math.random() * 14;

    const el = document.createElement('div');
    el.style.position = 'absolute';
    el.style.left = '0px';
    el.style.top = '0px';
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    el.style.transition = 'transform 2000ms ease-out';
    container.appendChild(el);

    return { el, x, y, slideDist };
  });

  // Animación delegada al compositor GPU sin loop JS de 60fps
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      container.style.opacity = '0.65';
      for (const d of drops) {
        d.el.style.transform = `translate3d(${d.x.toFixed(1)}px, ${(d.y + d.slideDist).toFixed(1)}px, 0)`;
      }
    });
  });

  setTimeout(() => {
    container.style.transition = 'opacity 1150ms ease-in';
    container.style.opacity = '0';
  }, 980);

  setTimeout(() => {
    container.remove();
  }, 2200);
}


export function triggerTiltSideDrops(side = 'right', intensity = 0.5) {
  if (typeof document === 'undefined') return;

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.inset = '0';
  container.style.pointerEvents = 'none';
  container.style.zIndex = '9997';
  container.style.overflow = 'hidden';
  document.body.appendChild(container);

  const w = window.innerWidth;
  const h = window.innerHeight;
  const clampedInt = Math.max(0, Math.min(1, intensity));
  const count = 6 + Math.floor(clampedInt * 3); // 6 a 9 gotas dispersas
  const bandWidth = Math.min(115, Math.max(64, w * 0.27));
  const palettes = [
    { main: '#22D3EE', shade: '#0891B2', shine: '#E0F2FE' },
    { main: '#38BDF8', shade: '#0284C7', shine: '#F0F9FF' },
    { main: '#67E8F9', shade: '#06B6D4', shine: '#FFFFFF' },
  ];

  const drops = Array.from({ length: count }, (_, idx) => {
    const scale = 1.25 + Math.random() * 0.95; // ~10px a 18px ancho
    const dw = Math.round(8 * scale);
    const dh = Math.round(11 * scale);
    const pal = palettes[idx % palettes.length];

    const el = document.createElement('div');
    el.style.position = 'absolute';
    el.style.left = '0px';
    el.style.top = '0px';
    el.style.width = `${dw}px`;
    el.style.height = `${dh}px`;
    el.style.opacity = '0';
    el.style.willChange = 'transform, opacity';
    el.innerHTML = `<svg viewBox="0 0 8 11" width="${dw}" height="${dh}" shape-rendering="crispEdges" style="image-rendering:pixelated;display:block">
      <rect x="3" y="0" width="2" height="2" fill="#083344"/>
      <rect x="2" y="2" width="4" height="2" fill="#083344"/>
      <rect x="1" y="4" width="6" height="2" fill="#083344"/>
      <rect x="0" y="6" width="8" height="3" fill="#083344"/>
      <rect x="1" y="9" width="6" height="1" fill="#083344"/>
      <rect x="2" y="10" width="4" height="1" fill="#083344"/>
      <rect x="3" y="1" width="2" height="2" fill="${pal.main}"/>
      <rect x="2" y="3" width="4" height="2" fill="${pal.main}"/>
      <rect x="1" y="5" width="6" height="4" fill="${pal.main}"/>
      <rect x="2" y="9" width="4" height="1" fill="${pal.shade}"/>
      <rect x="4" y="6" width="3" height="3" fill="${pal.shade}"/>
      <rect x="2" y="5" width="1" height="3" fill="${pal.shine}"/>
    </svg>`;
    container.appendChild(el);

    // Dispersión horizontal en el costado inclinado y vertical en el tramo superior
    const randBand = Math.random() * (bandWidth - dw - 6);
    const startX =
      side === 'left'
        ? 6 + randBand
        : Math.max(8, w - bandWidth + randBand);
    const startY = -dh - Math.random() * 65 + (idx % 3) * (h * 0.07);
    const delay = idx * 38 + Math.random() * 110;
    const vy = 220 + Math.random() * 180 + clampedInt * 90;
    const gravity = 520 + Math.random() * 200;
    const vx = (side === 'right' ? 1 : -1) * (10 + Math.random() * 24);
    const tiltDeg = (side === 'right' ? -1 : 1) * (4 + Math.random() * 6);

    return { el, startX, startY, delay, vy, gravity, vx, tiltDeg, dh };
  });

  const t0 = performance.now();
  const maxDuration = 2100;

  function frame(now) {
    const elapsed = now - t0;
    let anyAlive = false;

    for (const d of drops) {
      if (elapsed < d.delay) {
        anyAlive = true;
        continue;
      }
      const dt = (elapsed - d.delay) / 1000;
      const x = d.startX + d.vx * dt;
      const y = d.startY + d.vy * dt + 0.5 * d.gravity * dt * dt;

      if (y < h + d.dh + 16) {
        anyAlive = true;
        const fadeIn = Math.min(1, dt / 0.09);
        const fadeOut = y > h * 0.82 ? Math.max(0, 1 - (y - h * 0.82) / (h * 0.22)) : 1;
        d.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${d.tiltDeg.toFixed(1)}deg)`;
        d.el.style.opacity = String((fadeIn * fadeOut * 0.92).toFixed(2));
      } else {
        d.el.style.opacity = '0';
      }
    }

    if (anyAlive && elapsed < maxDuration) {
      requestAnimationFrame(frame);
    } else {
      container.remove();
    }
  }

  requestAnimationFrame(frame);
}

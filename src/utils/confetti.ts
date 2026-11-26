interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  rotation: number;
  vRot: number;
}

const PALETTE = ['#38BDF8', '#22C55E', '#F59E0B', '#A78BFA', '#FB7185'];

export function triggerFireworks(intensity: 'combo' | 'victory' = 'combo') {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '60';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }

  const particles: Particle[] = [];
  const bursts = intensity === 'victory' ? 4 : 1;
  const countPerBurst = intensity === 'victory' ? 42 : 28;

  for (let b = 0; b < bursts; b++) {
    const originX =
      intensity === 'victory'
        ? canvas.width * (0.2 + b * 0.2)
        : canvas.width * 0.5;
    const originY =
      intensity === 'victory'
        ? canvas.height * (0.25 + (b % 2) * 0.12)
        : canvas.height * 0.34;

    for (let i = 0; i < countPerBurst; i++) {
      const angle = (Math.PI * 2 * i) / countPerBurst + (Math.random() - 0.5) * 0.3;
      const speed = 3 + Math.random() * (intensity === 'victory' ? 7 : 5.5);
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 4 + Math.random() * 4,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        alpha: 1,
        decay: 0.016 + Math.random() * 0.012,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
      });
    }
  }

  let rafId = 0;
  const render = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;

    for (const p of particles) {
      if (p.alpha <= 0.02) continue;
      alive = true;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.vx *= 0.985;
      p.alpha -= p.decay;
      p.rotation += p.vRot;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      ctx.restore();
    }

    if (alive) {
      rafId = requestAnimationFrame(render);
    } else {
      cancelAnimationFrame(rafId);
      canvas.remove();
    }
  };

  rafId = requestAnimationFrame(render);
}

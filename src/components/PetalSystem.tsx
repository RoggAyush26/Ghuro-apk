import { useEffect, useRef } from 'react';

interface PetalSystemProps {
  reducedMotion: boolean;
  isPageHidden: boolean;
}

interface Petal {
  x: number;
  y: number;
  baseVx: number;
  baseVy: number;
  vx: number;
  vy: number;
  size: number;
  depth: number; // 0.35 (far) to 1.15 (foreground)
  angle: number;
  spin: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  tumblePhase: number;
  tumbleSpeed: number;
  opacity: number;
  hueVariant: number;
}

function createPetal(width: number, height: number, scatterVertically: boolean): Petal {
  const depthRand = Math.random();
  // Weighted toward delicate midground & distant petals
  const depth = depthRand < 0.35 ? 0.4 + Math.random() * 0.25 : depthRand < 0.8 ? 0.65 + Math.random() * 0.28 : 0.95 + Math.random() * 0.22;
  const size = (4.8 + Math.random() * 5.2) * depth;

  return {
    x: scatterVertically ? Math.random() * width : -30 + Math.random() * (width * 0.85),
    y: scatterVertically ? Math.random() * height : -24 - Math.random() * 80,
    baseVx: (18 + Math.random() * 20) * (0.65 + depth * 0.55),
    baseVy: (14 + Math.random() * 18) * (0.55 + depth * 0.55),
    vx: 0,
    vy: 0,
    size,
    depth,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.95,
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.7 + Math.random() * 0.85,
    swayAmp: (12 + Math.random() * 18) * depth,
    tumblePhase: Math.random() * Math.PI * 2,
    tumbleSpeed: 0.9 + Math.random() * 1.1,
    opacity: Math.min(0.92, 0.36 + depth * 0.46),
    hueVariant: Math.random(),
  };
}

function drawSakuraPetal(ctx: CanvasRenderingContext2D, p: Petal) {
  const s = p.size;
  const flip = Math.cos(p.tumblePhase);
  const scaleY = 0.26 + Math.abs(flip) * 0.74;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.scale(1, scaleY);
  ctx.globalAlpha = p.opacity;

  // Delicate sakura petal path with gentle notch at tip
  ctx.beginPath();
  ctx.moveTo(0, s * 0.95);
  ctx.bezierCurveTo(-s * 0.95, s * 0.4, -s * 0.95, -s * 0.65, -s * 0.26, -s * 0.95);
  ctx.quadraticCurveTo(-s * 0.08, -s * 1.02, 0, -s * 0.74);
  ctx.quadraticCurveTo(s * 0.08, -s * 1.02, s * 0.26, -s * 0.95);
  ctx.bezierCurveTo(s * 0.95, -s * 0.65, s * 0.95, s * 0.4, 0, s * 0.95);
  ctx.closePath();

  const grad = ctx.createRadialGradient(0, s * 0.55, s * 0.05, 0, -s * 0.2, s * 1.25);
  if (p.hueVariant < 0.4) {
    grad.addColorStop(0, 'rgba(237, 165, 188, 0.92)');
    grad.addColorStop(0.55, 'rgba(252, 224, 232, 0.95)');
    grad.addColorStop(1, 'rgba(255, 248, 250, 0.9)');
  } else if (p.hueVariant < 0.8) {
    grad.addColorStop(0, 'rgba(244, 186, 204, 0.92)');
    grad.addColorStop(0.6, 'rgba(254, 236, 242, 0.96)');
    grad.addColorStop(1, 'rgba(255, 252, 253, 0.94)');
  } else {
    grad.addColorStop(0, 'rgba(224, 138, 166, 0.88)');
    grad.addColorStop(0.55, 'rgba(249, 208, 221, 0.94)');
    grad.addColorStop(1, 'rgba(255, 242, 246, 0.92)');
  }

  ctx.fillStyle = grad;
  ctx.fill();

  // Subtle bright rim on top-lit side
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 0.5;
  ctx.stroke();

  ctx.restore();
}

export function PetalSystem({ reducedMotion, isPageHidden }: PetalSystemProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const isMobile = width < 768;
    const targetCount = reducedMotion ? (isMobile ? 8 : 14) : isMobile ? 18 : 38;
    const petals: Petal[] = Array.from({ length: targetCount }, () =>
      createPetal(width, height, true)
    );

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of petals) {
        drawSakuraPetal(ctx, p);
      }
    };

    if (reducedMotion) {
      drawStaticFrame();
      const onResizeReduced = () => {
        resize();
        drawStaticFrame();
      };
      window.addEventListener('resize', onResizeReduced);
      return () => window.removeEventListener('resize', onResizeReduced);
    }

    if (isPageHidden) {
      return;
    }

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
      lastTime: performance.now(),
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const now = performance.now();
      const dt = Math.max(8, now - pointer.lastTime);
      if (pointer.active) {
        pointer.vx = Math.max(-220, Math.min(220, ((e.clientX - pointer.x) / dt) * 16));
        pointer.vy = Math.max(-220, Math.min(220, ((e.clientY - pointer.y) / dt) * 16));
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.lastTime = now;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const handleResize = () => {
      resize();
      const mobileNow = width < 768;
      const desired = mobileNow ? 18 : 38;
      while (petals.length < desired) {
        petals.push(createPetal(width, height, true));
      }
      if (petals.length > desired) {
        petals.length = desired;
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let lastTimestamp = performance.now();
    const interactionRadius = isMobile ? 90 : 145;

    const frame = (timestamp: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (timestamp - lastTimestamp) / 1000));
      lastTimestamp = timestamp;
      const timeSec = timestamp / 1000;

      // Decay pointer velocity smoothly
      pointer.vx *= 0.88;
      pointer.vy *= 0.88;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];

        // Organic spring breeze oscillation
        const breezeX = Math.sin(timeSec * p.swaySpeed + p.swayPhase) * p.swayAmp;
        const breezeY = Math.cos(timeSec * (p.swaySpeed * 0.72) + p.swayPhase) * (p.swayAmp * 0.25);

        // Smooth damped cursor curling force (never explodes!)
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          const radius = interactionRadius * (0.7 + p.depth * 0.45);
          if (distSq < radius * radius && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const falloff = (1 - dist / radius);
            const strength = falloff * falloff * 145 * (0.55 + p.depth * 0.6);
            const nx = dx / dist;
            const ny = dy / dist;
            // Gentle outward drift + soft perpendicular curl so petals swirl gracefully around the cursor
            const curlDir = i % 2 === 0 ? 1 : -1;
            const tx = -ny * curlDir;
            const ty = nx * curlDir;

            p.vx += (nx * strength * 0.58 + tx * strength * 0.55 + pointer.vx * falloff * 0.45) * dt * 2.1;
            p.vy += (ny * strength * 0.42 + ty * strength * 0.45 + pointer.vy * falloff * 0.38) * dt * 2.1;
            p.angle += curlDir * falloff * dt * 1.45;
          }
        }

        // Smoothly damp extra impulse velocity back to natural calm drift
        const damping = Math.exp(-dt * 2.4);
        p.vx *= damping;
        p.vy *= damping;

        p.x += (p.baseVx + breezeX + p.vx) * dt;
        p.y += (p.baseVy + breezeY + p.vy) * dt;
        p.angle += p.spin * dt;
        p.tumblePhase += p.tumbleSpeed * dt;

        // Softly recycle petals that drift off the right or bottom edges
        if (p.x > width + 36 || p.y > height + 36 || p.x < -64) {
          const spawnTop = Math.random() < 0.62;
          petals[i] = createPetal(width, height, false);
          if (spawnTop) {
            petals[i].x = -20 + Math.random() * (width * 0.92);
            petals[i].y = -20 - Math.random() * 40;
          } else {
            petals[i].x = -28 - Math.random() * 24;
            petals[i].y = Math.random() * (height * 0.72);
          }
        }

        drawSakuraPetal(ctx, p);
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
    };
  }, [reducedMotion, isPageHidden]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none select-none absolute inset-0 z-[2]"
      aria-hidden="true"
    />
  );
}

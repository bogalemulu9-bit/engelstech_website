import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../lib/theme';
import type { CSSProperties } from 'react';

interface Particle {
  x: number; y: number; size: number; speed: number;
  opacity: number; delay: number; life: number; maxLife: number;
}

interface ParticlesProps {
  count?: number;
  className?: string;
  style?: CSSProperties;
}

export function Particles({ count = 40, className, style }: ParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const rafRef = useRef<number>(0);
  const visibleRef = useRef(true);

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const resize = () => { canvas.width = parent.offsetWidth; canvas.height = parent.offsetHeight; };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    const io = new IntersectionObserver(([e]) => { visibleRef.current = e.isIntersecting; }, { threshold: 0 });
    io.observe(canvas);

    const make = (): Particle => ({
      x: Math.random() * canvas.width,
      y: canvas.height + Math.random() * 60,
      size: 0.8 + Math.random() * 1.8,
      speed: 0.25 + Math.random() * 0.45,
      opacity: 0, delay: Math.random() * 300,
      life: 0, maxLife: 130 + Math.random() * 170,
    });

    const particles: Particle[] = Array.from({ length: count }, make);
    const ctx = canvas.getContext('2d')!;

    const draw = () => {
      rafRef.current = requestAnimationFrame(draw);
      if (!visibleRef.current) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        if (p.delay > 0) { p.delay--; continue; }
        p.life++;
        p.y -= p.speed;
        const t = p.life / p.maxLife;
        p.opacity = t < 0.15 ? t / 0.15 : t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1;

        if (p.life >= p.maxLife) {
          Object.assign(p, make());
          p.y = canvas.height + 20;
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(29,137,228,${p.opacity * 0.55})`;
        ctx.fill();

        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3.5);
        g.addColorStop(0, `rgba(56,189,248,${p.opacity * 0.28})`);
        g.addColorStop(1, 'rgba(29,137,228,0)');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      }
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(rafRef.current); ro.disconnect(); io.disconnect(); };
  }, [count, reduced]);

  if (reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      role="presentation"
      className={`particle-canvas${className ? ` ${className}` : ''}`}
      style={style}
    />
  );
}

import React, { useEffect, useRef } from 'react';
import { CheckCircle } from 'lucide-react';

export interface PizzaSoldEvent {
  id: number;
  pizzaName: string;
  pizzaIcon: string;
  earnedPoints: number;
  playerName: string;
}

interface PizzaSoldCelebrationProps {
  event: PizzaSoldEvent | null;
  onComplete: () => void;
}

interface FireworkParticle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  shape: 'circle' | 'spark' | 'confetti';
  rotation: number;
  rotationSpeed: number;
}

const FIREWORK_COLORS = [
  '#FACC15', // Golden cheese
  '#F97316', // Oven orange
  '#EF4444', // Pepperoni red
  '#10B981', // Fresh basil
  '#F59E0B', // Amber crust
  '#FB7185', // Warm rose
  '#38BDF8', // Sky spark
  '#FEF08A', // Bright cream spark
];

export const PizzaSoldCelebration: React.FC<PizzaSoldCelebrationProps> = ({
  event,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Dismiss on Space / Enter / Escape
  useEffect(() => {
    if (!event) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCompleteRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [event?.id]);

  // Run one-shot fireworks burst animation when event appears
  useEffect(() => {
    if (!event) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resizeCanvas = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const particles: FireworkParticle[] = [];

    const spawnBurst = (cx: number, cy: number, count: number, powerScale = 1) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = (2.8 + Math.random() * 7.5) * powerScale;
        const shapeRand = Math.random();
        const shape: FireworkParticle['shape'] =
          shapeRand < 0.45 ? 'spark' : shapeRand < 0.78 ? 'confetti' : 'circle';

        particles.push({
          x: cx,
          y: cy,
          prevX: cx,
          prevY: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
          size: shape === 'confetti' ? 4 + Math.random() * 4 : 2.2 + Math.random() * 2.8,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          gravity: 0.14,
          drag: 0.965,
          shape,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.25,
        });
      }
    };

    const w = window.innerWidth;
    const h = window.innerHeight;
    const centerX = w * 0.5;
    const centerY = h * 0.48;

    // Initial large center firework burst
    spawnBurst(centerX, centerY, 72, 1.2);

    // Secondary staggered bursts around the center banner
    const burstTimers: number[] = [];
    burstTimers.push(
      window.setTimeout(() => {
        spawnBurst(centerX - Math.min(200, w * 0.18), centerY - Math.min(110, h * 0.14), 48, 0.95);
        spawnBurst(centerX + Math.min(200, w * 0.18), centerY - Math.min(90, h * 0.11), 48, 0.95);
      }, 220)
    );
    burstTimers.push(
      window.setTimeout(() => {
        spawnBurst(centerX - Math.min(130, w * 0.12), centerY + Math.min(90, h * 0.12), 40, 0.85);
        spawnBurst(centerX + Math.min(150, w * 0.14), centerY + Math.min(80, h * 0.1), 40, 0.85);
      }, 460)
    );

    let animFrameId = 0;
    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.prevX = p.x;
        p.prevY = p.y;

        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;

        if (p.shape === 'spark') {
          ctx.lineWidth = p.size * 0.85;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.prevX, p.prevY);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        } else if (p.shape === 'confetti') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      if (particles.length > 0) {
        animFrameId = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    animFrameId = window.requestAnimationFrame(render);

    return () => {
      burstTimers.forEach((t) => window.clearTimeout(t));
      window.cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [event?.id]);

  if (!event) return null;

  return (
    <div
      key={event.id}
      role="dialog"
      aria-modal="true"
      aria-label="피자 판매 완료 안내"
      onClick={() => onCompleteRef.current()}
      className="fixed inset-0 z-[60] bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden cursor-pointer"
    >
      {/* Fireworks Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />

      {/* Center Celebration Callout */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 animate-sold-banner flex flex-col items-center text-center px-8 py-6 rounded-3xl bg-gradient-to-b from-amber-50 via-white to-orange-50 border-4 border-amber-400 shadow-[0_20px_60px_-10px_rgba(245,158,11,0.6)] max-w-sm w-full cursor-default"
      >
        <div className="text-5xl sm:text-6xl mb-1 drop-shadow-sm" aria-hidden="true">
          {event.pizzaIcon}
        </div>
        <h2
          className="text-4xl sm:text-5xl font-black tracking-tight font-jua text-rose-600 drop-shadow-[0_2px_0_rgba(255,255,255,1)]"
          style={{ textWrap: 'balance' }}
        >
          판매 완료!
        </h2>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-sm sm:text-base font-bold text-slate-800">
          <span>{event.playerName}</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span>{event.pizzaName}</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span className="font-mono tabular-nums text-amber-700 font-extrabold">
            +{event.earnedPoints}점
          </span>
        </div>

        <button
          type="button"
          onClick={() => onCompleteRef.current()}
          className="mt-5 w-full py-3 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 active:scale-[0.98] text-white font-black text-sm shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <CheckCircle className="w-4 h-4" />
          <span>확인 (SPACE)</span>
        </button>
      </div>
    </div>
  );
};

import { useEffect, useRef, useState } from 'react';
import { ArogyaLogoMark } from '@/src/components/shared/ArogyaLogo';
import { PLATFORM_META } from '@/src/lib/data/platform';
import { cn } from '@/src/lib/utils/cn';

interface ArogyaIntroProps {
  onComplete: () => void;
}

const INTRO_DURATION_MS = 3800;
const FADE_DURATION_MS = 650;

interface HelixParticle {
  x: number;
  y: number;
  z: number;
  radius: number;
  speedY: number;
  alpha: number;
}

/**
 * Real-time perspective-projected 3D DNA double-helix canvas animation.
 * Instant mount, zero WebGL compile delay, crisp high-DPI clinical depth sorting.
 */
function DnaHelixCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const particles: HelixParticle[] = Array.from({ length: 42 }, (_, i) => ({
      x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
      y: ((Math.cos(i * 78.233) * 19531.123) % 1),
      z: (i / 42) * 2 - 1,
      radius: 0.9 + (i % 4) * 0.45,
      speedY: 0.00025 + (i % 5) * 0.00008,
      alpha: 0.14 + (i % 4) * 0.09,
    })).map((p) => ({
      ...p,
      x: Math.abs(p.x) * 2 - 1,
      y: Math.abs(p.y) * 2 - 1,
    }));

    const basePairs = 34;
    const tiltRad = 0.36; // elegant ~20.6 deg clinical diagonal tilt
    const cosT = Math.cos(tiltRad);
    const sinT = Math.sin(tiltRad);
    const fov = 720;

    const project = (lx: number, ly: number, lz: number) => {
      // Apply diagonal tilt around Z axis
      const rx = lx * cosT - ly * sinT;
      const ry = lx * sinT + ly * cosT;
      const rz = lz;
      const scale = fov / (fov + rz + 460);
      return {
        sx: width * 0.5 + rx * scale,
        sy: height * 0.5 + ry * scale,
        scale,
        z: rz,
      };
    };

    let t = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Ambient drifting diagnostic dust particles
      for (const p of particles) {
        if (!prefersReduced) {
          p.y -= p.speedY * 320;
          if (p.y < -1.1) p.y = 1.1;
        }
        const px = width * 0.5 + p.x * (width * 0.48);
        const py = height * 0.5 + p.y * (height * 0.48);
        const depthFade = 0.55 + 0.45 * Math.cos(p.z * 1.4 + t * 0.4);
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(94, 234, 212, ${p.alpha * depthFade * 0.65})`;
        ctx.fill();
      }

      const helixRadius = Math.min(width, height) * 0.145 + 32;
      const helixHeight = Math.min(height * 0.94, 760);

      type DrawCmd = { z: number; draw: () => void };
      const cmds: DrawCmd[] = [];

      const strandA: { sx: number; sy: number; scale: number; z: number }[] = [];
      const strandB: { sx: number; sy: number; scale: number; z: number }[] = [];

      for (let i = 0; i < basePairs; i++) {
        const u = i / (basePairs - 1);
        const ly = (u - 0.5) * helixHeight;
        const angle = u * Math.PI * 4.4 + t;

        const ax = Math.cos(angle) * helixRadius;
        const az = Math.sin(angle) * helixRadius;
        const bx = Math.cos(angle + Math.PI) * helixRadius;
        const bz = Math.sin(angle + Math.PI) * helixRadius;

        const pa = project(ax, ly, az);
        const pb = project(bx, ly, bz);
        strandA.push(pa);
        strandB.push(pb);

        // Base-pair rung connecting strand A and B with subtle mid hydrogen gap
        const midZ = (pa.z + pb.z) * 0.5;
        cmds.push({
          z: midZ,
          draw: () => {
            const depth = Math.max(0.14, Math.min(1, 0.62 - midZ / (helixRadius * 2.5)));
            const mx = (pa.sx + pb.sx) * 0.5;
            const my = (pa.sy + pb.sy) * 0.5;
            const gap = 0.06;
            const g1x = mx + (pa.sx - mx) * gap;
            const g1y = my + (pa.sy - my) * gap;
            const g2x = mx + (pb.sx - mx) * gap;
            const g2y = my + (pb.sy - my) * gap;

            ctx.lineWidth = Math.max(1, 2.2 * ((pa.scale + pb.scale) * 0.5));
            ctx.lineCap = 'round';

            // Left half: clinical teal
            ctx.beginPath();
            ctx.moveTo(pa.sx, pa.sy);
            ctx.lineTo(g1x, g1y);
            ctx.strokeStyle = `rgba(45, 212, 191, ${0.42 * depth})`;
            ctx.stroke();

            // Right half: diagnostic ice cyan
            ctx.beginPath();
            ctx.moveTo(g2x, g2y);
            ctx.lineTo(pb.sx, pb.sy);
            ctx.strokeStyle = `rgba(56, 189, 248, ${0.42 * depth})`;
            ctx.stroke();

            // Center base-pair glow node
            ctx.beginPath();
            ctx.arc(mx, my, 1.5 * ((pa.scale + pb.scale) * 0.5), 0, Math.PI * 2);
            ctx.fillStyle = `rgba(224, 242, 254, ${0.38 * depth})`;
            ctx.fill();
          },
        });

        // Strand A nucleotide sphere
        cmds.push({
          z: pa.z - 2,
          draw: () => {
            const depth = Math.max(0.18, Math.min(1, 0.68 - pa.z / (helixRadius * 2.2)));
            const r = Math.max(2.2, 6.2 * pa.scale * (0.72 + depth * 0.45));
            const grad = ctx.createRadialGradient(
              pa.sx - r * 0.3,
              pa.sy - r * 0.3,
              r * 0.1,
              pa.sx,
              pa.sy,
              r * 1.45,
            );
            grad.addColorStop(0, `rgba(204, 251, 241, ${0.95 * depth})`);
            grad.addColorStop(0.45, `rgba(20, 184, 166, ${0.85 * depth})`);
            grad.addColorStop(1, 'rgba(13, 148, 136, 0)');
            ctx.beginPath();
            ctx.arc(pa.sx, pa.sy, r * 1.45, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();
          },
        });

        // Strand B nucleotide sphere
        cmds.push({
          z: pb.z - 2,
          draw: () => {
            const depth = Math.max(0.18, Math.min(1, 0.68 - pb.z / (helixRadius * 2.2)));
            const r = Math.max(2.2, 6.2 * pb.scale * (0.72 + depth * 0.45));
            const grad = ctx.createRadialGradient(
              pb.sx - r * 0.3,
              pb.sy - r * 0.3,
              r * 0.1,
              pb.sx,
              pb.sy,
              r * 1.45,
            );
            grad.addColorStop(0, `rgba(224, 242, 254, ${0.95 * depth})`);
            grad.addColorStop(0.45, `rgba(14, 165, 233, ${0.85 * depth})`);
            grad.addColorStop(1, 'rgba(2, 132, 199, 0)');
            ctx.beginPath();
            ctx.arc(pb.sx, pb.sy, r * 1.45, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();
          },
        });
      }

      // Connect smooth sugar-phosphate backbone segments
      for (let i = 0; i < basePairs - 1; i++) {
        const a0 = strandA[i];
        const a1 = strandA[i + 1];
        const az = (a0.z + a1.z) * 0.5;
        cmds.push({
          z: az,
          draw: () => {
            const depth = Math.max(0.14, Math.min(1, 0.62 - az / (helixRadius * 2.5)));
            ctx.beginPath();
            ctx.moveTo(a0.sx, a0.sy);
            ctx.lineTo(a1.sx, a1.sy);
            ctx.strokeStyle = `rgba(45, 212, 191, ${0.58 * depth})`;
            ctx.lineWidth = Math.max(1.2, 2.8 * ((a0.scale + a1.scale) * 0.5));
            ctx.stroke();
          },
        });

        const b0 = strandB[i];
        const b1 = strandB[i + 1];
        const bz = (b0.z + b1.z) * 0.5;
        cmds.push({
          z: bz,
          draw: () => {
            const depth = Math.max(0.14, Math.min(1, 0.62 - bz / (helixRadius * 2.5)));
            ctx.beginPath();
            ctx.moveTo(b0.sx, b0.sy);
            ctx.lineTo(b1.sx, b1.sy);
            ctx.strokeStyle = `rgba(56, 189, 248, ${0.58 * depth})`;
            ctx.lineWidth = Math.max(1.2, 2.8 * ((b0.scale + b1.scale) * 0.5));
            ctx.stroke();
          },
        });
      }

      // Painter's algorithm: farthest depth drawn first
      cmds.sort((m, n) => n.z - m.z);
      for (const cmd of cmds) cmd.draw();

      if (!prefersReduced) {
        t += 0.017;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-85"
    />
  );
}

export function ArogyaIntro({ onComplete }: ArogyaIntroProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, INTRO_DURATION_MS);

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, INTRO_DURATION_MS + FADE_DURATION_MS);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setExiting(true);
        window.setTimeout(onComplete, 260);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setExiting(true);
    window.setTimeout(onComplete, 240);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AROGYA introduction"
      className={cn(
        'fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050A12] text-slate-100 transition-opacity duration-[650ms] ease-out overflow-hidden',
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100',
      )}
    >
      {/* Subtle clinical surgical vignette lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(13,148,136,0.16),rgba(2,132,199,0.06)_40%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 research-grid-bg opacity-30"
      />

      {/* Real-time 3D DNA Double-Helix Animation */}
      <DnaHelixCanvas />

      {/* Center soft dark scrim for razor-sharp typography over the rotating DNA */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(5,10,18,0.72),rgba(5,10,18,0.18)_46%,transparent_75%)]"
      />

      {/* Accessible Cylindrical Skip Intro button */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute right-5 top-5 sm:right-8 sm:top-7 z-20 rounded-full border border-slate-600/80 bg-[#0A1220]/80 backdrop-blur-sm px-4 py-1.5 text-xs font-medium text-slate-200 hover:border-teal-400 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
      >
        Skip Intro
      </button>

      {/* Center Brand Reveal */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 space-y-5">
        <div className="arogya-reveal-logo flex h-16 w-16 items-center justify-center rounded-full border border-teal-400/40 bg-[#050A12]/70 backdrop-blur-sm">
          <ArogyaLogoMark size={38} className="text-teal-300" />
        </div>

        <div className="space-y-2.5">
          <h1 className="arogya-reveal-title font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[0.28em] text-white pl-[0.28em]">
            AROGYA
          </h1>
          <p className="arogya-reveal-sub text-sm sm:text-base font-medium text-teal-300 tracking-wide">
            {PLATFORM_META.subtitle}
          </p>
          <p className="arogya-reveal-tag text-xs sm:text-sm text-slate-300/90 max-w-md mx-auto">
            {PLATFORM_META.tagline}
          </p>
        </div>
      </div>

      {/* Minimal bottom caption */}
      <p className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 font-mono-tabular text-[11px] text-slate-400 whitespace-nowrap">
        Research &amp; education platform · Not a diagnostic device
      </p>
    </div>
  );
}

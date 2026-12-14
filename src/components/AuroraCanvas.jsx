import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

/**
 * Calm architectural background.
 * Supports an optional `/videos/hero-bg.mp4` looping video with graceful fallback
 * to an understated topographic contour + warm ambient vignette canvas.
 */
export default function AuroraCanvas({ showVideo = true }) {
  const canvasRef = useRef(null);
  const { resolvedTheme } = useApp();
  const [videoAvailable, setVideoAvailable] = useState(false);

  useEffect(() => {
    if (!showVideo) return;
    let active = true;
    fetch('/videos/hero-bg.mp4', { method: 'HEAD' })
      .then((res) => {
        if (active && res.ok && res.headers.get('content-type')?.includes('video')) {
          setVideoAvailable(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [showVideo]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    let t = 0;
    let rafId = 0;

    const drawFrame = () => {
      t += 0.003;
      ctx.clearRect(0, 0, width, height);

      const isDark = resolvedTheme === 'dark';

      // Subtle warm atmospheric wash (top-right terracotta tint, bottom-left slate tint)
      const g1 = ctx.createRadialGradient(
        width * 0.84,
        height * 0.14,
        0,
        width * 0.84,
        height * 0.14,
        Math.max(width, height) * 0.45
      );
      g1.addColorStop(0, isDark ? 'rgba(235, 107, 64, 0.07)' : 'rgba(200, 75, 36, 0.055)');
      g1.addColorStop(1, 'transparent');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const g2 = ctx.createRadialGradient(
        width * 0.12,
        height * 0.85,
        0,
        width * 0.12,
        height * 0.85,
        Math.max(width, height) * 0.42
      );
      g2.addColorStop(0, isDark ? 'rgba(108, 155, 242, 0.06)' : 'rgba(36, 84, 166, 0.045)');
      g2.addColorStop(1, 'transparent');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Architectural subtle arc contours
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.032)' : 'rgba(22, 22, 20, 0.04)';
      ctx.lineWidth = 1;
      const cx = width * 0.78;
      const cy = height * 0.34;
      for (let i = 1; i <= 4; i++) {
        const radius = 160 * i + Math.sin(t + i) * 6;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [resolvedTheme]);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {showVideo && videoAvailable && (
        <video
          className="h-full w-full object-cover opacity-15"
          autoPlay
          muted
          loop
          playsInline
          preload="none"
        >
          <source src="/videos/hero-bg.mp4" type="video/mp4" />
        </video>
      )}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="paper-grid-bg absolute inset-0 opacity-60" />
    </div>
  );
}

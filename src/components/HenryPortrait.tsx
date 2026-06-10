import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import henryPhoto from "@/assets/henry-portrait.jpg";
import { BraceMark as Brace } from "@/components/BraceMark";

/**
 * Henry portrait with a halftone-style dot grid that lights up purple
 * around the cursor, plus a marker-colored beam sweeping the frame border.
 */
export function HenryPortrait() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const SPACING = 12;
    const BASE_R = 1.1;
    const HOT_R = 2.6;
    const RADIUS = 90;

    const mouse = { x: -9999, y: -9999, active: false };
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const cols = Math.ceil(w / SPACING);
      const rows = Math.ceil(h / SPACING);
      for (let i = 0; i <= cols; i++) {
        for (let j = 0; j <= rows; j++) {
          const x = i * SPACING;
          const y = j * SPACING;
          let r = BASE_R;
          let color = "rgba(245, 240, 230, 0.18)";
          if (mouse.active) {
            const dx = x - mouse.x;
            const dy = y - mouse.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < RADIUS) {
              const t = 1 - d / RADIUS;
              r = BASE_R + (HOT_R - BASE_R) * t;
              const alpha = 0.25 + 0.75 * t;
              color = `oklch(0.68 0.22 305 / ${alpha.toFixed(3)})`;
            }
          }
          ctx.beginPath();
          ctx.fillStyle = color;
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      draw();
    };

    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };

    resize();
    draw();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    if (!reduceMotion) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="lg:col-span-5 relative">
      <div
        ref={wrapRef}
        className="relative aspect-square overflow-hidden border border-background/20"
      >
        <img
          src={henryPhoto}
          alt="Henry — Fundador de Gutnber"
          width={800}
          height={800}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover grayscale contrast-125 mix-blend-screen opacity-90"
        />
        <div className="absolute inset-0 halftone opacity-15 mix-blend-difference" />
        <canvas
          ref={canvasRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 mix-blend-screen"
        />

        {/* Scanning beam: left→right sweep across the frame */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.span
            aria-hidden
            initial={{ x: "-30%" }}
            animate={{ x: "130%" }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
            className="absolute top-0 bottom-0 w-[2px]"
            style={{
              background: "var(--marker)",
              boxShadow: "0 0 14px 2px var(--marker), 0 0 28px 4px var(--marker)",
              opacity: 0.85,
            }}
          />
        </div>

        <div className="absolute bottom-3 left-3 text-[10px] uppercase tracking-[0.3em] text-background/80">
          <Brace>SUBJECT · HENRY · FUNDADOR</Brace>
        </div>
      </div>
    </div>
  );
}

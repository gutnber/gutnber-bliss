import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import henryPhoto from "@/assets/henry.png";

/**
 * Henry portrait — hairline gray frame with a soft highlight that
 * traces its perimeter, a whisper-thin dot grid, and a purple halo
 * ring that glides under the cursor.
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
    const BASE_R = 0.55;
    const HOT_R = 1.4;
    const RADIUS = 70;

    const target = { x: -9999, y: -9999 };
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

      // ease cursor toward target
      if (mouse.active) {
        mouse.x += (target.x - mouse.x) * 0.18;
        mouse.y += (target.y - mouse.y) * 0.18;
      }

      const cols = Math.ceil(w / SPACING);
      const rows = Math.ceil(h / SPACING);
      for (let i = 0; i <= cols; i++) {
        for (let j = 0; j <= rows; j++) {
          const x = i * SPACING;
          const y = j * SPACING;
          let r = BASE_R;
          let color = "rgba(245, 240, 230, 0.12)";
          if (mouse.active) {
            const dx = x - mouse.x;
            const dy = y - mouse.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < RADIUS) {
              const t = 1 - d / RADIUS;
              r = BASE_R + (HOT_R - BASE_R) * t;
              const alpha = 0.2 + 0.75 * t;
              color = `oklch(0.68 0.22 305 / ${alpha.toFixed(3)})`;
            }
          }
          ctx.beginPath();
          ctx.fillStyle = color;
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // halo rings around the cursor
      if (mouse.active) {
        ctx.save();
        ctx.shadowColor = "oklch(0.68 0.22 305)";
        ctx.shadowBlur = 18;
        ctx.strokeStyle = "oklch(0.68 0.22 305 / 0.55)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 38, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = "oklch(0.68 0.22 305 / 0.25)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 56, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      draw();
    };

    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      target.x = e.clientX - rect.left;
      target.y = e.clientY - rect.top;
      if (!mouse.active) {
        mouse.x = target.x;
        mouse.y = target.y;
      }
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
      target.x = -9999;
      target.y = -9999;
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

  // Perimeter trace: highlight gradient travels around the existing gray frame.
  // Total cycle is split into four equal legs so the highlight visibly hands off
  // from edge to edge.
  const cycle = 3.6;
  const leg = cycle / 4;
  const traceH = "linear-gradient(90deg, transparent 0%, rgba(245,240,230,0.85) 50%, transparent 100%)";
  const traceV = "linear-gradient(180deg, transparent 0%, rgba(245,240,230,0.85) 50%, transparent 100%)";

  return (
    <div className="lg:col-span-5 relative">
      <div
        ref={wrapRef}
        className="relative aspect-square overflow-hidden"
      >
        <img
          src={henryPhoto}
          alt="Henry — Fundador de Gutnber"
          width={800}
          height={800}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover grayscale contrast-125 mix-blend-screen opacity-90"
        />
        <div className="absolute inset-0 halftone opacity-15 mix-blend-difference" />
        <canvas
          ref={canvasRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 mix-blend-screen"
        />

        {/* Resting hairline frame */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 border border-background/20"
        />

        {/* Perimeter trace — light travels along the frame */}
        <span aria-hidden className="pointer-events-none absolute inset-0">
          {/* top */}
          <motion.span
            className="absolute left-0 top-0 h-px w-full"
            style={{ backgroundImage: traceH, backgroundSize: "30% 100%", backgroundRepeat: "no-repeat" }}
            initial={{ backgroundPositionX: "-30%" }}
            animate={{ backgroundPositionX: ["-30%", "130%"] }}
            transition={{ duration: leg, repeat: Infinity, repeatDelay: cycle - leg, ease: "linear", delay: 0 }}
          />
          {/* right */}
          <motion.span
            className="absolute right-0 top-0 h-full w-px"
            style={{ backgroundImage: traceV, backgroundSize: "100% 30%", backgroundRepeat: "no-repeat" }}
            initial={{ backgroundPositionY: "-30%" }}
            animate={{ backgroundPositionY: ["-30%", "130%"] }}
            transition={{ duration: leg, repeat: Infinity, repeatDelay: cycle - leg, ease: "linear", delay: leg }}
          />
          {/* bottom (right→left feel: same gradient, reversed timing) */}
          <motion.span
            className="absolute left-0 bottom-0 h-px w-full"
            style={{ backgroundImage: traceH, backgroundSize: "30% 100%", backgroundRepeat: "no-repeat" }}
            initial={{ backgroundPositionX: "130%" }}
            animate={{ backgroundPositionX: ["130%", "-30%"] }}
            transition={{ duration: leg, repeat: Infinity, repeatDelay: cycle - leg, ease: "linear", delay: leg * 2 }}
          />
          {/* left (bottom→top) */}
          <motion.span
            className="absolute left-0 top-0 h-full w-px"
            style={{ backgroundImage: traceV, backgroundSize: "100% 30%", backgroundRepeat: "no-repeat" }}
            initial={{ backgroundPositionY: "130%" }}
            animate={{ backgroundPositionY: ["130%", "-30%"] }}
            transition={{ duration: leg, repeat: Infinity, repeatDelay: cycle - leg, ease: "linear", delay: leg * 3 }}
          />
        </span>

        <div className="absolute bottom-3 left-3 text-[10px] uppercase tracking-[0.3em] text-background/80">
          <span className="brace">SUBJECT · HENRY · FUNDADOR</span>
        </div>
      </div>
    </div>
  );
}

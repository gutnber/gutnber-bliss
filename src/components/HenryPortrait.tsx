import { motion } from "framer-motion";
import henryPhoto from "@/assets/henry.png";

/**
 * Henry portrait — hairline gray frame with a soft highlight that
 * traces its perimeter.
 */
export function HenryPortrait() {


  // Perimeter trace: highlight gradient travels around the existing gray frame.
  // Total cycle is split into four equal legs so the highlight visibly hands off
  // from edge to edge.
  const cycle = 3.6;
  const leg = cycle / 4;
  const traceH = "linear-gradient(90deg, transparent 0%, rgba(245,240,230,0.85) 50%, transparent 100%)";
  const traceV = "linear-gradient(180deg, transparent 0%, rgba(245,240,230,0.85) 50%, transparent 100%)";

  return (
    <div className="lg:col-span-5 relative">
      <div className="relative aspect-square overflow-hidden">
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

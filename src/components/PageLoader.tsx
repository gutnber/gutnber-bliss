import { useEffect, useState } from "react";
import { BraceMark } from "@/components/BraceMark";

/**
 * Full-screen intro loader using the Gutnber mark.
 * Auto-hides after `duration` ms; locks scroll while visible.
 */
export function PageLoader({ duration = 900 }: { duration?: number }) {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const leaveAt = setTimeout(() => setLeaving(true), duration - 250);
    const gone = setTimeout(() => {
      setVisible(false);
      document.body.style.overflow = prev;
    }, duration);
    return () => {
      clearTimeout(leaveAt);
      clearTimeout(gone);
      document.body.style.overflow = prev;
    };
  }, [duration]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-background transition-opacity duration-300 ${
        leaving ? "opacity-0" : "opacity-100"
      }`}
      aria-hidden="true"
    >
      {/* halftone grain wash */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(color-mix(in oklab, var(--ink) 10%, transparent) 1px, transparent 1.4px)",
          backgroundSize: "6px 6px",
        }}
      />

      <div className="relative flex flex-col items-center gap-6">
        {/* rotating ring */}
        <div className="relative flex h-32 w-32 items-center justify-center">
          <span className="absolute inset-0 rounded-full border border-foreground/15" />
          <span
            className="absolute inset-0 rounded-full border-2 border-transparent border-t-foreground"
            style={{ animation: "loader-spin 1.1s linear infinite" }}
          />
          <BraceMark
            title=""
            className="relative inline-flex h-20 w-20 items-center justify-center text-foreground"
          />

        </div>

        <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.4em] text-foreground/60">
          <span className="brace">CARGANDO</span>
          <span className="flex gap-1">
            <span className="inline-block h-1 w-1 rounded-full bg-foreground/70" style={{ animation: "loader-dot 1s ease-in-out infinite", animationDelay: "0s" }} />
            <span className="inline-block h-1 w-1 rounded-full bg-foreground/70" style={{ animation: "loader-dot 1s ease-in-out infinite", animationDelay: "0.15s" }} />
            <span className="inline-block h-1 w-1 rounded-full bg-foreground/70" style={{ animation: "loader-dot 1s ease-in-out infinite", animationDelay: "0.3s" }} />
          </span>
        </div>
      </div>
    </div>
  );
}

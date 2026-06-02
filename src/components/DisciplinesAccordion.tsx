import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Item = { id: string; title?: string | null; value?: string | null };

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function DisciplinesAccordion({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const isTouch =
    typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;

  return (
    <ol className="divide-y divide-foreground/15 border-y border-foreground/20">
      {items.map((s, i) => {
        const idx = i + 1;
        const videoSrc = idx <= 7 ? `/discipline-videos/${pad(idx)}.mp4` : null;
        const isOpen = open === s.id;

        const handleEnter = () => {
          if (!isTouch && videoSrc) setOpen(s.id);
        };
        const handleLeave = () => {
          if (!isTouch) setOpen((cur) => (cur === s.id ? null : cur));
        };
        const handleClick = () => {
          if (isTouch && videoSrc) setOpen((cur) => (cur === s.id ? null : s.id));
        };

        return (
          <li
            key={s.id}
            className="group"
            onMouseEnter={handleEnter}
            onMouseLeave={handleLeave}
          >
            <button
              type="button"
              onClick={handleClick}
              className="grid w-full grid-cols-12 gap-4 py-5 text-left transition-colors hover:bg-foreground/[0.03]"
            >
              <span className="col-span-2 text-xs tracking-[0.2em] text-foreground/60 sm:col-span-1">
                {pad(idx)}
              </span>
              <span className="col-span-10 text-base font-semibold uppercase tracking-wider sm:col-span-4">
                <span className="brace">{s.title ?? ""}</span>
              </span>
              <span className="col-span-12 text-sm text-foreground/70 sm:col-span-6">
                {s.value ?? ""}
              </span>
              <ArrowUpRight
                className={`hidden h-4 w-4 self-center text-foreground/40 transition sm:col-span-1 sm:block ${
                  isOpen ? "translate-x-1 text-accent" : ""
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {isOpen && videoSrc && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="pb-5 pt-1">
                    <VideoPanel src={videoSrc} playing={isOpen} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ol>
  );
}

function VideoPanel({ src, playing }: { src: string; playing: boolean }) {
  const ref = useRef<HTMLVideoElement | null>(null);

  // Toggle play/pause when `playing` changes.
  if (typeof window !== "undefined") {
    queueMicrotask(() => {
      const v = ref.current;
      if (!v) return;
      if (playing) {
        v.currentTime = 0;
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden border border-foreground/20 bg-paper">
      <video
        ref={ref}
        src={src}
        muted
        playsInline
        loop
        preload="metadata"
        className="h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute bottom-2 right-2 text-[10px] uppercase tracking-[0.3em] text-foreground/60">
        gutnber · loop
      </div>
    </div>
  );
}

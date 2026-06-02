import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Sequence } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { PAPER, INK, MARKER, INK_SOFT, INK_LINE, mono, serif } from "./theme";

export const DISCIPLINES = [
  { id: "01-identidad", num: "001", title: "Identidad Corporativa", kicker: "Sistema de marca" },
  { id: "02-redes", num: "002", title: "Redes Sociales", kicker: "Contenido + comunidad" },
  { id: "03-crm", num: "003", title: "CRM & Automatización", kicker: "Pipeline + flujo" },
  { id: "04-ai-voice", num: "004", title: "AI Voice & Agents", kicker: "Voz que responde" },
  { id: "05-webmaster", num: "005", title: "Webmaster", kicker: "Wireframe a producción" },
  { id: "06-video", num: "006", title: "Video + IA", kicker: "Frames generativos" },
  { id: "07-estrategia", num: "007", title: "Estrategia", kicker: "Diagrama de decisión" },
] as const;

// ---------- Shared chrome ----------
function Grain() {
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: 0.35,
        mixBlendMode: "multiply",
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.92' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
      }}
    />
  );
}

function Chrome({ num, title, kicker }: { num: string; title: string; kicker: string }) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const inAnim = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const lineW = interpolate(inAnim, [0, 1], [0, 220]);
  const outFade = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 1], { extrapolateRight: "clamp" });
  return (
    <>
      {/* top bar */}
      <div
        style={{
          position: "absolute",
          top: 36,
          left: 48,
          right: 48,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: mono,
          fontSize: 14,
          letterSpacing: "0.3em",
          textTransform: "uppercase",
          color: INK_SOFT,
          opacity: outFade,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ color: INK, fontWeight: 700 }}>{num}</span>
          <span style={{ width: lineW, height: 1, background: INK_SOFT, transition: "none" }} />
          <span>{kicker}</span>
        </div>
        <span>GUTNBER / ENSENADA</span>
      </div>
      {/* corner marks */}
      <CornerMark x={36} y={36} />
      <CornerMark x={36} y={36} flipY />
      <CornerMark x={36} y={36} flipX />
      <CornerMark x={36} y={36} flipX flipY />
      {/* title bottom */}
      <div
        style={{
          position: "absolute",
          left: 48,
          bottom: 56,
          right: 48,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        <h1
          style={{
            fontFamily: serif,
            fontSize: 84,
            lineHeight: 0.95,
            margin: 0,
            color: INK,
            letterSpacing: "-0.02em",
            maxWidth: 760,
            transform: `translateY(${interpolate(inAnim, [0, 1], [24, 0])}px)`,
            opacity: inAnim,
          }}
        >
          <span style={{ color: INK }}>{"{ "}</span>
          {title}
          <span style={{ color: "#3a3a3a" }}>{" }"}</span>
        </h1>
      </div>
    </>
  );
}

function CornerMark({ x, y, flipX, flipY }: { x: number; y: number; flipX?: boolean; flipY?: boolean }) {
  const pos: React.CSSProperties = {
    position: "absolute",
    width: 18,
    height: 18,
    borderTop: `2px solid ${INK}`,
    borderLeft: `2px solid ${INK}`,
  };
  if (flipY) {
    pos.bottom = y;
    pos.borderTop = "none";
    pos.borderBottom = `2px solid ${INK}`;
  } else pos.top = y;
  if (flipX) {
    pos.right = x;
    pos.borderLeft = "none";
    pos.borderRight = `2px solid ${INK}`;
  } else pos.left = x;
  return <div style={pos} />;
}

// ---------- Scene 1: Identidad — brackets drawing ----------
function SceneIdentidad() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = interpolate(frame, [10, 80], [0, 1], { extrapolateRight: "clamp" });
  const swatch = spring({ frame: frame - 70, fps, config: { damping: 14 } });
  const rotate = interpolate(frame, [0, 180], [-3, 3]);
  const pathLen = 600;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: 520, height: 320, transform: `rotate(${rotate}deg)` }}>
        <svg width="520" height="320" viewBox="0 0 520 320" style={{ overflow: "visible" }}>
          {/* Left brace */}
          <path
            d="M 180 40 Q 120 40 120 110 Q 120 160 80 160 Q 120 160 120 210 Q 120 280 180 280"
            fill="none"
            stroke={INK}
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={pathLen}
            strokeDashoffset={interpolate(draw, [0, 1], [pathLen, 0])}
          />
          {/* Right brace */}
          <path
            d="M 340 40 Q 400 40 400 110 Q 400 160 440 160 Q 400 160 400 210 Q 400 280 340 280"
            fill="none"
            stroke="#3a3a3a"
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={pathLen}
            strokeDashoffset={interpolate(draw, [0, 1], [pathLen, 0])}
          />
        </svg>
        {/* color swatches */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: `translate(-50%,-50%) scale(${swatch})`,
            display: "flex",
            gap: 8,
          }}
        >
          {[INK, MARKER, PAPER].map((c, i) => (
            <div
              key={i}
              style={{
                width: 48,
                height: 64,
                background: c,
                border: `1.5px solid ${INK}`,
              }}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ---------- Scene 2: Redes Sociales — card grid stagger ----------
function SceneRedes() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cols = 4;
  const rows = 3;
  const cards = Array.from({ length: cols * rows });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 110px)`,
          gridAutoRows: "110px",
          gap: 14,
          transform: "rotate(-2deg)",
        }}
      >
        {cards.map((_, i) => {
          const delay = 10 + i * 3;
          const s = spring({ frame: frame - delay, fps, config: { damping: 14 } });
          const accent = i === 5 || i === 9;
          return (
            <div
              key={i}
              style={{
                width: 110,
                height: 110,
                background: accent ? MARKER : PAPER,
                border: `1.5px solid ${INK}`,
                transform: `scale(${s}) translateY(${interpolate(s, [0, 1], [30, 0])}px)`,
                opacity: s,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: 8,
                fontFamily: mono,
                fontSize: 10,
                color: INK,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>0{(i % 9) + 1}</span>
                <span style={{ width: 8, height: 8, borderRadius: 4, background: INK }} />
              </div>
              <div style={{ height: 24, background: accent ? INK : INK_LINE }} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

// ---------- Scene 3: CRM Kanban ----------
function SceneCRM() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cols = ["NEW", "CONTACT", "PROPOSAL", "WON"];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 18 }}>
        {cols.map((c, ci) => {
          const colIn = spring({ frame: frame - ci * 6, fps, config: { damping: 200 } });
          return (
            <div
              key={c}
              style={{
                width: 160,
                height: 280,
                border: `1.5px solid ${INK}`,
                background: PAPER,
                padding: 10,
                opacity: colIn,
                transform: `translateY(${interpolate(colIn, [0, 1], [20, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: mono,
                  fontSize: 11,
                  letterSpacing: "0.2em",
                  color: INK,
                  borderBottom: `1px solid ${INK}`,
                  paddingBottom: 6,
                  marginBottom: 10,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>{c}</span>
                <span style={{ color: INK_SOFT }}>0{ci + 2}</span>
              </div>
              {[0, 1, 2].map((ri) => {
                const cardDelay = 30 + ci * 6 + ri * 8;
                const cs = spring({ frame: frame - cardDelay, fps, config: { damping: 14 } });
                const moving = ci === 1 && ri === 0;
                const dx = moving ? interpolate(frame, [90, 130], [0, 178], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
                return (
                  <div
                    key={ri}
                    style={{
                      height: 48,
                      background: ci === 3 && ri === 0 ? MARKER : PAPER,
                      border: `1.2px solid ${INK}`,
                      marginBottom: 8,
                      padding: 6,
                      fontFamily: mono,
                      fontSize: 10,
                      color: INK,
                      opacity: cs,
                      transform: `translateX(${dx}px) scale(${cs})`,
                    }}
                  >
                    <div>LEAD #{ci * 3 + ri + 12}</div>
                    <div style={{ marginTop: 6, height: 4, width: "70%", background: INK_LINE }} />
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

// ---------- Scene 4: AI Voice — waveform + nodes ----------
function SceneVoice() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inAnim = spring({ frame: frame - 8, fps, config: { damping: 200 } });
  const bars = 48;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 720, display: "flex", alignItems: "center", gap: 4, justifyContent: "center", opacity: inAnim }}>
        {Array.from({ length: bars }).map((_, i) => {
          const phase = (frame + i * 4) * 0.18;
          const env = Math.exp(-Math.pow((i - bars / 2) / 14, 2));
          const h = (8 + (Math.sin(phase) * 0.5 + 0.5) * 110) * env + 4;
          const isAccent = i % 7 === 0;
          return (
            <div
              key={i}
              style={{
                width: 6,
                height: h,
                background: isAccent ? MARKER : INK,
              }}
            />
          );
        })}
      </div>
      {/* nodes */}
      <svg width="800" height="200" viewBox="0 0 800 200" style={{ position: "absolute", top: 380 }}>
        {[120, 260, 400, 540, 680].map((x, i) => {
          const d = spring({ frame: frame - 30 - i * 6, fps, config: { damping: 14 } });
          return (
            <g key={i} opacity={d}>
              {i > 0 && (
                <line
                  x1={[120, 260, 400, 540, 680][i - 1]}
                  y1={100}
                  x2={x}
                  y2={100}
                  stroke={INK}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
              )}
              <circle cx={x} cy={100} r={14} fill={i === 2 ? MARKER : PAPER} stroke={INK} strokeWidth={1.5} />
              <text x={x} y={140} fontFamily={mono as string} fontSize={11} fill={INK} textAnchor="middle">
                {["IN", "ASR", "LLM", "TTS", "OUT"][i]}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
}

// ---------- Scene 5: Webmaster — wireframe → render ----------
function SceneWeb() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const morph = interpolate(frame, [60, 110], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const In = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          width: 620,
          height: 360,
          border: `1.5px solid ${INK}`,
          background: PAPER,
          padding: 18,
          transform: `scale(${In}) rotate(${interpolate(In, [0, 1], [-2, 0])}deg)`,
          opacity: In,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {/* topbar */}
        <div style={{ display: "flex", gap: 6 }}>
          <div style={{ width: 10, height: 10, borderRadius: 5, background: INK }} />
          <div style={{ width: 10, height: 10, borderRadius: 5, background: INK_LINE }} />
          <div style={{ width: 10, height: 10, borderRadius: 5, background: INK_LINE }} />
        </div>
        {/* hero */}
        <div
          style={{
            height: 130,
            background: interpolate(morph, [0, 1], [0, 1]) > 0.5 ? MARKER : "transparent",
            border: `1.5px ${morph > 0.5 ? "solid" : "dashed"} ${INK}`,
            display: "flex",
            alignItems: "center",
            paddingLeft: 16,
            fontFamily: serif,
            fontSize: 28,
            color: INK,
          }}
        >
          {morph > 0.5 ? "{ Hola, mundo }" : "HERO"}
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 90,
                border: `1.5px ${morph > 0.5 ? "solid" : "dashed"} ${INK}`,
                background: morph > 0.5 ? PAPER : "transparent",
                padding: 8,
                fontFamily: mono,
                fontSize: 10,
                color: INK,
              }}
            >
              {morph > 0.5 ? `Servicio 0${i + 1}` : `BOX ${i + 1}`}
              {morph > 0.5 && <div style={{ marginTop: 8, height: 4, width: "60%", background: INK_LINE }} />}
            </div>
          ))}
        </div>
      </div>
      {/* progress label */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          right: 80,
          fontFamily: mono,
          fontSize: 12,
          color: INK,
          letterSpacing: "0.2em",
        }}
      >
        {morph < 0.5 ? "WIREFRAME" : "BUILD"}
      </div>
    </AbsoluteFill>
  );
}

// ---------- Scene 6: Video + IA — frames + scrubber ----------
function SceneVideo() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frames = 6;
  const scrub = interpolate(frame, [40, 160], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: 700, height: 280 }}>
        {Array.from({ length: frames }).map((_, i) => {
          const s = spring({ frame: frame - 10 - i * 5, fps, config: { damping: 200 } });
          const tint = i / (frames - 1);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: i * 90,
                top: i * 8,
                width: 220,
                height: 130,
                background: `oklch(${0.95 - tint * 0.5} 0.05 ${30 + tint * 30})`,
                border: `1.5px solid ${INK}`,
                opacity: s,
                transform: `scale(${s})`,
                overflow: "hidden",
              }}
            >
              <div style={{ position: "absolute", bottom: 6, left: 8, fontFamily: mono, fontSize: 10, color: INK }}>
                FRAME {String(i + 1).padStart(2, "0")}
              </div>
              <div
                style={{
                  position: "absolute",
                  top: 6,
                  right: 8,
                  width: 8,
                  height: 8,
                  background: i === Math.floor(scrub * (frames - 1)) ? MARKER : INK_LINE,
                }}
              />
            </div>
          );
        })}
      </div>
      {/* scrubber */}
      <div style={{ marginTop: 40, width: 600, position: "relative" }}>
        <div style={{ height: 2, background: INK_LINE }} />
        <div style={{ position: "absolute", top: 0, left: 0, height: 2, width: `${scrub * 100}%`, background: INK }} />
        <div
          style={{
            position: "absolute",
            top: -8,
            left: `calc(${scrub * 100}% - 9px)`,
            width: 18,
            height: 18,
            background: MARKER,
            border: `1.5px solid ${INK}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
}

// ---------- Scene 7: Estrategia — isometric diagram ----------
function SceneEstrategia() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const In = spring({ frame: frame - 8, fps, config: { damping: 200 } });
  const nodes = [
    { x: 200, y: 280, label: "INSIGHT" },
    { x: 420, y: 180, label: "MARCA" },
    { x: 640, y: 260, label: "CANAL" },
    { x: 860, y: 200, label: "META" },
  ];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <svg width="1100" height="500" viewBox="0 0 1100 500" style={{ overflow: "visible" }}>
        {/* grid */}
        <g opacity={0.5 * In}>
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={`v${i}`} x1={100 + i * 100} y1={80} x2={100 + i * 100} y2={420} stroke={INK_LINE} strokeWidth={1} />
          ))}
          {Array.from({ length: 5 }).map((_, i) => (
            <line key={`h${i}`} x1={100} y1={80 + i * 85} x2={900} y2={80 + i * 85} stroke={INK_LINE} strokeWidth={1} />
          ))}
        </g>
        {/* arrows */}
        {nodes.slice(0, -1).map((n, i) => {
          const next = nodes[i + 1];
          const t = spring({ frame: frame - 40 - i * 12, fps, config: { damping: 200 } });
          const x2 = n.x + (next.x - n.x) * t;
          const y2 = n.y + (next.y - n.y) * t;
          return (
            <line key={i} x1={n.x} y1={n.y} x2={x2} y2={y2} stroke={INK} strokeWidth={2} markerEnd={t > 0.9 ? "url(#arr)" : undefined} />
          );
        })}
        <defs>
          <marker id="arr" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 Z" fill={INK} />
          </marker>
        </defs>
        {nodes.map((n, i) => {
          const s = spring({ frame: frame - 20 - i * 10, fps, config: { damping: 14 } });
          const isHero = i === 1;
          return (
            <g key={n.label} transform={`translate(${n.x}, ${n.y}) scale(${s})`}>
              <rect
                x={-50}
                y={-30}
                width={100}
                height={60}
                fill={isHero ? MARKER : PAPER}
                stroke={INK}
                strokeWidth={2}
                transform="skewX(-12)"
              />
              <text
                x={0}
                y={6}
                textAnchor="middle"
                fontFamily={mono as string}
                fontSize={13}
                fill={INK}
                fontWeight={700}
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
}

// ---------- Dispatcher ----------
const SCENES = [SceneIdentidad, SceneRedes, SceneCRM, SceneVoice, SceneWeb, SceneVideo, SceneEstrategia];

export function DisciplineVideo({ index }: { index: number }) {
  const Scene = SCENES[index] ?? SceneIdentidad;
  const d = DISCIPLINES[index];
  return (
    <AbsoluteFill style={{ background: PAPER, fontFamily: mono }}>
      <Sequence from={0}>
        <Scene />
      </Sequence>
      <Chrome num={d.num} title={d.title} kicker={d.kicker} />
      <Grain />
    </AbsoluteFill>
  );
}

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

// =====================================================
// ============== ACT B — SECOND SCENES ================
// =====================================================

// 01B — Identidad: stationery applications
function SceneIdentidadB() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame: frame - 6, fps, config: { damping: 18 } });
  const sealIn = spring({ frame: frame - 28, fps, config: { damping: 10 } });
  const paperIn = spring({ frame: frame - 18, fps, config: { damping: 18 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      {/* business card */}
      <div
        style={{
          position: "absolute",
          left: "22%",
          top: "38%",
          width: 280,
          height: 170,
          background: PAPER,
          border: `1.5px solid ${INK}`,
          padding: 20,
          transform: `translateY(${interpolate(cardIn, [0, 1], [40, 0])}px) rotate(-4deg) scale(${cardIn})`,
          opacity: cardIn,
          boxShadow: "8px 10px 0 rgba(37,34,32,0.18)",
          fontFamily: serif,
        }}
      >
        <div style={{ fontSize: 28, color: INK, letterSpacing: "-0.02em" }}>{"{ gutnber }"}</div>
        <div style={{ fontFamily: mono, fontSize: 10, color: INK_SOFT, marginTop: 18, letterSpacing: "0.2em" }}>
          ENSENADA · BC
        </div>
        <div style={{ position: "absolute", bottom: 16, left: 20, fontFamily: mono, fontSize: 10, color: INK }}>
          hola@gutnber.com
        </div>
        <div style={{ position: "absolute", bottom: 16, right: 20, width: 24, height: 24, background: MARKER }} />
      </div>
      {/* letterhead */}
      <div
        style={{
          position: "absolute",
          right: "18%",
          top: "22%",
          width: 220,
          height: 300,
          background: PAPER,
          border: `1.5px solid ${INK}`,
          padding: 16,
          transform: `translateY(${interpolate(paperIn, [0, 1], [50, 0])}px) rotate(3deg) scale(${paperIn})`,
          opacity: paperIn,
          boxShadow: "6px 8px 0 rgba(37,34,32,0.18)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: mono, fontSize: 9, color: INK_SOFT, letterSpacing: "0.2em" }}>
          <span>001</span><span>MEMO</span>
        </div>
        <div style={{ marginTop: 16, fontFamily: serif, fontSize: 18, color: INK }}>{"{ Marca }"}</div>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ height: 4, background: INK_LINE, marginTop: 10, width: `${80 - i * 8}%` }} />
        ))}
      </div>
      {/* seal */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "62%",
          width: 110,
          height: 110,
          borderRadius: 55,
          border: `2px solid ${INK}`,
          background: MARKER,
          transform: `translate(-50%,-50%) scale(${sealIn}) rotate(${interpolate(sealIn, [0, 1], [-30, -8])}deg)`,
          opacity: sealIn,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: mono,
          fontSize: 11,
          letterSpacing: "0.25em",
          color: INK,
          fontWeight: 700,
        }}
      >
        EST · 2019
      </div>
    </AbsoluteFill>
  );
}

// 02B — Redes: weekly editorial calendar
function SceneRedesB() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const days = ["L", "M", "M", "J", "V", "S", "D"];
  const posts = [1, 0, 2, 1, 0, 3, 1];
  const barIn = interpolate(frame, [60, 150], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 10 }}>
        {days.map((d, i) => {
          const colIn = spring({ frame: frame - i * 5, fps, config: { damping: 18 } });
          return (
            <div
              key={i}
              style={{
                width: 110,
                height: 280,
                border: `1.5px solid ${INK}`,
                background: PAPER,
                padding: 10,
                opacity: colIn,
                transform: `translateY(${interpolate(colIn, [0, 1], [30, 0])}px)`,
              }}
            >
              <div style={{ fontFamily: mono, fontSize: 11, letterSpacing: "0.2em", color: INK, borderBottom: `1px solid ${INK}`, paddingBottom: 4, display: "flex", justifyContent: "space-between" }}>
                <span>{d}</span><span style={{ color: INK_SOFT }}>0{i + 1}</span>
              </div>
              {Array.from({ length: posts[i] }).map((_, p) => {
                const pi = spring({ frame: frame - 35 - i * 5 - p * 6, fps, config: { damping: 14 } });
                const accent = (i + p) % 4 === 0;
                return (
                  <div
                    key={p}
                    style={{
                      marginTop: 8,
                      height: 36,
                      background: accent ? MARKER : PAPER,
                      border: `1.2px solid ${INK}`,
                      padding: 4,
                      opacity: pi,
                      transform: `scale(${pi})`,
                      fontFamily: mono,
                      fontSize: 9,
                      color: INK,
                    }}
                  >
                    POST
                    <div style={{ marginTop: 4, height: 3, width: "60%", background: INK_LINE }} />
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      {/* metric bar */}
      <div style={{ marginTop: 30, width: 800, position: "relative" }}>
        <div style={{ fontFamily: mono, fontSize: 10, color: INK_SOFT, letterSpacing: "0.2em", marginBottom: 6 }}>
          ALCANCE SEMANAL · +{Math.round(barIn * 184)}%
        </div>
        <div style={{ height: 8, background: INK_LINE, position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, width: `${barIn * 100}%`, background: INK }} />
        </div>
      </div>
    </AbsoluteFill>
  );
}

// 03B — CRM: automation flow
function SceneCRMB() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nodes = [
    { x: 120, y: 200, label: "TRIGGER", sub: "form_submit" },
    { x: 380, y: 200, label: "IF", sub: "score > 70" },
    { x: 640, y: 110, label: "EMAIL", sub: "secuencia A" },
    { x: 640, y: 290, label: "CRM", sub: "tag: pilot" },
    { x: 920, y: 200, label: "DEAL", sub: "creado" },
  ];
  const edges: [number, number][] = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <svg width="1080" height="420" viewBox="0 0 1080 420" style={{ overflow: "visible" }}>
        {edges.map(([a, b], i) => {
          const t = interpolate(frame, [20 + i * 10, 50 + i * 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const A = nodes[a], B = nodes[b];
          const x2 = A.x + (B.x - A.x) * t;
          const y2 = A.y + (B.y - A.y) * t;
          return <line key={i} x1={A.x} y1={A.y} x2={x2} y2={y2} stroke={INK} strokeWidth={2} strokeDasharray="6 6" />;
        })}
        {nodes.map((n, i) => {
          const s = spring({ frame: frame - 10 - i * 8, fps, config: { damping: 14 } });
          const ping = Math.max(0, Math.sin((frame - 60 - i * 10) * 0.18)) * (frame > 60 + i * 10 ? 1 : 0);
          const hero = i === 4;
          return (
            <g key={i} transform={`translate(${n.x}, ${n.y}) scale(${s})`}>
              <rect x={-70} y={-32} width={140} height={64} fill={hero ? MARKER : PAPER} stroke={INK} strokeWidth={2} />
              <circle cx={-58} cy={-20} r={4 + ping * 3} fill={INK} opacity={0.6 + ping * 0.4} />
              <text x={0} y={-4} textAnchor="middle" fontFamily={mono as string} fontSize={13} fontWeight={700} fill={INK}>
                {n.label}
              </text>
              <text x={0} y={18} textAnchor="middle" fontFamily={mono as string} fontSize={10} fill={INK_SOFT}>
                {n.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
}

// 04B — Voice: live transcript bubbles
function SceneVoiceB() {
  const frame = useCurrentFrame();
  const lines = [
    { who: "USER", text: "Quiero agendar una cita." },
    { who: "AGENT", text: "Claro, ¿para qué servicio?" },
    { who: "USER", text: "Estrategia de marca." },
    { who: "AGENT", text: "Listo, jueves 10:00 AM." },
  ];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 720, display: "flex", flexDirection: "column", gap: 14 }}>
        {lines.map((l, i) => {
          const start = 8 + i * 32;
          const appear = interpolate(frame, [start, start + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const chars = Math.max(0, Math.min(l.text.length, Math.floor((frame - start - 6) * 1.6)));
          const isUser = l.who === "USER";
          return (
            <div
              key={i}
              style={{
                alignSelf: isUser ? "flex-start" : "flex-end",
                maxWidth: 520,
                opacity: appear,
                transform: `translateY(${interpolate(appear, [0, 1], [12, 0])}px)`,
              }}
            >
              <div style={{ fontFamily: mono, fontSize: 10, color: INK_SOFT, letterSpacing: "0.2em", marginBottom: 4 }}>
                {l.who} · 0{i + 1}
              </div>
              <div
                style={{
                  background: isUser ? PAPER : MARKER,
                  border: `1.5px solid ${INK}`,
                  padding: "12px 16px",
                  fontFamily: mono,
                  fontSize: 18,
                  color: INK,
                }}
              >
                {l.text.slice(0, chars)}
                <span style={{ opacity: (frame % 20) < 10 ? 1 : 0 }}>▍</span>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

// 05B — Webmaster: responsive + deploy
function SceneWebB() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shrink = interpolate(frame, [10, 60], [1, 0.42], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mobileIn = spring({ frame: frame - 55, fps, config: { damping: 16 } });
  const progress = interpolate(frame, [70, 150], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const deployed = frame > 145;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      {/* desktop */}
      <div
        style={{
          position: "absolute",
          left: "18%",
          top: "30%",
          width: 520,
          height: 320,
          border: `1.5px solid ${INK}`,
          background: PAPER,
          padding: 14,
          transform: `scale(${shrink})`,
          transformOrigin: "center",
        }}
      >
        <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
          {[INK, INK_LINE, INK_LINE].map((c, i) => (
            <div key={i} style={{ width: 8, height: 8, borderRadius: 4, background: c }} />
          ))}
        </div>
        <div style={{ height: 110, background: MARKER, border: `1.5px solid ${INK}`, display: "flex", alignItems: "center", paddingLeft: 16, fontFamily: serif, fontSize: 24, color: INK }}>
          {"{ Hola, mundo }"}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ flex: 1, height: 70, border: `1.5px solid ${INK}` }} />
          ))}
        </div>
      </div>
      {/* mobile */}
      <div
        style={{
          position: "absolute",
          right: "26%",
          top: "26%",
          width: 160,
          height: 320,
          border: `2px solid ${INK}`,
          borderRadius: 20,
          background: PAPER,
          padding: 10,
          opacity: mobileIn,
          transform: `translateY(${interpolate(mobileIn, [0, 1], [30, 0])}px) scale(${mobileIn})`,
        }}
      >
        <div style={{ height: 6, width: 40, background: INK, borderRadius: 3, margin: "0 auto 10px" }} />
        <div style={{ height: 70, background: MARKER, border: `1.5px solid ${INK}`, fontFamily: serif, fontSize: 14, color: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {"{ Hola }"}
        </div>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ height: 30, marginTop: 8, border: `1.5px solid ${INK}` }} />
        ))}
      </div>
      {/* deploy bar */}
      <div style={{ position: "absolute", bottom: 140, left: "12%", right: "12%" }}>
        <div style={{ fontFamily: mono, fontSize: 11, color: INK, letterSpacing: "0.2em", marginBottom: 6, display: "flex", justifyContent: "space-between" }}>
          <span>BUILD · {Math.round(progress * 100)}%</span>
          <span style={{ background: deployed ? MARKER : "transparent", border: `1.5px solid ${INK}`, padding: "2px 10px" }}>
            {deployed ? "DEPLOYED" : "STAGING"}
          </span>
        </div>
        <div style={{ height: 6, background: INK_LINE, position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, width: `${progress * 100}%`, background: INK }} />
        </div>
      </div>
    </AbsoluteFill>
  );
}

// 06B — Video: edit timeline
function SceneVideoB() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tracks = [
    { label: "V1", clips: [{ x: 0, w: 180 }, { x: 200, w: 120 }, { x: 340, w: 220 }], color: INK },
    { label: "V2", clips: [{ x: 100, w: 90 }, { x: 220, w: 160 }], color: MARKER },
    { label: "A1", clips: [{ x: 0, w: 560 }], color: INK_SOFT },
    { label: "FX", clips: [{ x: 280, w: 80 }, { x: 420, w: 140 }], color: INK },
  ];
  const playhead = interpolate(frame, [30, 170], [0, 560], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 720, padding: 18, border: `1.5px solid ${INK}`, background: PAPER, position: "relative" }}>
        <div style={{ fontFamily: mono, fontSize: 10, color: INK_SOFT, letterSpacing: "0.2em", marginBottom: 10, display: "flex", justifyContent: "space-between" }}>
          <span>TIMELINE · 00:00:06</span><span>EXPORT · H264</span>
        </div>
        {tracks.map((t, ti) => {
          const ri = spring({ frame: frame - ti * 8, fps, config: { damping: 18 } });
          return (
            <div key={t.label} style={{ display: "flex", alignItems: "center", height: 44, marginBottom: 8, opacity: ri }}>
              <div style={{ width: 32, fontFamily: mono, fontSize: 11, color: INK, fontWeight: 700 }}>{t.label}</div>
              <div style={{ position: "relative", flex: 1, height: 36, background: PAPER, border: `1px solid ${INK_LINE}` }}>
                {t.clips.map((c, ci) => {
                  const ci_s = spring({ frame: frame - 8 - ti * 6 - ci * 5, fps, config: { damping: 14 } });
                  return (
                    <div
                      key={ci}
                      style={{
                        position: "absolute",
                        left: c.x,
                        top: 4,
                        bottom: 4,
                        width: c.w * ci_s,
                        background: t.color === INK_SOFT ? "repeating-linear-gradient(90deg, " + INK + " 0 2px, transparent 2px 6px)" : t.color,
                        border: `1.2px solid ${INK}`,
                        opacity: ci_s,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
        {/* playhead */}
        <div style={{ position: "absolute", top: 38, bottom: 18, left: 50 + playhead, width: 2, background: INK }} />
        <div style={{ position: "absolute", top: 30, left: 42 + playhead, width: 18, height: 12, background: MARKER, border: `1.5px solid ${INK}` }} />
      </div>
    </AbsoluteFill>
  );
}

// 07B — Estrategia: quarterly roadmap
function SceneEstrategiaB() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const quarters = [
    { q: "Q1", items: ["Investigación", "Brief"] },
    { q: "Q2", items: ["Identidad", "Web"] },
    { q: "Q3", items: ["Lanzamiento", "Campaña"] },
    { q: "Q4", items: ["Optimizar", "Escalar"] },
  ];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 16 }}>
        {quarters.map((q, qi) => {
          const colIn = spring({ frame: frame - qi * 10, fps, config: { damping: 18 } });
          const hero = qi === 2;
          return (
            <div
              key={q.q}
              style={{
                width: 200,
                height: 320,
                border: `1.5px solid ${INK}`,
                background: hero ? MARKER : PAPER,
                padding: 14,
                opacity: colIn,
                transform: `translateY(${interpolate(colIn, [0, 1], [40, 0])}px)`,
              }}
            >
              <div style={{ fontFamily: serif, fontSize: 36, color: INK, letterSpacing: "-0.02em" }}>{q.q}</div>
              <div style={{ height: 1, background: INK, margin: "10px 0 14px" }} />
              {q.items.map((it, ii) => {
                const itIn = spring({ frame: frame - 30 - qi * 10 - ii * 8, fps, config: { damping: 14 } });
                return (
                  <div
                    key={ii}
                    style={{
                      marginTop: 10,
                      padding: "8px 10px",
                      border: `1.2px solid ${INK}`,
                      background: PAPER,
                      fontFamily: mono,
                      fontSize: 12,
                      color: INK,
                      opacity: itIn,
                      transform: `translateX(${interpolate(itIn, [0, 1], [-20, 0])}px)`,
                      display: "flex",
                      justifyContent: "space-between",
                    }}
                  >
                    <span>{it}</span>
                    <span style={{ color: INK_SOFT }}>0{ii + 1}</span>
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

// ---------- Dispatcher ----------
const SCENES_A = [SceneIdentidad, SceneRedes, SceneCRM, SceneVoice, SceneWeb, SceneVideo, SceneEstrategia];
const SCENES_B = [SceneIdentidadB, SceneRedesB, SceneCRMB, SceneVoiceB, SceneWebB, SceneVideoB, SceneEstrategiaB];

export function DisciplineVideo({ index }: { index: number }) {
  const A = SCENES_A[index] ?? SceneIdentidad;
  const B = SCENES_B[index] ?? SceneIdentidadB;
  const d = DISCIPLINES[index];
  return (
    <AbsoluteFill style={{ background: PAPER, fontFamily: mono }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={180}>
          <A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: 30 })}
        />
        <TransitionSeries.Sequence durationInFrames={210}>
          <B />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <Chrome num={d.num} title={d.title} kicker={d.kicker} />
      <Grain />
    </AbsoluteFill>
  );
}


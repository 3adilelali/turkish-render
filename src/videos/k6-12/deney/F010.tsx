import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const W = 1920;
const H = 1080;
const HORIZON = 700;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const mix = (a: number[], b: number[], t: number) =>
  a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c: number[]) => `rgb(${c[0]},${c[1]},${c[2]})`;

// Skyline silhouette (drawn with baseline y = HORIZON)
const Skyline: React.FC<{ color: string }> = ({ color }) => (
  <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
    <g fill={color}>
      {/* left hills / houses */}
      <path d="M0 700 L0 650 L90 640 L150 625 L220 640 L300 630 L380 645 L420 700 Z" />
      {/* Galata tower */}
      <rect x="250" y="520" width="46" height="130" />
      <polygon points="244,520 302,520 273,470" />
      <rect x="240" y="512" width="66" height="10" />
      {/* Suleymaniye style mosque */}
      <path d="M520 700 L520 620 Q520 560 600 560 Q680 560 680 620 L680 700 Z" />
      <rect x="470" y="470" width="14" height="230" />
      <polygon points="466,470 488,470 477,430" />
      <rect x="716" y="470" width="14" height="230" />
      <polygon points="712,470 734,470 723,430" />
      {/* Hagia Sophia */}
      <rect x="840" y="590" width="360" height="110" />
      <path d="M900 590 Q900 500 1020 500 Q1140 500 1140 590 Z" />
      <path d="M850 600 Q850 560 900 560 L900 600 Z" />
      <path d="M1140 600 L1140 560 Q1190 560 1190 600 Z" />
      <rect x="800" y="450" width="16" height="250" />
      <polygon points="796,450 820,450 808,405" />
      <rect x="1224" y="450" width="16" height="250" />
      <polygon points="1220,450 1244,450 1232,405" />
      <rect x="1010" y="478" width="20" height="24" />
      {/* right city */}
      <path d="M1300 700 L1300 640 L1380 630 L1460 645 L1560 625 L1660 640 L1780 630 L1920 650 L1920 700 Z" />
      <rect x="1500" y="560" width="12" height="90" />
      <polygon points="1497,560 1515,560 1506,525" />
      <rect x="1700" y="540" width="12" height="100" />
      <polygon points="1697,540 1715,540 1706,505" />
      <path d="M1360 700 L1360 640 Q1360 600 1410 600 Q1460 600 1460 640 L1460 700 Z" />
    </g>
  </svg>
);

export const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Time-of-day progress: dawn -> day -> sunset -> night across the 5 seconds
  const day = interpolate(frame, [0, durationInFrames - 1], [0, 1], clamp);

  const skyTopStops = [
    [20, 24, 60], // pre-dawn
    [52, 120, 200], // day
    [70, 40, 100], // dusk
    [8, 10, 30], // night
  ];
  const skyBotStops = [
    [255, 150, 90],
    [160, 210, 250],
    [255, 110, 70],
    [30, 30, 80],
  ];
  const seg = Math.min(2.999, day * 3);
  const i = Math.floor(seg);
  const t = seg - i;
  const top = rgb(mix(skyTopStops[i], skyTopStops[i + 1], t));
  const bot = rgb(mix(skyBotStops[i], skyBotStops[i + 1], t));

  // Sun arc (and moon at the end)
  const sunAngle = interpolate(day, [0, 0.72], [Math.PI * 1.02, Math.PI * -0.02], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });
  const sunX = W / 2 + Math.cos(sunAngle) * 760;
  const sunY = HORIZON + 40 - Math.sin(sunAngle) * 520;
  const sunOpacity = interpolate(day, [0.68, 0.76], [1, 0], clamp);
  const moonOpacity = interpolate(day, [0.7, 0.9], [0, 1], clamp);
  const moonY = interpolate(day, [0.7, 1], [330, 230], clamp);

  // Stars: visible in the pre-dawn sky, fade as the sun rises, return at night
  const starOpacity = Math.max(
    interpolate(day, [0, 0.1], [0.85, 0], clamp),
    interpolate(day, [0.72, 1], [0, 1], clamp)
  );

  // Title animation
  const p1 = spring({ frame: frame - 18, fps, config: { damping: 16, stiffness: 110 } });
  const p2 = spring({ frame: frame - 34, fps, config: { damping: 14, stiffness: 120 } });
  const tagOp = interpolate(frame, [64, 82], [0, 1], clamp);
  const fadeOut = interpolate(frame, [durationInFrames - 14, durationInFrames - 1], [1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const fadeIn = interpolate(frame, [0, 10], [0, 1], clamp);

  // Clock ring
  const ringProgress = interpolate(frame, [20, 120], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const R = 250;
  const circ = 2 * Math.PI * R;
  const handAngle = ringProgress * 360;
  const ringOp = interpolate(frame, [14, 30], [0, 0.7], clamp);

  // Water shimmer
  const waves = Array.from({ length: 14 }, (_, k) => k);

  const skylineColor = rgb(mix([40, 30, 60], [6, 8, 22], Math.min(1, day * 1.3)));

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${bot} 70%)`, opacity: fadeIn * fadeOut, overflow: "hidden" }}>
      {/* Slow cinematic push-in on the whole scene */}
      <AbsoluteFill style={{ transform: `scale(${1 + 0.05 * day})`, transformOrigin: "50% 65%" }}>
      {/* Stars */}
      <AbsoluteFill style={{ opacity: starOpacity }}>
        {Array.from({ length: 60 }, (_, k) => {
          const x = (k * 337) % W;
          const y = (k * 191) % 420;
          const tw = 0.5 + 0.5 * Math.sin(frame / 6 + k);
          return (
            <div
              key={k}
              style={{ position: "absolute", left: x, top: y, width: 3, height: 3, borderRadius: 3, background: "white", opacity: tw }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Sun */}
      <div
        style={{
          position: "absolute",
          left: sunX - 90,
          top: sunY - 90,
          width: 180,
          height: 180,
          borderRadius: "50%",
          background: "radial-gradient(circle, #fff6c8 0%, #ffc860 55%, rgba(255,160,60,0) 72%)",
          boxShadow: `0 0 160px 60px rgba(255,${Math.round(interpolate(day, [0.3, 0.7], [190, 110], clamp))},${Math.round(interpolate(day, [0.3, 0.7], [90, 60], clamp))},0.55)`,
          opacity: sunOpacity,
        }}
      />
      {/* Moon */}
      <div
        style={{
          position: "absolute",
          left: 1500,
          top: moonY,
          width: 120,
          height: 120,
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 35%, #ffffff, #d6dcff)",
          boxShadow: "0 0 100px 30px rgba(190,200,255,0.35)",
          opacity: moonOpacity,
        }}
      />

      {/* Clock ring */}
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: ringOp, filter: "drop-shadow(0 0 10px rgba(255,255,255,0.35))" }}>
        <g transform={`translate(${W / 2} 400)`}>
          <circle r={R} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={4} />
          <circle
            r={R}
            fill="none"
            stroke="#ffffff"
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - ringProgress)}
            transform="rotate(-90)"
          />
          {Array.from({ length: 24 }, (_, k) => {
            const a = (k / 24) * Math.PI * 2 - Math.PI / 2;
            const major = k % 6 === 0;
            const r1 = R + 14;
            const r2 = R + (major ? 38 : 26);
            return (
              <line
                key={k}
                x1={Math.cos(a) * r1}
                y1={Math.sin(a) * r1}
                x2={Math.cos(a) * r2}
                y2={Math.sin(a) * r2}
                stroke="white"
                strokeOpacity={k / 24 <= ringProgress ? 0.9 : 0.25}
                strokeWidth={major ? 5 : 3}
                strokeLinecap="round"
              />
            );
          })}
          <g transform={`rotate(${handAngle})`}>
            <line x1={0} y1={0} x2={0} y2={-R + 20} stroke="#ffd36e" strokeWidth={6} strokeLinecap="round" />
            {/* Glowing leading dot on the progress arc */}
            <circle cx={0} cy={-R} r={20} fill="rgba(255,255,255,0.22)" />
            <circle cx={0} cy={-R} r={9} fill="#ffffff" />
          </g>
          <circle r={10} fill="#ffd36e" />
        </g>
      </svg>

      {/* Drifting clouds (fade with daylight) */}
      {Array.from({ length: 5 }, (_, k) => {
        const x = ((k * 520 + frame * (0.6 + k * 0.15)) % (W + 600)) - 300;
        const y = 110 + k * 62;
        const op = 0.35 * interpolate(day, [0, 0.15, 0.7, 0.85], [0.6, 1, 0.8, 0], clamp);
        return (
          <div
            key={k}
            style={{ position: "absolute", left: x, top: y, width: 320 + k * 40, height: 46, borderRadius: 46, background: "rgba(255,255,255,0.9)", filter: "blur(18px)", opacity: op }}
          />
        );
      })}

      {/* Seagulls */}
      {Array.from({ length: 4 }, (_, k) => {
        const x = ((k * 480 + frame * (3 + k * 0.7)) % (W + 300)) - 150;
        const y = 250 + k * 55 + Math.sin(frame / 12 + k) * 14;
        const flap = Math.sin(frame / 3 + k * 2) * 8;
        const op = interpolate(day, [0.05, 0.2, 0.62, 0.75], [0, 0.85, 0.85, 0], clamp);
        return (
          <svg key={k} width={44} height={20} style={{ position: "absolute", left: x, top: y, opacity: op }}>
            <path d={`M2 ${10 - flap / 2} Q12 ${2 - flap} 22 10 Q32 ${2 - flap} 42 ${10 - flap / 2}`} fill="none" stroke="rgba(20,20,40,0.8)" strokeWidth={2.5} strokeLinecap="round" />
          </svg>
        );
      })}

      {/* Far skyline layer: hazy, shorter, slow parallax drift for depth */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: W,
          height: H,
          transform: `translateX(${-frame * 0.2}px) scale(1.12, 0.72)`,
          transformOrigin: `0px ${HORIZON}px`,
          opacity: 0.38,
          filter: "blur(2px)",
        }}
      >
        <Skyline color={rgb(mix([120, 100, 140], [22, 28, 60], Math.min(1, day * 1.2)))} />
      </div>

      {/* Skyline */}
      <Skyline color={skylineColor} />

      {/* Ferry crossing the Bosphorus */}
      {(() => {
        const bx = interpolate(frame, [0, durationInFrames - 1], [-260, W + 60], clamp);
        const by = HORIZON + 62 + Math.sin(frame / 14) * 3;
        const lit = interpolate(day, [0.6, 0.85], [0, 1], clamp);
        return (
          <>
          {/* Ferry light reflection on the water at night */}
          <div style={{ position: "absolute", zIndex: 2, left: bx + 40, top: by + 62, width: 110, height: 70, background: "linear-gradient(180deg, rgba(255,200,110,0.5), rgba(255,200,110,0))", filter: "blur(9px)", opacity: lit * (0.7 + 0.3 * Math.sin(frame / 5)) }} />
          {/* Ferry wake */}
          <div style={{ position: "absolute", zIndex: 2, left: bx - 220, top: by + 46, width: 240, height: 10, borderRadius: 10, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.35))", filter: "blur(3px)" }} />
          <div style={{ position: "absolute", zIndex: 2, left: bx - 300, top: by + 54, width: 320, height: 6, borderRadius: 6, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.2))", filter: "blur(4px)" }} />
          <div style={{ position: "absolute", zIndex: 2, left: bx, top: by, width: 200, height: 56, transform: `rotate(${Math.sin(frame / 14) * 0.8}deg)` }}>
            <div style={{ position: "absolute", left: 0, top: 26, width: 200, height: 26, background: skylineColor, borderRadius: "4px 4px 40px 70px" }} />
            <div style={{ position: "absolute", left: 50, top: 8, width: 90, height: 20, background: skylineColor, borderRadius: 4 }} />
            <div style={{ position: "absolute", left: 90, top: -8, width: 14, height: 18, background: skylineColor }} />
            {/* Chimney smoke drifting back */}
            {[0, 1, 2, 3].map((s) => {
              const ph = ((frame + s * 12) % 48) / 48;
              return (
                <div
                  key={s}
                  style={{
                    position: "absolute",
                    left: 90 - ph * 70,
                    top: -14 - ph * 34,
                    width: 14 + ph * 34,
                    height: 14 + ph * 34,
                    borderRadius: "50%",
                    background: "rgba(235,235,245,0.8)",
                    filter: "blur(6px)",
                    opacity: (1 - ph) * 0.35 * interpolate(day, [0.7, 0.9], [1, 0.4], clamp),
                  }}
                />
              );
            })}
            {[0, 1, 2, 3, 4].map((w) => (
              <div key={w} style={{ position: "absolute", left: 58 + w * 16, top: 14, width: 7, height: 6, background: "#ffd98a", opacity: lit, boxShadow: "0 0 8px #ffc860" }} />
            ))}
          </div>
          </>
        );
      })()}

      {/* Small fishing boat sailing the other way, lantern lights up at night */}
      {(() => {
        const fx = interpolate(frame, [0, durationInFrames - 1], [W + 40, -140], clamp);
        const fy = HORIZON + 118 + Math.sin(frame / 10 + 1) * 3;
        const lantern = interpolate(day, [0.6, 0.85], [0, 1], clamp);
        return (
          <div style={{ position: "absolute", zIndex: 2, left: fx, top: fy, width: 90, height: 30, transform: `rotate(${Math.sin(frame / 10 + 1) * 2}deg)` }}>
            <div style={{ position: "absolute", left: 0, top: 14, width: 90, height: 14, background: skylineColor, borderRadius: "40px 4px 4px 40px" }} />
            <div style={{ position: "absolute", left: 40, top: -6, width: 3, height: 22, background: skylineColor }} />
            <div style={{ position: "absolute", left: 36, top: 0, width: 10, height: 10, borderRadius: "50%", background: "#ffd98a", opacity: lantern, boxShadow: "0 0 18px 6px rgba(255,200,110,0.7)" }} />
          </div>
        );
      })()}

      {/* Water */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: HORIZON,
          width: W,
          height: H - HORIZON,
          background: `linear-gradient(180deg, ${bot} 0%, ${rgb(mix([10, 30, 70], [4, 8, 24], day))} 60%)`,
          opacity: 0.95,
        }}
      />
      {/* Skyline reflection in the water */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: W,
          height: H,
          transform: `scaleY(-1) skewX(${Math.sin(frame / 20) * 0.6}deg)`,
          transformOrigin: `0px ${HORIZON}px`,
          opacity: 0.22,
          filter: "blur(3px)",
          // Mask is in pre-flip coordinates: strongest at the waterline, fading with depth
          WebkitMaskImage: `linear-gradient(180deg, transparent ${HORIZON - 320}px, black ${HORIZON - 6}px)`,
          maskImage: `linear-gradient(180deg, transparent ${HORIZON - 320}px, black ${HORIZON - 6}px)`,
        }}
      >
        <Skyline color={skylineColor} />
      </div>
      {waves.map((k) => {
        const y = HORIZON + 14 + k * 24;
        const w = 260 + (k % 4) * 90;
        const x = ((k * 211 + frame * (1.2 + (k % 3) * 0.5)) % (W + 400)) - 200;
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: w,
              height: 3,
              borderRadius: 3,
              background: "rgba(255,255,255,0.28)",
              opacity: 0.4 + 0.3 * Math.sin(frame / 8 + k),
            }}
          />
        );
      })}

      {/* Sun / moon reflection on water */}
      <div
        style={{
          position: "absolute",
          left: sunX - 60,
          top: HORIZON,
          width: 120,
          height: H - HORIZON,
          background: "linear-gradient(180deg, rgba(255,200,100,0.55), rgba(255,200,100,0))",
          filter: "blur(14px)",
          opacity: sunOpacity * interpolate(sunY, [HORIZON - 60, HORIZON + 40], [1, 0], clamp),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 1500 + 30,
          top: HORIZON,
          width: 60,
          height: H - HORIZON,
          background: "linear-gradient(180deg, rgba(200,210,255,0.4), rgba(200,210,255,0))",
          filter: "blur(12px)",
          opacity: moonOpacity,
        }}
      />

      {/* Glittering sun/moon path on the water */}
      {Array.from({ length: 22 }, (_, k) => {
        const y = HORIZON + 10 + k * 16;
        const spread = 30 + k * 7;
        const jitter = Math.sin(frame / 5 + k * 1.7) * spread * 0.6;
        const cx = (sunOpacity > 0.05 ? sunX : 1560) + jitter;
        const w = 50 + (k % 4) * 30;
        const op =
          (sunOpacity * interpolate(sunY, [HORIZON - 60, HORIZON + 40], [1, 0], clamp) + moonOpacity * 0.6) *
          (0.55 + 0.45 * Math.sin(frame / 4 + k * 2.3)) *
          (1 - k / 28);
        return (
          <div
            key={k}
            style={{ position: "absolute", left: cx - w / 2, top: y, width: w, height: 3, borderRadius: 3, background: "rgba(255,236,190,0.9)", opacity: Math.max(0, op) }}
          />
        );
      })}

      {/* Lit windows at night */}
      <AbsoluteFill style={{ opacity: starOpacity }}>
        {Array.from({ length: 28 }, (_, k) => {
          const x = 840 + ((k * 53) % 360);
          const y = 610 + ((k * 29) % 80);
          const flick = 0.6 + 0.4 * Math.sin(frame / 9 + k * 2);
          return (
            <div
              key={k}
              style={{ position: "absolute", left: x, top: y, width: 5, height: 8, background: "#ffd98a", opacity: flick, boxShadow: "0 0 8px #ffc860" }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Horizon haze */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: HORIZON - 70,
          width: W,
          height: 110,
          background: `linear-gradient(180deg, rgba(255,255,255,0), ${bot} 70%, rgba(255,255,255,0))`,
          opacity: 0.35,
        }}
      />
      </AbsoluteFill>

      {/* Warm sun bloom (screen blend) */}
      <AbsoluteFill
        style={{
          mixBlendMode: "screen",
          opacity: sunOpacity * 0.35,
          background: `radial-gradient(circle 700px at ${sunX}px ${sunY}px, rgba(255,190,110,0.55), rgba(255,190,110,0) 70%)`,
        }}
      />
      {/* Diagonal light streak sweeping over the title once */}
      <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            top: -200,
            height: H + 400,
            width: 260,
            left: interpolate(frame, [44, 92], [-400, W + 200], { ...clamp, easing: Easing.inOut(Easing.cubic) }),
            transform: "skewX(-20deg)",
            background: "linear-gradient(90deg, rgba(255,240,200,0), rgba(255,240,200,0.22), rgba(255,240,200,0))",
            filter: "blur(10px)",
          }}
        />
      </AbsoluteFill>
      {/* Film grain */}
      <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay" }}>
        <svg width={W} height={H}>
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 12} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width={W} height={H} filter="url(#grain)" />
        </svg>
      </AbsoluteFill>
      {/* Vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,0.5) 100%)" }} />
      {/* Soft dark scrim behind titles for legibility */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 30% at 50% 36%, rgba(0,0,0,0.28), rgba(0,0,0,0) 100%)" }} />

      {/* Digital clock readout synced to the ring (05:00 -> 05:00 over 24h) */}
      {(() => {
        const mins = Math.floor(ringProgress * 24 * 60 + 5 * 60) % (24 * 60);
        const hh = String(Math.floor(mins / 60)).padStart(2, "0");
        const mm = String(mins % 60).padStart(2, "0");
        return (
          <div
            style={{
              position: "absolute",
              left: 0,
              width: W,
              top: 36,
              textAlign: "center",
              fontFamily: "Arial, Helvetica, sans-serif",
              fontWeight: 300,
              fontSize: 48,
              paddingLeft: 8,
              letterSpacing: 8,
              fontVariantNumeric: "tabular-nums",
              color: "rgba(255,255,255,0.85)",
              textShadow: "0 2px 12px rgba(0,0,0,0.5)",
              opacity: ringOp / 0.7,
            }}
          >
            {hh}:{mm}
          </div>
        );
      })()}

      {/* Titles */}
      <div
        style={{
          position: "absolute",
          left: 0,
          width: W,
          top: 250 - interpolate(frame, [30, durationInFrames - 1], [0, 14], clamp),
          textAlign: "center",
          fontFamily: "Georgia, 'Times New Roman', serif",
          color: "white",
          textShadow: "0 4px 12px rgba(0,0,0,0.45), 0 8px 48px rgba(0,0,0,0.65)",
        }}
      >
        <div
          style={{
            fontSize: 120,
            fontWeight: 400,
            letterSpacing: 18,
            paddingLeft: 18,
            transform: `translateY(${(1 - p1) * 60}px) scale(${0.9 + 0.1 * p1})`,
            opacity: Math.min(1, p1 * 1.4),
          }}
        >
          İSTANBUL'DA
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 210,
            fontWeight: 800,
            letterSpacing: 10,
            paddingLeft: 10,
            transform: `translateY(${(1 - p2) * 90}px) scale(${0.85 + 0.15 * p2})`,
            opacity: Math.min(1, p2 * 1.4),
            filter: `blur(${(1 - Math.min(1, p2)) * 10}px)`,
          }}
        >
          24 SAAT
        </div>
        <div
          style={{
            marginTop: 8,
            fontSize: 44,
            fontFamily: "Arial, Helvetica, sans-serif",
            fontWeight: 300,
            opacity: tagOp * 0.9,
            letterSpacing: 14 + (1 - tagOp) * 18,
            paddingLeft: 14 + (1 - tagOp) * 18,
          }}
        >
          ŞAFAKTAN GECEYE
        </div>
        <div
          style={{
            margin: "18px auto 0",
            height: 3,
            width: 560 * interpolate(frame, [58, 90], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }),
            background: "linear-gradient(90deg, rgba(255,211,110,0), #ffd36e, rgba(255,211,110,0))",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

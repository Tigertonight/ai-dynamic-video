// Root.tsx — registers the composition. Wire into src/index.ts via registerRoot(Root).
import React from "react";
import { Composition, AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { scenes, FPS, WIDTH, HEIGHT, totalFrames } from "./storyboard";
import { anim, EASE } from "./motion";

// --- a tiny example scene; replace with real scenes/*.tsx components ---
const ExampleScene: React.FC<{ title: string; accent?: string }> = ({ title, accent = "#ff2e4d" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = anim(frame, 0, 18, 0, 1, EASE.out);
  const y = anim(frame, 0, 18, 32, 0, EASE.out);
  const drift = Math.sin(frame / 55) * 2; // handheld micro-drift
  return (
    <AbsoluteFill style={{ background: "#0d0d0f", justifyContent: "center", alignItems: "center" }}>
      <div style={{
        color: "#fff", fontSize: 96, fontWeight: 700, letterSpacing: -2,
        fontFamily: "-apple-system, Roboto, sans-serif",
        opacity, transform: `translateY(${y + drift}px)`,
      }}>
        {title}
      </div>
      <div style={{ width: 80, height: 4, background: accent, marginTop: 24, opacity }} />
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <>
    <Composition
      id="MyPromo"
      component={Film}
      durationInFrames={totalFrames}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  </>
);

// Film = scenes stitched via Sequence (use @remotion/transitions <TransitionSeries> for
// seamless cross-scene movement; see references/seamless-transition-techniques.md).
const Film: React.FC = () => (
  <AbsoluteFill>
    {scenes.map((s) => (
      <Sequence key={s.id} from={Math.round(s.start * FPS)} durationInFrames={Math.round(s.duration * FPS)}>
        <ExampleScene title={s.title} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

// storyboard.ts — data-driven scene list. Edit timing/proof here, not in components.
// (references/remotion-product-promo-backend.md "Storyboard Data Model")

export type Scene = {
  id: string;
  start: number; // seconds
  duration: number; // seconds
  title: string;
  proof?: string[];
  transitionObject?: string; // the carried element into the next scene (continuity)
};

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const scenes: Scene[] = [
  { id: "brand", start: 0, duration: 4, title: "Category mark", proof: ["logo"], transitionObject: "prompt-card" },
  { id: "prompt", start: 4, duration: 4, title: "One prompt", proof: ["prompt UI"], transitionObject: "prompt-card" },
  { id: "generate", start: 8, duration: 5, title: "AI generating", proof: ["plan", "progress"], transitionObject: "artifact" },
  { id: "control", start: 13, duration: 5, title: "Editable / controllable", proof: ["sliders", "tweak"], transitionObject: "artifact" },
  { id: "scale", start: 18, duration: 4, title: "Scale wall", proof: ["wall", "counters"], transitionObject: "logo" },
  { id: "close", start: 22, duration: 4, title: "Brand close", proof: ["logo lockup"] },
];

export const totalSeconds = scenes.reduce((m, s) => Math.max(m, s.start + s.duration), 0);
export const totalFrames = Math.round(totalSeconds * FPS);

export type StickerDef = {
  id: string;
  label: string;
  emoji: string;
  quip: string;
  tone: "lime" | "ink" | "paper" | "blue" | "orange";
  // "messy" starting position as % of sandbox and rotation in degrees
  mess: { x: number; y: number; r: number };
};

export const stickers: StickerDef[] = [
  { id: "coffee", label: "Black coffee", emoji: "☕", quip: "Shift fuel. No sugar, no milk, no meetings.", tone: "ink", mess: { x: 6, y: 10, r: -8 } },
  { id: "ide", label: "DataGrip / VS Code", emoji: "⌨️", quip: "Where SQL lives. Dark theme, obviously.", tone: "paper", mess: { x: 58, y: 6, r: 6 } },
  { id: "dbt", label: "Python & dbt", emoji: "🪄", quip: "Magic wands. Tested magic, though.", tone: "lime", mess: { x: 32, y: 40, r: -4 } },
  { id: "docker", label: "Docker", emoji: "🐳", quip: "The 'works on my machine' fixer.", tone: "blue", mess: { x: 72, y: 46, r: 10 } },
  { id: "github", label: "GitHub", emoji: "🟩", quip: "Green squares addiction. Send help (or PRs).", tone: "paper", mess: { x: 4, y: 62, r: 5 } },
  { id: "music", label: "Headphones", emoji: "🎧", quip: "Focus mode: ON. Please talk to my Slack status.", tone: "orange", mess: { x: 56, y: 52, r: -10 } },
  { id: "chicken", label: "Air fryer chicken", emoji: "🍗", quip: "Meal prep champion. 200°C, 18 min, no notes.", tone: "paper", mess: { x: 80, y: 14, r: -3 } },
  { id: "ball", label: "Basketball", emoji: "🏀", quip: "LKL weekends. Kaunas takes this very seriously.", tone: "ink", mess: { x: 22, y: 8, r: 12 } },
];

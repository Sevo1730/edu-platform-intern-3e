export const TWEAK_DEFAULTS = {
  agent: "INFJ",
  palette: "default",
  theme: "dusk",
  stage: -1,
  speed: 1,
  fontPair: "fraunces",
};

export const FONT_PAIRS = {
  fraunces: {
    display: "Fraunces",
    body: "Geist",
    italic: "Instrument Serif",
  },
  serif: {
    display: "Instrument Serif",
    body: "Geist",
    italic: "Instrument Serif",
  },
  hand: {
    display: "Caveat",
    body: "Geist",
    italic: "Instrument Serif",
  },
};

export const TOOL_DEFS = {
  seed: { label: "Seed", desc: "Plant a beginning" },
  shovel: { label: "Shovel", desc: "Dig a hole / replant" },
  water: { label: "Water", desc: "+1 toward growth" },
  sun: { label: "Sun", desc: "A warm patch of sunlight" },
  mulch: { label: "Mulch", desc: "Protects the roots" },
  prune: { label: "Prune", desc: "Trim, shape, refocus" },
  song: { label: "Song", desc: "A small encouragement" },
  compost: { label: "Compost", desc: "Rich, slow nourishment" },
};

export const DEFAULT_COMPLETED_TOOLS = {
  seed: 0,
  water: 2,
  sun: 1,
  mulch: 1,
  song: 0,
  compost: 0,
  prune: 0,
  shovel: 0,
};

export const VIEW_OPTIONS = [
  "landing",
  "mbti-intro",
  "mbti-quiz",
  "mbti-manual",
  "mbti-result",
  "workspace",
  "reward",
];

export const REWARD_POOL = ["water", "sun", "mulch", "song", "compost"];

export const POINTS_PER_STAGE = 4;
export const SEASON = "summer";

export interface AvatarDef {
  id: number;
  name: string;
  price: number;
  requiredXP: number;
  accent: string;
  glow: string;
  bg: string;
  image: string;
}


export const AVATARS: AvatarDef[] = [
  {
    id: 1,
    name: "Rookie",
    price: 0,
    requiredXP: 0,
    accent: "#38bdf8",
    glow: "rgba(56,189,248,.55)",
    bg: "rgba(56,189,248,.08)",
    image: "/avatars/rookie.png",
  },
  {
    id: 2,
    name: "Warrior",
    price: 500,
    requiredXP: 1000,
    accent: "#fb923c",
    glow: "rgba(251,146,60,.55)",
    bg: "rgba(251,146,60,.08)",
    image: "/avatars/warrior.png",
  },
  {
    id: 3,
    name: "Expert",
    price: 1200,
    requiredXP: 2500,
    accent: "#4ade80",        
    glow: "rgba(74,222,128,.55)",
    bg: "rgba(74,222,128,.08)",
    image: "/avatars/expert.png",
  },
  {
    id: 4,
    name: "Epic",
    price: 2500,
    requiredXP: 5000,     
    accent: "#a855f7",
    glow: "rgba(168,85,247,.55)",
    bg: "rgba(168,85,247,.08)",
    image: "/avatars/epic.png",
  },
  {
    id: 5,
    name: "Legend",
    price: 5000,
    requiredXP: 10000,    
    accent: "#fbbf24",
    glow: "rgba(251,191,36,.6)",
    bg: "rgba(251,191,36,.08)",
    image: "/avatars/legend.png",
  },
];

export const INIT_OWNED = [1];
export const INIT_EQUIPPED = 1;
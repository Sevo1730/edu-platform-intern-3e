'use client';

import Link from 'next/link';
import { useDisplay } from '../battle/_components/DisplayProvider';
import Glass from '../battle/_components/Glass';
import Icon from '../battle/_components/Icon';
import SceneBG from '../battle/_components/SceneBG';
import { Mascot } from './Mascot';
import TopNav from './TopNav';

type HudColor = 'cyan' | 'gold' | 'magenta';

const HUD_BORDER: Record<HudColor, string> = {
  cyan: 'border-(--neon-cyan)/50',
  gold: 'border-(--neon-gold)/50',
  magenta: 'border-(--neon-magenta)/50',
};

function LandingHero() {
  const { switchDisplay } = useDisplay();

  return (
    <div className="min-h-screen relative flex flex-col">
      <SceneBG particleCount={48} />
      <TopNav />

      <div className="flex-1 grid place-items-center relative px-16 py-8">
        <div className="text-center max-w-5xl relative z-[2]">
          
          <div className="inline-flex items-center gap-6 mb-4 scale-[2.5] -translate-y-10 [filter:drop-shadow(0_0_30px_rgba(255,79,216,.5))]">
            <Mascot />
          </div>

          <h1 className="font-pixel text-[64px] leading-tight tracking-[.05em]">
            <span className="text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]">
              Compete,
            </span>{' '}
            <span className="text-(--neon-cyan) drop-shadow-[0_0_12px_rgba(94,246,255,0.7)]">
              Learn,
            </span>{' '}
            <span className="text-(--neon-magenta) drop-shadow-[0_0_12px_rgba(255,79,216,0.7)]">
              Win.
            </span>
          </h1>

          <p className="text-lg text-white/70 max-w-xl mx-auto mt-6 mb-8 leading-relaxed">
            Challenge other students, sharpen your edge, and level up.{' '}
            <span className="text-(--neon-magenta)">
              The harder the battle, the sweeter the victory.
            </span>
          </p>

          <div className="flex items-center gap-3 justify-center">
            <Link
              href="/sign-up"
              className="flex items-center gap-2 px-6 py-3 bg-cyan-400 text-black rounded-xl font-bold hover:bg-cyan-300 transition-colors"
            >
              <Icon name="sword" /> Start Game
            </Link>

            <Link
              href="/sign-up"
              className="flex items-center gap-2 px-6 py-3 border border-white/20 text-white rounded-xl hover:border-white/40 transition-colors"
            >
              <Icon name="users" /> Join Match
            </Link>

            <Link
              href="/sign-in"
              className="flex items-center gap-2 px-6 py-3 border border-white/20 text-white rounded-xl hover:border-white/40 transition-colors"
            >
              <Icon name="spark" /> Solo Play
            </Link>
          </div>
        </div>

        <FloatingHud
          className="top-22 left-14"
          label="LIVE BATTLE"
          title="Quiz Duel · Round 3"
          color="cyan"
          avatar="/avatars/epic.png"
        />

        <FloatingHud
          className="top-28 right-12"
          label="RANK UP"
          title="+50 XP earned"
          color="gold"
          avatar="/avatars/expert.png"
        />

        <FloatingHud
          className="bottom-22 left-20"
          label="COINS"
          title="+120 coins earned"
          color="magenta"
          avatar="/avatars/warrior.png"
        />

        <FloatingHud
          className="bottom-28 right-20"
          label="AVATAR"
          title="Choose your bunny"
          color="cyan"
          avatar="/avatars/rookie.png"
        />

        <FloatingHud
          className="top-[48%] left-24"
          label="POWER"
          title="Unlock new skills"
          color="gold"
          avatar="/avatars/legend.png"
        />
      </div>
    </div>
  );
}

function FloatingHud({
  className,
  label,
  title,
  color,
  avatar,
}: {
  className: string;
  label: string;
  title: string;
  color: HudColor;
  avatar: string;
}) {
  return (
    <Glass
      className={`absolute flex items-center gap-2.5 px-3.5 py-2.5 animate-[bob_3s_ease-in-out_infinite] ${HUD_BORDER[color]} ${className}`}
    >
      <div className="w-8 h-8 rounded-lg overflow-hidden grid place-items-center shrink-0 bg-gradient-to-br from-(--bg-2) to-(--bg-1)">
        <img src={avatar} className="h-7 w-7 object-contain" alt="" />
      </div>

      <div>
        <div className="font-pixel-mini text-[8px] tracking-[.15em] text-(--text-mute)">
          {label}
        </div>
        <div className="text-[13px] font-semibold">{title}</div>
      </div>
    </Glass>
  );
}

export default LandingHero;
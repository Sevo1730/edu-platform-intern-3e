import Link from 'next/link';
import { pixel } from '../logbook/_parts/EyeBrow';

export default function TopNav() {
  return (
    <nav className="relative z-10 flex items-center justify-between px-8 py-4">
      <div className="flex items-center gap-2">
        <img src="/logo.png" className="h-13 w-13" alt="logo" />

        <div className="leading-tight">
            <div className={`${pixel.className} text-[12px] font-bold tracking-wide`}>
                Bunny Brawl
            </div>
            <div className="font-pixel-mini text-[10px] tracking-[.25em] text-(--text-mute)">
                MY LITTLE PONY
            </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/sign-in"
          className="px-5 py-2 rounded-lg border border-white/20 text-white/70 text-sm hover:border-white/40 hover:text-white transition-colors"
        >
          Sign In
        </Link>
        <Link
          href="/sign-up"
          className="px-5 py-2 rounded-lg bg-cyan-400 text-black text-sm font-bold hover:bg-cyan-300 transition-colors"
        >
          Sign Up
        </Link>
      </div>
    </nav>
  );
}
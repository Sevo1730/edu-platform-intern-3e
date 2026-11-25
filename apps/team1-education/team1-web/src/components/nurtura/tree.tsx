/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
// Tree.jsx — premium mascot tree with growth stages + seasons
// Stages: 0=seed, 1=sprout, 2=sapling, 3=tree, 4=blooming, 5=mastery (glowing)
// Seasons: spring, summer, autumn, winter

export function Tree({ stage = 3, season = 'spring', size = 280, animate = true }) {
  // Season palette overrides — more naturalistic autumn mix
  const seasons = {
    spring: { leaf1: '#a8c789', leaf2: '#7d9c6c', leaf3: '#5a7a52', accent: '#e8b89c', glow: 'none' },
    summer: { leaf1: '#7da467', leaf2: '#5a8a4a', leaf3: '#3f6b35', accent: '#d4856b', glow: 'none' },
    autumn: { leaf1: '#e8a04a', leaf2: '#c46a26', leaf3: '#7a3318', accent: '#f3d27a', glow: 'none' },
    winter: { leaf1: '#c4d4d8', leaf2: '#9bb6c0', leaf3: '#6b8893', accent: '#f4ede0', glow: 'drop-shadow(0 0 14px rgba(155,182,192,.7))' },
  };
  const c = seasons[season] || seasons.spring;
  const filter = stage >= 5 ? `drop-shadow(0 6px 18px rgba(70,50,30,.18)) ${c.glow !== 'none' ? c.glow : 'drop-shadow(0 0 22px rgba(216,180,140,.45))'}` : 'drop-shadow(0 6px 18px rgba(70,50,30,.18))';

  return (
    <svg viewBox="0 0 200 240" width={size} height={size * 240 / 200}
         style={{ overflow: 'visible', filter, transition: 'filter .8s' }}>
      <defs>
        {/* leaf gradients - chunky glossy look */}
        <radialGradient id="leafA" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={c.leaf1} stopOpacity="1" />
          <stop offset="60%" stopColor={c.leaf2} />
          <stop offset="100%" stopColor={c.leaf3} />
        </radialGradient>
        <radialGradient id="leafB" cx="40%" cy="25%" r="90%">
          <stop offset="0%" stopColor={c.leaf1} stopOpacity=".95" />
          <stop offset="100%" stopColor={c.leaf3} />
        </radialGradient>
        {/* trunk gradient */}
        <linearGradient id="trunk" x1="0" x2="1">
          <stop offset="0%" stopColor="#4a3a26" />
          <stop offset="50%" stopColor="#7a5d3e" />
          <stop offset="100%" stopColor="#3a2a18" />
        </linearGradient>
        {/* dirt gradient */}
        <radialGradient id="dirt" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#6b5436" />
          <stop offset="100%" stopColor="#3d2e1e" />
        </radialGradient>
        {/* highlight on leaves */}
        <radialGradient id="leafShine" cx="30%" cy="20%" r="40%">
          <stop offset="0%" stopColor="rgba(255,255,255,.45)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>

      {/* dirt mound — slightly different shape based on whether hole is dug */}
      <ellipse cx="100" cy="220" rx="62" ry="14" fill="url(#dirt)" opacity=".95" />
      <ellipse cx="100" cy="218" rx="56" ry="10" fill="#8a6a45" opacity=".5" />

      {/* STAGE -1: bare dirt — nothing here yet */}
      {stage === -1 && (
        <g opacity=".6">
          {/* a few small pebbles to indicate untouched ground */}
          <ellipse cx="86" cy="220" rx="2.4" ry="1.6" fill="#5a4530" />
          <ellipse cx="115" cy="222" rx="2" ry="1.4" fill="#5a4530" />
          <ellipse cx="100" cy="219" rx="1.6" ry="1.2" fill="#3d2e1e" />
          <ellipse cx="74" cy="221" rx="1.8" ry="1.2" fill="#3d2e1e" opacity=".7" />
          <ellipse cx="128" cy="221" rx="1.6" ry="1.2" fill="#3d2e1e" opacity=".7" />
        </g>
      )}

      {/* STAGE 0: hole dug — dark crater ready for seed */}
      {stage === 0 && (
        <g>
          <ellipse cx="100" cy="218" rx="14" ry="6" fill="#1a1208" />
          <ellipse cx="100" cy="217" rx="11" ry="4.5" fill="#2a1d10" />
          <ellipse cx="98" cy="216" rx="3" ry="1.4" fill="#3d2e1e" opacity=".8" />
          {/* dirt pile next to hole */}
          <ellipse cx="74" cy="216" rx="9" ry="4" fill="#5a4530" opacity=".7" />
          <ellipse cx="74" cy="215" rx="6" ry="2.5" fill="#7a5d3e" opacity=".6" />
        </g>
      )}

      {/* tiny grass tufts (only when something is growing) */}
      {stage >= 1 && (
        <g opacity=".7">
          <path d="M 50 218 q 1 -5 0 -9" stroke={c.leaf2} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M 53 219 q 0 -4 1 -7" stroke={c.leaf2} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M 148 218 q 0 -5 1 -8" stroke={c.leaf2} strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </g>
      )}

      {/* STAGE 1: sprout */}
      {stage >= 1 && stage < 2 && (
        <g style={{ animation: animate ? 'leaf-float 4s ease-in-out infinite' : 'none', transformOrigin: '100px 215px' }}>
          <path d="M 100 215 Q 100 200 100 188" stroke="#5a7a52" strokeWidth="3" strokeLinecap="round" fill="none" />
          <ellipse cx="92" cy="190" rx="9" ry="6" fill="url(#leafA)" transform="rotate(-30 92 190)" />
          <ellipse cx="108" cy="186" rx="10" ry="6.5" fill="url(#leafA)" transform="rotate(28 108 186)" />
        </g>
      )}

      {/* STAGE 2: sapling */}
      {stage >= 2 && stage < 3 && (
        <g>
          {/* trunk */}
          <path d="M 96 215 Q 95 195 97 175 Q 99 162 100 152" stroke="url(#trunk)" strokeWidth="8" fill="none" strokeLinecap="round" />
          {/* small canopy clusters */}
          <g style={{ animation: animate ? 'leaf-flutter 5s ease-in-out infinite' : 'none', transformOrigin: '100px 150px' }}>
            <ellipse cx="84" cy="155" rx="20" ry="17" fill="url(#leafA)" />
            <ellipse cx="112" cy="148" rx="22" ry="19" fill="url(#leafB)" />
            <ellipse cx="100" cy="138" rx="18" ry="16" fill="url(#leafA)" />
            <ellipse cx="92" cy="148" rx="14" ry="11" fill="url(#leafShine)" opacity=".7" />
          </g>
        </g>
      )}

      {/* STAGE 3+: full tree */}
      {stage >= 3 && (
        <g>
          {/* trunk - rounded organic */}
          <path d="M 92 218 Q 88 200 92 175 Q 96 152 95 130 Q 94 115 100 105"
                stroke="url(#trunk)" strokeWidth="14" fill="none" strokeLinecap="round" />
          {/* trunk highlight */}
          <path d="M 96 215 Q 94 195 97 170 Q 100 145 100 120"
                stroke="rgba(255,230,190,.18)" strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* branches */}
          <path d="M 95 145 Q 78 138 65 128" stroke="url(#trunk)" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 98 130 Q 118 124 132 118" stroke="url(#trunk)" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 100 110 Q 110 100 120 95" stroke="url(#trunk)" strokeWidth="4" fill="none" strokeLinecap="round" />

          {season === 'winter' ? (
            <g>
              {/* dead winter — bare branching twigs, naturalistic fractal split */}
              <g stroke="#2a1d10" fill="none" strokeLinecap="round">
                {/* primary boughs from existing branch tips */}
                <path d="M 65 128 Q 56 116 46 102 Q 40 92 36 82" strokeWidth="3" />
                <path d="M 132 118 Q 144 106 154 92 Q 160 84 164 74" strokeWidth="3" />
                <path d="M 100 105 Q 102 88 104 70 Q 106 56 108 44" strokeWidth="3.4" />
                <path d="M 100 105 Q 92 92 86 78 Q 82 68 80 56" strokeWidth="3" />
                <path d="M 100 105 Q 110 90 118 76" strokeWidth="2.6" />

                {/* secondary branches */}
                <path d="M 46 102 Q 40 96 32 94" strokeWidth="2" />
                <path d="M 46 102 Q 50 90 48 80" strokeWidth="1.8" />
                <path d="M 36 82 Q 30 76 22 74" strokeWidth="1.6" />
                <path d="M 36 82 Q 38 70 36 60" strokeWidth="1.6" />
                <path d="M 154 92 Q 162 88 170 90" strokeWidth="2" />
                <path d="M 154 92 Q 150 80 154 70" strokeWidth="1.8" />
                <path d="M 164 74 Q 172 70 178 64" strokeWidth="1.6" />
                <path d="M 164 74 Q 162 62 166 52" strokeWidth="1.6" />
                <path d="M 104 70 Q 96 60 88 54" strokeWidth="2" />
                <path d="M 104 70 Q 114 60 122 52" strokeWidth="2" />
                <path d="M 108 44 Q 102 36 96 30" strokeWidth="1.6" />
                <path d="M 108 44 Q 116 36 122 30" strokeWidth="1.6" />
                <path d="M 80 56 Q 72 50 66 44" strokeWidth="1.8" />
                <path d="M 80 56 Q 76 44 78 32" strokeWidth="1.6" />
                <path d="M 118 76 Q 126 68 132 60" strokeWidth="1.8" />

                {/* fine twig tips */}
                <g strokeWidth="1" opacity=".85">
                  <path d="M 32 94 L 26 92" />
                  <path d="M 32 94 L 28 100" />
                  <path d="M 22 74 L 16 72" />
                  <path d="M 22 74 L 18 68" />
                  <path d="M 36 60 L 30 56" />
                  <path d="M 36 60 L 34 52" />
                  <path d="M 48 80 L 44 76" />
                  <path d="M 170 90 L 176 88" />
                  <path d="M 170 90 L 174 96" />
                  <path d="M 178 64 L 184 60" />
                  <path d="M 178 64 L 182 70" />
                  <path d="M 166 52 L 172 48" />
                  <path d="M 166 52 L 168 44" />
                  <path d="M 154 70 L 158 64" />
                  <path d="M 88 54 L 82 48" />
                  <path d="M 88 54 L 84 60" />
                  <path d="M 122 52 L 128 46" />
                  <path d="M 122 52 L 126 58" />
                  <path d="M 96 30 L 92 24" />
                  <path d="M 122 30 L 126 24" />
                  <path d="M 66 44 L 60 40" />
                  <path d="M 78 32 L 74 26" />
                  <path d="M 132 60 L 138 56" />
                </g>
              </g>
              {/* faint moss/lichen patches */}
              <g opacity=".25" fill="#7d9c6c">
                <ellipse cx="100" cy="170" rx="3" ry="2" />
                <ellipse cx="93" cy="195" rx="2.4" ry="1.6" />
              </g>
              {/* fallen brown leaves on ground */}
              <g opacity=".7">
                <path d="M 56 220 Q 52 217 58 216 Q 62 219 56 220 Z" fill="#7a5a3a" />
                <path d="M 138 222 Q 135 219 142 218 Q 144 221 138 222 Z" fill="#5a4530" />
                <path d="M 122 224 Q 118 221 125 220 Q 128 223 122 224 Z" fill="#7a5a3a" />
                <path d="M 70 223 Q 67 220 73 220 Q 75 222 70 223 Z" fill="#5a4530" />
                <path d="M 152 220 Q 149 217 154 217 Q 156 219 152 220 Z" fill="#7a5a3a" />
              </g>
              {/* snow dusting on top of branches */}
              <g fill="#f0f4f6" opacity=".85">
                <ellipse cx="36" cy="81" rx="3.5" ry="1.1" />
                <ellipse cx="22" cy="73" rx="2.6" ry=".9" />
                <ellipse cx="164" cy="73" rx="3.5" ry="1.1" />
                <ellipse cx="178" cy="63" rx="2.6" ry=".9" />
                <ellipse cx="108" cy="43" rx="3" ry="1" />
                <ellipse cx="80" cy="55" rx="2.4" ry=".8" />
                <ellipse cx="118" cy="75" rx="2.4" ry=".8" />
                <ellipse cx="46" cy="101" rx="2.6" ry=".9" />
                <ellipse cx="154" cy="91" rx="2.6" ry=".9" />
              </g>
              {/* light snow on dirt mound */}
              <ellipse cx="100" cy="214" rx="56" ry="4" fill="#f0f4f6" opacity=".7" />
            </g>
          ) : season === 'autumn' ? (
            <g>
              {/* sparser autumn canopy — visible branches with mixed warm leaves */}
              <g style={{ animation: animate ? 'leaf-flutter 7s ease-in-out infinite' : 'none', transformOrigin: '100px 90px' }}>
                {/* base sparse foliage clusters — irregular, smaller */}
                <ellipse cx="68" cy="116" rx="20" ry="16" fill="url(#leafB)" opacity=".88" />
                <ellipse cx="134" cy="106" rx="22" ry="18" fill="url(#leafB)" opacity=".88" />
                <ellipse cx="100" cy="80" rx="26" ry="22" fill="url(#leafA)" opacity=".95" />
                <ellipse cx="82" cy="96" rx="20" ry="16" fill="url(#leafA)" opacity=".9" />
                <ellipse cx="120" cy="90" rx="22" ry="18" fill="url(#leafA)" opacity=".92" />
                <ellipse cx="100" cy="68" rx="18" ry="14" fill="url(#leafB)" opacity=".85" />
                {/* warm color variants — yellows and reds peeking through */}
                <ellipse cx="76" cy="86" rx="10" ry="8" fill="#f3d27a" opacity=".8" />
                <ellipse cx="118" cy="76" rx="9" ry="7" fill="#c44525" opacity=".75" />
                <ellipse cx="92" cy="104" rx="8" ry="6" fill="#e88330" opacity=".82" />
                <ellipse cx="138" cy="112" rx="8" ry="6" fill="#f3d27a" opacity=".8" />
                <ellipse cx="62" cy="106" rx="7" ry="5" fill="#c44525" opacity=".75" />
                {/* gloss highlight */}
                <ellipse cx="92" cy="74" rx="12" ry="7" fill="url(#leafShine)" opacity=".7" />
              </g>
              {/* individual falling/floating leaves */}
              <g style={{ animation: animate ? 'leaf-float 5s ease-in-out infinite' : 'none' }}>
                <path d="M 48 130 Q 44 126 50 124 Q 54 128 48 130 Z" fill="#c44525" opacity=".85" />
                <path d="M 158 138 Q 154 134 160 132 Q 164 136 158 138 Z" fill="#e88330" opacity=".85" />
                <path d="M 30 160 Q 26 156 32 154 Q 36 158 30 160 Z" fill="#f3d27a" opacity=".8" />
                <path d="M 168 168 Q 164 164 170 162 Q 174 166 168 168 Z" fill="#c44525" opacity=".75" />
              </g>
              {/* fallen leaves carpet around dirt */}
              <g opacity=".88">
                <path d="M 50 222 Q 46 218 54 217 Q 58 221 50 222 Z" fill="#c44525" />
                <path d="M 64 224 Q 60 220 68 219 Q 72 223 64 224 Z" fill="#e88330" />
                <path d="M 78 222 Q 74 218 82 217 Q 86 221 78 222 Z" fill="#f3d27a" />
                <path d="M 122 222 Q 118 218 126 217 Q 130 221 122 222 Z" fill="#e88330" />
                <path d="M 138 224 Q 134 220 142 219 Q 146 223 138 224 Z" fill="#c44525" />
                <path d="M 152 222 Q 148 218 156 217 Q 160 221 152 222 Z" fill="#f3d27a" />
                <path d="M 92 224 Q 88 220 96 220 Q 100 223 92 224 Z" fill="#7a3318" />
                <path d="M 108 224 Q 104 220 112 220 Q 116 223 108 224 Z" fill="#c44525" />
              </g>
            </g>
          ) : (
            <g>
              {/* canopy - chunky layered leaves */}
              <g style={{ animation: animate ? 'leaf-flutter 6s ease-in-out infinite' : 'none', transformOrigin: '100px 90px' }}>
                {/* back layer */}
                <ellipse cx="65" cy="118" rx="26" ry="22" fill="url(#leafB)" opacity=".95" />
                <ellipse cx="135" cy="108" rx="28" ry="24" fill="url(#leafB)" opacity=".95" />
                <ellipse cx="100" cy="78" rx="34" ry="30" fill="url(#leafA)" />
                {/* mid layer */}
                <ellipse cx="78" cy="95" rx="28" ry="25" fill="url(#leafA)" />
                <ellipse cx="122" cy="88" rx="30" ry="27" fill="url(#leafA)" />
                <ellipse cx="100" cy="65" rx="26" ry="22" fill="url(#leafB)" />
                {/* front pop */}
                <ellipse cx="92" cy="82" rx="22" ry="18" fill={c.leaf1} opacity=".8" />
                <ellipse cx="115" cy="98" rx="20" ry="16" fill={c.leaf1} opacity=".7" />
                {/* gloss highlights */}
                <ellipse cx="86" cy="72" rx="14" ry="10" fill="url(#leafShine)" opacity=".8" />
                <ellipse cx="124" cy="78" rx="12" ry="8" fill="url(#leafShine)" opacity=".7" />
              </g>

              {/* blooms / fruits at stage 4+ */}
              {stage >= 4 && (
                <g style={{ animation: animate ? 'leaf-float 4s ease-in-out infinite reverse' : 'none', transformOrigin: '100px 90px' }}>
                  <circle cx="72" cy="92" r="3.6" fill={c.accent} />
                  <circle cx="71" cy="91" r="1.2" fill="rgba(255,255,255,.7)" />
                  <circle cx="128" cy="78" r="3.6" fill={c.accent} />
                  <circle cx="127" cy="77" r="1.2" fill="rgba(255,255,255,.7)" />
                  <circle cx="105" cy="55" r="3.2" fill={c.accent} />
                  <circle cx="92" cy="105" r="3" fill={c.accent} />
                  <circle cx="140" cy="98" r="2.8" fill={c.accent} />
                </g>
              )}

              {/* mastery glow particles at stage 5 */}
              {stage >= 5 && (
                <g style={{ animation: animate ? 'leaf-float 3s ease-in-out infinite' : 'none' }}>
                  <circle cx="50" cy="60" r="2" fill="#f4ede0" opacity=".9" />
                  <circle cx="155" cy="50" r="1.5" fill="#f4ede0" opacity=".8" />
                  <circle cx="40" cy="100" r="1.4" fill="#f4ede0" opacity=".7" />
                  <circle cx="165" cy="120" r="2" fill="#f4ede0" opacity=".85" />
                  <circle cx="100" cy="30" r="1.6" fill="#f4ede0" opacity=".9" />
                </g>
              )}
            </g>
          )}
        </g>
      )}
    </svg>
  );
}

// Tiny inline icons used in the growth panel — chunky, friendly
export function GrowthIcon({ kind, size = 28 }) {
  const s = size;
  if (kind === 'mulch') return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
      <ellipse cx="16" cy="22" rx="11" ry="5" fill="#8a6f4a"/>
      <path d="M 8 22 q 2 -3 4 0 q 2 -3 4 0 q 2 -3 4 0 q 2 -3 4 0" stroke="#5a4530" strokeWidth="1.2" fill="none"/>
      <ellipse cx="13" cy="20" rx="1.4" ry=".8" fill="#3d2e1e"/>
      <ellipse cx="19" cy="21" rx="1.4" ry=".8" fill="#3d2e1e"/>
    </svg>
  );
  if (kind === 'song') return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
      <path d="M 12 22 L 12 8 L 22 6 L 22 18" stroke="#7d9c6c" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <ellipse cx="10" cy="22" rx="3" ry="2.2" fill="#7d9c6c"/>
      <ellipse cx="20" cy="18" rx="3" ry="2.2" fill="#7d9c6c"/>
    </svg>
  );
  if (kind === 'compost') return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
      <path d="M 6 14 L 26 14 L 24 26 Q 24 28 22 28 L 10 28 Q 8 28 8 26 Z" fill="#5a7a52"/>
      <ellipse cx="16" cy="13" rx="11" ry="3" fill="#3f6b35"/>
      <circle cx="13" cy="20" r="1.4" fill="#a08862"/>
      <circle cx="19" cy="22" r="1.2" fill="#a08862"/>
      <path d="M 14 17 q 2 -2 4 0" stroke="#a8c789" strokeWidth="1" fill="none"/>
    </svg>
  );
  if (kind === 'prune') return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
      <path d="M 6 6 L 16 16 L 6 26" stroke="#7a5d3e" strokeWidth="2.4" fill="none" strokeLinecap="round"/>
      <path d="M 26 6 L 16 16 L 26 26" stroke="#7a5d3e" strokeWidth="2.4" fill="none" strokeLinecap="round"/>
      <circle cx="16" cy="16" r="2.2" fill="#c9a14d"/>
    </svg>
  );
  switch (kind) {
    case 'seed':
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
          <ellipse cx="16" cy="18" rx="7" ry="9" fill="#6b5436" />
          <ellipse cx="14" cy="14" rx="2.2" ry="2.6" fill="#a08862" />
          <path d="M 16 9 Q 14 5 11 4" stroke="#5a7a52" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
        </svg>
      );
    case 'shovel':
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
          <rect x="14.5" y="3" width="3" height="14" rx="1.5" fill="#7a5d3e" />
          <path d="M 9 17 L 23 17 L 19 28 Q 16 30 13 28 Z" fill="#8a6f4a" stroke="#5a4530" strokeWidth="1"/>
          <path d="M 12 19 L 20 19" stroke="#5a4530" strokeWidth=".8" opacity=".6"/>
        </svg>
      );
    case 'water':
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
          <path d="M 6 14 Q 6 12 8 12 L 22 12 Q 24 12 24 14 L 24 24 Q 24 26 22 26 L 8 26 Q 6 26 6 24 Z" fill="#7da3b0" />
          <path d="M 24 16 L 28 14 L 28 13 Q 26 11 23 12" fill="#7da3b0"/>
          <ellipse cx="14" cy="16" rx="5" ry="2" fill="rgba(255,255,255,.35)" />
          <circle cx="29" cy="13" r="1" fill="#7da3b0"/>
        </svg>
      );
    case 'fertilizer':
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
          <path d="M 8 10 L 24 10 L 23 26 Q 23 28 21 28 L 11 28 Q 9 28 9 26 Z" fill="#c9a14d" />
          <rect x="10" y="7" width="12" height="4" rx="1" fill="#8a6f4a" />
          <circle cx="14" cy="18" r="1.4" fill="#5a4530" opacity=".5"/>
          <circle cx="18" cy="22" r="1.4" fill="#5a4530" opacity=".5"/>
          <circle cx="16" cy="14" r="1.2" fill="#5a4530" opacity=".5"/>
        </svg>
      );
    case 'leaf':
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
          <path d="M 6 24 Q 6 8 24 6 Q 26 18 14 26 Q 10 27 6 24 Z" fill="#7d9c6c"/>
          <path d="M 8 23 Q 16 16 24 8" stroke="#3f6b35" strokeWidth="1.2" fill="none"/>
        </svg>
      );
    case 'sun':
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="6" fill="#e8b89c" />
          {[0,45,90,135,180,225,270,315].map(a => (
            <line key={a} x1="16" y1="6" x2="16" y2="3"
              stroke="#e8b89c" strokeWidth="1.8" strokeLinecap="round"
              transform={`rotate(${a} 16 16)`} />
          ))}
        </svg>
      );
    default: return null;
  }
}

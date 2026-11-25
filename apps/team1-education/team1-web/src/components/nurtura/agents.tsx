/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
// agents.jsx — MBTI agent personalities
// Each agent has a distinct identity, tone, and visual style

export const AGENTS = {
  INTJ: {
    name: 'Sage', type: 'INTJ', title: 'The Architect',
    tone: 'Strategic. Precise. Builds frameworks first, then fills in detail.',
    palette: { bg: '#1f2421', fg: '#e8e2d2', accent: '#7d9c6c', card: '#2a302c' },
    style: 'sharp',
    avatar: 'angular',
    greeting: 'Let\'s map the structure of this problem before we touch a number.',
    method: ['Identify the underlying form', 'Construct a precise framework', 'Execute with minimum noise', 'Verify against first principles'],
    voice: { hello: 'Begin.', step: 'Next.', solve: 'Solution follows from structure.' },
  },
  ENFP: {
    name: 'Wren', type: 'ENFP', title: 'The Spark',
    tone: 'Energetic. Curious. Connects math to story, pattern, and possibility.',
    palette: { bg: '#fbf3e8', fg: '#3d2e1e', accent: '#d4856b', card: '#fff8ec' },
    style: 'playful',
    avatar: 'rounded',
    greeting: 'Ooh — interesting one! Let me show you why this is actually beautiful.',
    method: ['Notice what the problem is really asking', 'Find a story that fits', 'Try a path — adjust as we learn', 'Celebrate the pattern we found'],
    voice: { hello: 'Hi friend!', step: 'And then —', solve: 'And there it is, see the pattern?' },
  },
  ISTP: {
    name: 'Hollow', type: 'ISTP', title: 'The Builder',
    tone: 'Practical. Hands-on. Strips a problem down to mechanics that work.',
    palette: { bg: '#e8e6df', fg: '#2a261f', accent: '#7da3b0', card: '#f3f0e8' },
    style: 'engineered',
    avatar: 'modular',
    greeting: 'Show me the parts. We\'ll find the lever.',
    method: ['Take apart the moving pieces', 'Test which one matters', 'Apply the cleanest tool', 'Confirm it holds'],
    voice: { hello: 'OK.', step: 'Apply:', solve: 'That\'s the answer. It checks out.' },
  },
  INFJ: {
    name: 'Lumen', type: 'INFJ', title: 'The Guide',
    tone: 'Calm. Reflective. Walks beside you, asking questions that open insight.',
    palette: { bg: '#ede7e2', fg: '#3a2e2a', accent: '#b8a4c9', card: '#f6f0eb' },
    style: 'glowing',
    avatar: 'soft',
    greeting: 'Take a breath. We\'ll find what the problem is really asking together.',
    method: ['Sit with the question — what does it want?', 'Notice the shape of what\'s known', 'Let the path emerge gently', 'Reflect on what changed in you'],
    voice: { hello: 'Welcome back.', step: 'Now, gently —', solve: 'See? It was always there, waiting.' },
  },
};

// Avatar — abstract organic mark per agent style
export function AgentAvatar({ agent, size = 64, animate = true }) {
  const a = AGENTS[agent] || AGENTS.INFJ;
  const { bg, accent, fg } = a.palette;
  return (
    <div style={{
      width: size, height: size, borderRadius: a.style === 'sharp' ? '14% 38% 14% 38%' : '50%',
      background: `radial-gradient(circle at 35% 30%, ${accent}55, ${bg})`,
      border: `1px solid ${fg}22`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
      animation: animate ? 'leaf-float 5s ease-in-out infinite' : 'none',
      boxShadow: a.style === 'glowing' ? `0 0 24px ${accent}66, inset 0 0 18px ${accent}22` : '0 4px 16px rgba(0,0,0,.12)',
      position: 'relative', overflow: 'hidden',
    }}>
      <svg viewBox="0 0 64 64" width={size * 0.7} height={size * 0.7}>
        {a.style === 'sharp' && (
          <g>
            <path d="M 12 50 L 32 14 L 52 50 Z" fill={accent} opacity=".85"/>
            <path d="M 22 50 L 32 30 L 42 50 Z" fill={fg} opacity=".7"/>
          </g>
        )}
        {a.style === 'playful' && (
          <g>
            <circle cx="22" cy="28" r="11" fill={accent} opacity=".9"/>
            <circle cx="40" cy="36" r="13" fill={fg} opacity=".55"/>
            <circle cx="32" cy="22" r="6" fill="#fff" opacity=".5"/>
          </g>
        )}
        {a.style === 'engineered' && (
          <g>
            <rect x="14" y="14" width="36" height="36" rx="3" fill="none" stroke={fg} strokeWidth="1.5" opacity=".7"/>
            <rect x="22" y="22" width="20" height="20" fill={accent} opacity=".85"/>
            <line x1="32" y1="14" x2="32" y2="50" stroke={fg} strokeWidth=".8" opacity=".5"/>
          </g>
        )}
        {a.style === 'glowing' && (
          <g>
            <circle cx="32" cy="32" r="14" fill={accent} opacity=".4"/>
            <circle cx="32" cy="32" r="9" fill={accent} opacity=".7"/>
            <circle cx="29" cy="28" r="3" fill="#fff" opacity=".6"/>
          </g>
        )}
      </svg>
    </div>
  );
}

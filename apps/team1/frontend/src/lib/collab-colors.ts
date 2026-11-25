type CollaboratorColor = {
  className: string;
  hex: string;
};

const COLLABORATOR_COLORS: CollaboratorColor[] = [
  { className: 'bg-orange-500', hex: '#f97316' },
  { className: 'bg-teal-500', hex: '#14b8a6' },
  { className: 'bg-blue-500', hex: '#3b82f6' },
  { className: 'bg-purple-500', hex: '#a855f7' },
  { className: 'bg-pink-500', hex: '#ec4899' },
  { className: 'bg-yellow-500', hex: '#eab308' },
];

function hashSeed(seed: string) {
  let hash = 0;

  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }

  return hash;
}

export function getCollaboratorColor(seed: string | null | undefined) {
  const normalizedSeed = seed?.trim() || 'anonymous-user';

  return COLLABORATOR_COLORS[hashSeed(normalizedSeed) % COLLABORATOR_COLORS.length];
}

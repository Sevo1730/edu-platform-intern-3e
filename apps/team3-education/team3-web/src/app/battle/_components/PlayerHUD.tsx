import Icon from './Icon';

type Props = {
  side: 'left' | 'right';
  name: string;
  handle: string;
  level: number;
  score: number;
  color: string;
  avatar: {
    hair: string;
    hairColor: string;
    outfit: string;
    outfitColor: string;
    accessory: string;
    effect?: string;
  };
};

function PlayerHUD({ side, name, handle, level, score, color, avatar }: Props) {
  return (
    <div
      className={`flex items-center gap-3 ${
        side === 'right' ? 'flex-row-reverse text-right' : ''
      }`}
    >
      <div className="w-12 h-12 rounded-xl bg-white/5 grid place-items-center">
        <Icon name="user" />
      </div>

      <div>
        <div className="font-bold">{name}</div>
        <div className="text-sm opacity-60">@{handle}</div>
        <div className="text-xs mt-1">Lv {level}</div>
      </div>

      <div className="ml-auto text-lg font-bold">{score}</div>
    </div>
  );
}

export default PlayerHUD;

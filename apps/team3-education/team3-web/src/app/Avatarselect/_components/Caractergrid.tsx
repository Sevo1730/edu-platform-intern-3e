type Props = {
  character: any;
  selected?: boolean;
  onClick?: () => void;
  big?: boolean;
};

export default function CharacterCard({
  character,
  selected,
  onClick,
  big,
}: Props) {
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-2xl transition-all duration-300
      ${big ? "w-40 h-40" : "w-40 h-40"}
      ${selected ? "scale-110" : "opacity-70 hover:opacity-100"}
      `}
      style={{
        background: "rgba(255,255,255,0.05)",
        border: selected
          ? `2px solid ${character.color}`
          : "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <div className="flex flex-col items-center justify-center h-full">
        <div
          className="w-10 h-10 mb-2 rounded"
          style={{ background: character.color }}
        />
        <span className="text-xs">{character.name}</span>
      </div>
    </div>
  );
}
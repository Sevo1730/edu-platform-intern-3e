type Props = {
  characters: any[];
  selected: number;
};

export default function RankSelector({ characters, selected }: Props) {
  return (
    <div className="flex gap-3 mt-8">
      {characters.map((c, i) => (
        <div key={c.id} className="flex items-center gap-2">
          <span
            className={`text-xs ${
              selected === c.id ? "text-white" : "text-gray-500"
            }`}
          >
            {c.rank}
          </span>

          {i < characters.length - 1 && (
            <div className="w-6 h-[1px] bg-gray-700" />
          )}
        </div>
      ))}
    </div>
  );
}
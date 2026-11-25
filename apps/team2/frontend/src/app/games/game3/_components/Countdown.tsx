interface Props { count: number; }

export default function Countdown({ count }: Props) {
  return (
    <div className="h-[480px] flex flex-col items-center justify-center gap-5 bg-[#1a1a2e]">
      <div className="text-[#2a2a3a] text-[7px] tracking-[3px]">БҮГД БЭЛЭН</div>
      <div className="text-[#f39c12] text-[80px] leading-none">{count}</div>
      <div className="text-[#2a2a3a] text-[7px] tracking-[2px]">ЭХЛЭХЭД БЭЛД...</div>
    </div>
  );
}

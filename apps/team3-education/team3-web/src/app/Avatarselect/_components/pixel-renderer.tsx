"use client";

interface PixelProps {
  grid: (string | null)[][];
  cellPx: number;
}

export function PixelRenderer({ grid, cellPx }: PixelProps) {
  const cols = grid[0]?.length ?? 8;
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, ${cellPx}px)`,
        imageRendering: "pixelated",
      }}
    >
      {grid.flat().map((color, i) => (
        <div
          key={i}
          style={{
            width: cellPx,
            height: cellPx,
            background: color ?? "transparent",
          }}
        />
      ))}
    </div>
  );
}
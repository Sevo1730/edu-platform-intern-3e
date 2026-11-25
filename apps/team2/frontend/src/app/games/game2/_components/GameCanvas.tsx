'use client';

import { forwardRef } from 'react';

export const GameCanvas = forwardRef<HTMLCanvasElement>(function GameCanvas(
  _props,
  ref
) {
  return (
    <canvas
      ref={ref}
      style={{ display: 'block', imageRendering: 'pixelated' }}
    />
  );
});

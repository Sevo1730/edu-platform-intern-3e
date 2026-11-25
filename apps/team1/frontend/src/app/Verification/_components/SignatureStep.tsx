'use client';

import { useRef, useState } from 'react';

interface Props {
  onComplete: (dataUrl: string) => void;
  onBack: () => void;
}

export default function SignatureStep({ onComplete, onBack }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSig, setHasSig] = useState(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  const getPos = (
    e: React.MouseEvent | React.TouchEvent,
    canvas: HTMLCanvasElement,
  ) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ('touches' in e) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      };
    }
    return {
      x: ((e as React.MouseEvent).clientX - rect.left) * scaleX,
      y: ((e as React.MouseEvent).clientY - rect.top) * scaleY,
    };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!canvasRef.current) return;
    e.preventDefault();
    setIsDrawing(true);
    lastPos.current = getPos(e, canvasRef.current);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !canvasRef.current || !lastPos.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e, canvasRef.current);
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = '#134e4a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    lastPos.current = pos;
    setHasSig(true);
  };

  const stopDraw = () => setIsDrawing(false);

  const clear = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    setHasSig(false);
  };

  const handleComplete = () => {
    if (!canvasRef.current) return;
    onComplete(canvasRef.current.toDataURL('image/png'));
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
          Гарын үсэг
        </h2>
        <p className="text-gray-500 mt-1.5 text-sm leading-relaxed">
          Доорх хэсэгт гарын үсгээ зурна уу. Энэ нь гэрээнд хуулийн хүчин
          төгөлдөр болно.
        </p>
      </div>

      {/* Signature pad */}
      <div
        className="relative rounded-2xl overflow-hidden border-2 transition-colors duration-200"
        style={{
          borderColor: hasSig ? '#0d9488' : '#e5e7eb',
          background: 'linear-gradient(to bottom, #fafffe, #f0fdfa)',
          boxShadow: hasSig
            ? '0 0 0 3px rgba(13,148,136,0.12)'
            : 'inset 0 2px 8px rgba(0,0,0,0.04)',
        }}
      >
        <canvas
          ref={canvasRef}
          width={560}
          height={220}
          className="w-full touch-none"
          style={{ cursor: 'crosshair', display: 'block' }}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />

        {/* Placeholder */}
        {!hasSig && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
            <p className="text-gray-300 text-base">Энд гарын үсгээ зурна уу</p>
          </div>
        )}

        {/* Baseline */}
        <div className="absolute bottom-10 left-8 right-8 flex items-center gap-2 pointer-events-none">
          <div className="h-px flex-1 bg-gray-200" />
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#d1d5db"
            strokeWidth="1.5"
          >
            <path d="M12 19l7-7 3 3-7 7-3-3z" />
            <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
            <path d="M2 2l7.586 7.586" />
            <circle cx="11" cy="11" r="2" />
          </svg>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between -mt-2">
        <p className="text-sm text-gray-400">
          {hasSig ? (
            <span className="text-teal-600 font-medium flex items-center gap-1.5">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Гарын үсэг зурагдлаа
            </span>
          ) : (
            'Хуруу эсвэл мышийгаа ашиглана уу'
          )}
        </p>
        <button
          className="text-sm text-gray-400 hover:text-red-400 transition-colors flex items-center gap-1.5 font-medium"
          onClick={clear}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
          </svg>
          Арилгах
        </button>
      </div>

      <div className="flex gap-3">
        <button
          className="flex-1 py-3.5 rounded-2xl text-sm font-semibold border-2 border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all"
          onClick={onBack}
        >
          ← Буцах
        </button>
        <button
          disabled={!hasSig}
          className="flex-1 py-4 rounded-2xl text-base font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]"
          style={{
            background: hasSig
              ? 'linear-gradient(135deg, #0d9488, #0f766e)'
              : '#e5e7eb',
          }}
          onClick={handleComplete}
        >
          Баталгаажуулах →
        </button>
      </div>
    </div>
  );
}

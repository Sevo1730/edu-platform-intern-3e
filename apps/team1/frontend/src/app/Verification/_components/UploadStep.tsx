'use client';

import { useRef } from 'react';

interface UploadedFile {
  file: File;
  preview: string;
}

interface Props {
  idFront: UploadedFile | null;
  idBack: UploadedFile | null;
  onFrontChange: (f: UploadedFile | null) => void;
  onBackChange: (f: UploadedFile | null) => void;
  onNext: () => void;
}

// SVG: Урд талын иргэний үнэмлэхийн illustration
function IDFrontIllustration() {
  return (
    <svg
      viewBox="0 0 220 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      <rect width="220" height="140" rx="10" fill="#0f766e" />
      <rect x="0" y="0" width="220" height="40" rx="10" fill="#0d9488" />
      <rect x="0" y="30" width="220" height="10" fill="#0d9488" />
      <text
        x="110"
        y="22"
        textAnchor="middle"
        fill="white"
        fontSize="10"
        fontWeight="bold"
        fontFamily="sans-serif"
        letterSpacing="2"
      >
        ИРГЭНИЙ ҮНЭМЛЭХ
      </text>
      {/* Photo box */}
      <rect
        x="14"
        y="50"
        width="46"
        height="58"
        rx="4"
        fill="#0f766e"
        stroke="white"
        strokeWidth="1.5"
      />
      {/* Person silhouette */}
      <circle cx="37" cy="70" r="10" fill="#5eead4" />
      <ellipse cx="37" cy="92" rx="14" ry="10" fill="#5eead4" />
      {/* Lines */}
      <rect
        x="72"
        y="54"
        width="70"
        height="6"
        rx="3"
        fill="#5eead4"
        opacity="0.7"
      />
      <rect
        x="72"
        y="66"
        width="55"
        height="5"
        rx="2.5"
        fill="#99f6e4"
        opacity="0.5"
      />
      <rect
        x="72"
        y="77"
        width="60"
        height="5"
        rx="2.5"
        fill="#99f6e4"
        opacity="0.5"
      />
      <rect
        x="72"
        y="88"
        width="50"
        height="5"
        rx="2.5"
        fill="#99f6e4"
        opacity="0.5"
      />
      {/* Small flag/emblem box */}
      <rect
        x="164"
        y="54"
        width="42"
        height="28"
        rx="4"
        fill="#0d9488"
        stroke="#5eead4"
        strokeWidth="1"
      />
      {/* Barcode bottom */}
      {[
        0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 68, 72,
        76, 80, 84, 88, 92, 96, 100, 104, 108, 112, 116, 120, 124,
      ].map((x, i) => (
        <rect
          key={i}
          x={14 + x}
          y="120"
          width={i % 3 === 0 ? 2 : 1}
          height="12"
          fill="#5eead4"
          opacity="0.6"
        />
      ))}
    </svg>
  );
}

// SVG: Ард талын illustration
function IDBackIllustration() {
  return (
    <svg
      viewBox="0 0 220 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      <rect width="220" height="140" rx="10" fill="#0f766e" />
      {/* Magnetic stripe */}
      <rect x="0" y="18" width="220" height="28" fill="#134e4a" />
      {/* Barcode area */}
      <rect x="14" y="58" width="130" height="50" rx="4" fill="#0d9488" />
      {[
        0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85,
        90, 95, 100, 105, 110, 115, 120,
      ].map((x, i) => (
        <rect
          key={i}
          x={20 + x}
          y="63"
          width={i % 4 === 0 ? 3 : i % 3 === 0 ? 2 : 1}
          height="40"
          fill="#5eead4"
          opacity="0.8"
        />
      ))}
      {/* Chip */}
      <rect
        x="158"
        y="60"
        width="48"
        height="34"
        rx="4"
        fill="#ccfbf1"
        opacity="0.15"
        stroke="#5eead4"
        strokeWidth="1.5"
      />
      <rect
        x="163"
        y="65"
        width="38"
        height="24"
        rx="2"
        fill="none"
        stroke="#5eead4"
        strokeWidth="1"
      />
      <line
        x1="182"
        y1="65"
        x2="182"
        y2="89"
        stroke="#5eead4"
        strokeWidth="0.8"
      />
      <line
        x1="163"
        y1="77"
        x2="201"
        y2="77"
        stroke="#5eead4"
        strokeWidth="0.8"
      />
      {/* Lines */}
      <rect
        x="14"
        y="116"
        width="120"
        height="4"
        rx="2"
        fill="#5eead4"
        opacity="0.4"
      />
      <rect
        x="14"
        y="125"
        width="80"
        height="4"
        rx="2"
        fill="#5eead4"
        opacity="0.3"
      />
    </svg>
  );
}

// Scan corner frame SVG
function ScanFrame({ active }: { active: boolean }) {
  const color = active ? '#0d9488' : '#94a3b8';
  const size = 20;
  const stroke = 2.5;
  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ pointerEvents: 'none' }}
    >
      {/* Top-left */}
      <path
        d={`M 4 ${4 + size} L 4 4 L ${4 + size} 4`}
        stroke={color}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
      />
      {/* Top-right */}
      <path
        d={`M ${96 - size} 4 L 96 4 L 96 ${4 + size}`}
        stroke={color}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
      />
      {/* Bottom-left */}
      <path
        d={`M 4 ${96 - size} L 4 96 L ${4 + size} 96`}
        stroke={color}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
      />
      {/* Bottom-right */}
      <path
        d={`M ${96 - size} 96 L 96 96 L 96 ${96 - size}`}
        stroke={color}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IDCardSlot({
  label,
  side,
  value,
  onChange,
}: {
  label: string;
  side: 'front' | 'back';
  value: UploadedFile | null;
  onChange: (f: UploadedFile | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-semibold text-gray-700">{label}</span>

      {/* Card area */}
      <div
        className="relative rounded-2xl overflow-hidden bg-gray-50 border border-gray-100"
        style={{ aspectRatio: '16/10' }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            onChange({ file, preview: URL.createObjectURL(file) });
          }}
        />

        {value ? (
          <img
            src={value.preview}
            alt={label}
            className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-6">
            {side === 'front' ? (
              <IDFrontIllustration />
            ) : (
              <IDBackIllustration />
            )}
          </div>
        )}

        {/* Scan corners — always visible */}
        <ScanFrame active={!!value} />
      </div>

      {/* File info + actions */}
      <div className="flex items-center justify-between px-3 py-2.5 bg-gray-50 border border-gray-100 rounded-xl">
        <span className="text-sm text-gray-600 font-medium truncate max-w-[120px]">
          {value
            ? value.file.name.slice(0, 12) +
              (value.file.name.length > 12 ? '...' : '')
            : 'Файл сонгоогүй'}
        </span>
        <div className="flex items-center gap-3 shrink-0">
          <button
            className="text-sm font-semibold text-teal-600 hover:text-teal-700 transition-colors"
            onClick={() => inputRef.current?.click()}
          >
            {value ? 'Солих' : 'Нэмэх'}
          </button>
          {value && (
            <button
              className="text-sm font-semibold text-red-400 hover:text-red-500 transition-colors"
              onClick={() => onChange(null)}
            >
              Устгах
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function UploadStep({
  idFront,
  idBack,
  onFrontChange,
  onBackChange,
  onNext,
}: Props) {
  const ready = !!idFront && !!idBack;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
          Иргэний үнэмлэх
        </h2>
        <p className="text-gray-500 mt-1.5 text-sm leading-relaxed">
          Үнэмлэхийн <span className="font-semibold text-gray-700">урд</span>{' '}
          болон <span className="font-semibold text-gray-700">ард</span> талыг
          тод, гэрэлтэй орчинд авсан зурагаар оруулна уу
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <IDCardSlot
          label="Урд тал"
          side="front"
          value={idFront}
          onChange={onFrontChange}
        />
        <IDCardSlot
          label="Ард тал"
          side="back"
          value={idBack}
          onChange={onBackChange}
        />
      </div>

      {ready && (
        <div className="flex items-center gap-3 px-4 py-3.5 bg-teal-50 border border-teal-200 rounded-2xl">
          <div className="w-6 h-6 rounded-full bg-teal-500 flex items-center justify-center shrink-0">
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="3.5"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <p className="text-sm text-teal-700 font-medium">
            Хоёр зураг амжилттай оруулагдлаа
          </p>
        </div>
      )}

      <button
        onClick={onNext}
        disabled={!ready}
        className="w-full py-4 rounded-2xl text-base font-semibold text-white transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]"
        style={{
          background: ready
            ? 'linear-gradient(135deg, #0d9488, #0f766e)'
            : '#e5e7eb',
        }}
      >
        Селфи авах руу үргэлжлүүлэх →
      </button>
    </div>
  );
}

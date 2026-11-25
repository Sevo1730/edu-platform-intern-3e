'use client';

import { useRef, useState, useEffect } from 'react';

interface Props {
  selfie: string | null;
  onSelfieChange: (s: string | null) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function SelfieStep({
  selfie,
  onSelfieChange,
  onNext,
  onBack,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 1280, height: 720 },
      });
      streamRef.current = stream;
      setCameraActive(true);
    } catch (err) {
      alert('Камер нээхэд алдаа гарлаа. Browser permission шалгана уу.');
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraActive]);

  const capture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const w = video.videoWidth || 640;
    const h = video.videoHeight || 480;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, w, h);
    setFlash(true);
    setTimeout(() => setFlash(false), 400);
    onSelfieChange(canvas.toDataURL('image/jpeg', 0.9));
    stopCamera();
  };

  const startCountdown = () => setCountdown(3);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      setCountdown(null);
      capture();
      return;
    }
    const t = setTimeout(
      () => setCountdown((c) => (c !== null ? c - 1 : null)),
      1000,
    );
    return () => clearTimeout(t);
  }, [countdown]);

  useEffect(() => () => stopCamera(), []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
          Өөрийн зураг авах
        </h2>
        <p className="text-gray-400 mt-1 text-sm leading-relaxed">
          Нүүрийг oval дотор байрлуулаад товч дарна уу
        </p>
      </div>

      {/* Viewport */}
      <div
        className="relative rounded-3xl overflow-hidden bg-gray-950 w-full shadow-2xl"
        style={{ aspectRatio: '4/3' }}
      >
        {selfie ? (
          <>
            <img
              src={selfie}
              alt="selfie"
              className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Flash effect */}
            {flash && (
              <div className="absolute inset-0 bg-white animate-ping opacity-80" />
            )}
            {/* Success overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-0 right-0 flex justify-center">
              <div
                className="flex items-center gap-2.5 px-5 py-2.5 rounded-full text-white text-sm font-semibold shadow-xl"
                style={{
                  background: 'linear-gradient(135deg, #0d9488, #0f766e)',
                }}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="3"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Зураг амжилттай авагдлаа
              </div>
            </div>
          </>
        ) : cameraActive ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 w-full h-full object-cover"
              style={{ transform: 'scaleX(-1)' }}
            />

            {/* Dark overlay outside oval */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div
                className="rounded-full"
                style={{
                  width: '54%',
                  height: '76%',
                  boxShadow: '0 0 0 9999px rgba(0,0,0,0.45)',
                  border:
                    countdown !== null
                      ? '3px solid #f59e0b'
                      : '3px solid #2dd4bf',
                  transition: 'border-color 0.3s',
                }}
              />
            </div>

            {/* Scan corner brackets */}
            {[
              { top: '10%', left: '21%', rotate: '0deg' },
              { top: '10%', right: '21%', rotate: '90deg' },
              { bottom: '10%', left: '21%', rotate: '270deg' },
              { bottom: '10%', right: '21%', rotate: '180deg' },
            ].map((pos, i) => (
              <div
                key={i}
                className="absolute pointer-events-none"
                style={{ ...pos, width: 22, height: 22 }}
              >
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                  <path
                    d="M 0 14 L 0 0 L 14 0"
                    stroke="#2dd4bf"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                    style={{
                      transform: `rotate(${pos.rotate})`,
                      transformOrigin: 'center',
                    }}
                  />
                </svg>
              </div>
            ))}

            {/* Countdown */}
            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span
                  className="font-black text-white drop-shadow-2xl"
                  style={{
                    fontSize: 100,
                    lineHeight: 1,
                    textShadow: '0 4px 24px rgba(0,0,0,0.6)',
                    opacity: 0.95,
                  }}
                >
                  {countdown}
                </span>
              </div>
            )}

            {/* Guide text */}
            <div className="absolute bottom-5 left-0 right-0 flex justify-center pointer-events-none">
              <div className="px-4 py-2 rounded-full bg-black/40 backdrop-blur-sm">
                <p className="text-white/80 text-xs font-medium tracking-wide">
                  {countdown !== null
                    ? `${countdown} секундын дараа авна...`
                    : 'Нүүрээ дотор байрлуулна уу'}
                </p>
              </div>
            </div>
          </>
        ) : (
          /* Idle state */
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-5">
            {/* Animated camera icon */}
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-white/8 flex items-center justify-center">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="rgba(255,255,255,0.4)"
                  strokeWidth="1.5"
                >
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              </div>
              <div className="absolute inset-0 rounded-full border border-white/10 animate-ping" />
            </div>
            <p className="text-white/40 text-sm">Камер нээхийн тулд дарна уу</p>
          </div>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />

      {/* Buttons */}
      <div className="flex gap-3">
        {!cameraActive && !selfie && (
          <>
            <button
              className="flex-1 py-3.5 rounded-2xl text-sm font-semibold border-2 border-gray-100 text-gray-500 hover:bg-gray-50 hover:border-gray-200 transition-all active:scale-[0.97]"
              onClick={onBack}
            >
              ← Буцах
            </button>
            <button
              className="flex-1 py-4 rounded-2xl text-sm font-bold text-white transition-all active:scale-[0.97] flex items-center justify-center gap-2 shadow-lg shadow-teal-900/20"
              style={{
                background: 'linear-gradient(135deg, #0d9488, #0f766e)',
              }}
              onClick={startCamera}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2"
              >
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              Камер нээх
            </button>
          </>
        )}

        {cameraActive && !selfie && (
          <button
            className="w-full py-4 rounded-2xl text-base font-bold text-white transition-all active:scale-[0.97] flex items-center justify-center gap-2.5 shadow-lg shadow-teal-900/20 disabled:opacity-60"
            style={{
              background:
                countdown !== null
                  ? '#6b7280'
                  : 'linear-gradient(135deg, #0d9488, #0f766e)',
            }}
            onClick={startCountdown}
            disabled={countdown !== null}
          >
            {countdown !== null ? (
              <span className="text-base font-bold">
                {countdown} секундын дараа авна...
              </span>
            ) : (
              <>
                <div className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-white" />
                </div>
                Зураг авах
              </>
            )}
          </button>
        )}

        {selfie && (
          <>
            <button
              className="flex-1 py-3.5 rounded-2xl text-sm font-semibold border-2 border-gray-100 text-gray-500 hover:bg-gray-50 hover:border-gray-200 transition-all active:scale-[0.97]"
              onClick={() => {
                onSelfieChange(null);
                startCamera();
              }}
            >
              Дахин авах
            </button>
            <button
              className="flex-1 py-4 rounded-2xl text-sm font-bold text-white transition-all active:scale-[0.97] shadow-lg shadow-teal-900/20"
              style={{
                background: 'linear-gradient(135deg, #0d9488, #0f766e)',
              }}
              onClick={onNext}
            >
              Шалгах →
            </button>
          </>
        )}
      </div>
    </div>
  );
}

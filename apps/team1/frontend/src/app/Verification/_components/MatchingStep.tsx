'use client';

import { useEffect, useState } from 'react';

const LUXAND_TOKEN = process.env.NEXT_PUBLIC_LUXAND_TOKEN!;

interface Props {
  idFrontPreview: string | null;
  idFrontFile: File | null;
  selfie: string | null;
  onMatchResult: (result: 'matched' | 'failed') => void;
  onNext: () => void;
  onRetry: () => void;
}

type Phase = 'liveness' | 'matching';

function dataURLtoFile(dataUrl: string, filename: string): File {
  const arr = dataUrl.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] ?? 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);

  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }

  return new File([u8arr], filename, { type: mime });
}

async function checkLiveness(selfieFile: File): Promise<number> {
  const headers = new Headers();
  headers.append('token', LUXAND_TOKEN);

  const formData = new FormData();
  formData.append('photo', selfieFile, 'selfie.jpg');

  const res = await fetch('https://api.luxand.cloud/photo/liveness', {
    method: 'POST',
    headers,
    body: formData,
  });

  const data = await res.json();
  return data.result === 'real' ? data.score ?? 0 : 0;
}

async function checkFaceMatch(idFile: File, selfieFile: File): Promise<number> {
  const headers = new Headers();
  headers.append('token', LUXAND_TOKEN);

  const formData = new FormData();
  formData.append('threshold', '0.8');
  formData.append('face1', idFile, 'id.jpg');
  formData.append('face2', selfieFile, 'selfie.jpg');

  const res = await fetch('https://api.luxand.cloud/photo/similarity', {
    method: 'POST',
    headers,
    body: formData,
  });

  const data = await res.json();
  return data.similarity ?? 0;
}

export default function MatchingStep({
  idFrontPreview,
  idFrontFile,
  selfie,
  onMatchResult,
  onNext,
  onRetry,
}: Props) {
  const [phase, setPhase] = useState<Phase>('liveness');
  const [progress, setProgress] = useState(0);
  const [livenessScore, setLivenessScore] = useState<number | null>(null);
  const [matchScore, setMatchScore] = useState<number | null>(null);
  const [status, setStatus] = useState<'loading' | 'matched' | 'failed' | null>(
    null,
  );
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!selfie || !idFrontFile) return;

    const run = async () => {
      try {
        setStatus('loading');
        setPhase('liveness');
        setProgress(10);

        const selfieFile = dataURLtoFile(selfie, 'selfie.jpg');
        const liveScore = await checkLiveness(selfieFile);

        setLivenessScore(liveScore);
        setProgress(50);

        if (liveScore < 0.5) {
          setErrorMsg(
            'Жинхэнэ хүн илрүүлэгдсэнгүй. Камерын өмнө өөрөө байрлаад дахин оролдоно уу.',
          );
          setStatus('failed');
          onMatchResult('failed');
          return;
        }

        setPhase('matching');
        setProgress(65);

        const similarity = await checkFaceMatch(idFrontFile, selfieFile);
        setMatchScore(similarity);
        setProgress(100);

        if (similarity >= 0.5) {
          setStatus('matched');
          onMatchResult('matched');
        } else {
          setErrorMsg('Таны нүүр үнэмлэхтэй таарсангүй.');
          setStatus('failed');
          onMatchResult('failed');
        }
      } catch (error) {
        console.error(error);
        setErrorMsg('Шалгалтын API-д алдаа гарлаа. Дахин оролдоно уу.');
        setStatus('failed');
        onMatchResult('failed');
      }
    };

    void run();
  }, [idFrontFile, onMatchResult, selfie]);

  return (
    <div className="flex flex-col items-center gap-6 py-6">
      <div className="w-full max-w-md rounded-full bg-gray-200 h-2">
        <div
          className="h-2 rounded-full bg-teal-500 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="font-semibold text-gray-700 text-center">
        {status === 'loading' && phase === 'liveness'
          ? 'Жинхэнэ хүн эсэхийг шалгаж байна...'
          : null}
        {status === 'loading' && phase === 'matching'
          ? 'Үнэмлэхтэй таарч байгаа эсэхийг шалгаж байна...'
          : null}
        {status === 'matched' ? 'Таны нүүр үнэмлэхтэй таарлаа!' : null}
        {status === 'failed' ? 'Шалгалт амжилтгүй боллоо.' : null}
      </p>

      {status === 'loading' ? (
        <div className="grid w-full max-w-md grid-cols-2 gap-3">
          <div className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-3">
            <p className="text-xs font-semibold text-gray-700">Liveness</p>
            <p className="mt-1 text-[11px] text-gray-500">
              {livenessScore !== null
                ? `${Math.round(livenessScore * 100)}%`
                : 'Шалгаж байна...'}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-3">
            <p className="text-xs font-semibold text-gray-700">Face match</p>
            <p className="mt-1 text-[11px] text-gray-500">
              {matchScore !== null
                ? `${Math.round(matchScore * 100)}%`
                : phase === 'matching'
                  ? 'Шалгаж байна...'
                  : 'Хүлээж байна'}
            </p>
          </div>
        </div>
      ) : null}

      {status === 'matched' && matchScore !== null ? (
        <p className="text-sm text-teal-600">
          Төстэй байдал: {(matchScore * 100).toFixed(0)}%
        </p>
      ) : null}

      {errorMsg ? <p className="text-sm text-red-500">{errorMsg}</p> : null}

      {idFrontPreview && selfie ? (
        <div className="mt-4 flex gap-8">
          <div className="text-center">
            <img
              src={idFrontPreview}
              className="h-24 w-24 rounded-xl border"
              alt="ID"
            />
            <p className="text-xs">Үнэмлэх</p>
          </div>
          <div className="text-center">
            <img
              src={selfie}
              className="h-24 w-24 rounded-xl border border-teal-400"
              alt="Selfie"
            />
            <p className="text-xs">Селфи</p>
          </div>
        </div>
      ) : null}

      {status === 'matched' ? (
        <button
          className="rounded-xl bg-teal-600 px-6 py-3 text-white"
          onClick={onNext}
        >
          Амжилттай, үргэлжлүүлэх
        </button>
      ) : null}

      {status === 'failed' ? (
        <button
          className="rounded-xl bg-gray-600 px-6 py-3 text-white"
          onClick={onRetry}
        >
          Дахин оролдох
        </button>
      ) : null}
    </div>
  );
}

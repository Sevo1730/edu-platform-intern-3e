'use client';

import React, { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Copy,
  Check,
  LoaderCircle,
  RefreshCw,
  Users,
  UserRoundCheck,
} from 'lucide-react';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'outline' | 'accent' | 'ghost';
};

type ContractRoomDetails = {
  id: string;
  name: string;
  category: string;
  joinCode: string;
  joinCodeExpiresAt: string | null;
  joinCodeActive: boolean;
  status: string;
  lastUpdated: string;
  maxParticipants: number;
  canManage: boolean;
  canEdit: boolean;
  canVerify: boolean;
  currentMembership: 'owner' | 'participant' | 'consultant' | 'none';
  officialParticipants: Array<{
    userId: string;
    name: string;
    joinedAt: string;
  }>;
  consultants: Array<{
    userId: string;
    name: string;
    joinedAt: string;
  }>;
  mainParticipantsCount: number;
};

function Button({
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    accent: 'bg-emerald-600 text-white hover:bg-emerald-700',
    outline: 'border border-gray-300 bg-white text-gray-900 hover:bg-gray-50',
    ghost: 'bg-transparent text-gray-900 hover:bg-gray-100',
  };

  return (
    <button
      type={type}
      className={`inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-gray-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 ${props.className ?? ''}`}
    />
  );
}

async function readApiResponse<T>(
  response: Response,
): Promise<T | { error?: string }> {
  const contentType = response.headers.get('content-type') ?? '';

  if (contentType.includes('application/json')) {
    return (await response.json()) as T | { error?: string };
  }

  const text = await response.text();
  return {
    error: text || 'Серверээс ойлгомжгүй хариу ирлээ.',
  };
}

function normalizeJoinCode(value: string) {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
}

function getRemainingTimeParts(expiresAt?: string | null, now = Date.now()) {
  if (!expiresAt) {
    return null;
  }

  const remainingMs = new Date(expiresAt).getTime() - now;
  const clampedMs = Math.max(0, remainingMs);
  const totalSeconds = Math.floor(clampedMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return {
    remainingMs: clampedMs,
    isExpired: remainingMs <= 0,
    label: `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
  };
}

function JoinRoomPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const contractId = searchParams.get('contractId');
  const initialJoinCode = normalizeJoinCode(
    searchParams.get('joinCode') ?? searchParams.get('code') ?? '',
  );

  const [contract, setContract] = useState<ContractRoomDetails | null>(null);
  const [currentJoinCode, setCurrentJoinCode] = useState('');
  const [joinInput, setJoinInput] = useState(initialJoinCode);
  const [joinRole, setJoinRole] = useState<'participant' | 'consultant'>(
    'participant',
  );
  const [loading, setLoading] = useState<boolean>(Boolean(contractId));
  const [joining, setJoining] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [now, setNow] = useState<number>(() => Date.now());
  const expiryLabel = contract?.joinCodeExpiresAt
    ? new Date(contract.joinCodeExpiresAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;
  const countdown = getRemainingTimeParts(contract?.joinCodeExpiresAt, now);

  const loadContract = async (id: string) => {
    const response = await fetch(`/api/contracts/${id}`, {
      cache: 'no-store',
    });

    const data = (await readApiResponse<ContractRoomDetails>(response)) as
      | ContractRoomDetails
      | { error?: string };

    if (!response.ok || !('id' in data)) {
      throw new Error(
        'error' in data ? data.error ?? 'Room мэдээлэл ачаалж чадсангүй.' : 'Room мэдээлэл ачаалж чадсангүй.',
      );
    }

    setContract(data);
    setCurrentJoinCode(data.joinCode);
  };

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!contractId) {
      return;
    }

    void loadContract(contractId)
      .catch((error) => {
        setErrorMessage(
          error instanceof Error ? error.message : 'Room мэдээлэл ачаалж чадсангүй.',
        );
      })
      .finally(() => setLoading(false));
  }, [contractId]);

  const handleGenerateCode = async () => {
    if (!contract?.id) return;

    try {
      setGenerating(true);
      setErrorMessage('');

      const response = await fetch(`/api/contracts/${contract.id}/join-code`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      const data = (await readApiResponse<{ joinCode?: string; error?: string }>(
        response,
      )) as {
        joinCode?: string;
        error?: string;
      };

      if (!response.ok || !data.joinCode) {
        throw new Error(data.error ?? 'Код үүсгэж чадсангүй.');
      }

      setCurrentJoinCode(data.joinCode);
      await loadContract(contract.id);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Код үүсгэж чадсангүй.',
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleJoin = async () => {
    const normalizedJoinCode = normalizeJoinCode(joinInput);

    if (normalizedJoinCode.length !== 6) {
      setErrorMessage('6 тэмдэгтийн код оруулна уу.');
      return;
    }

    try {
      setJoining(true);
      setErrorMessage('');

      const response = await fetch('/api/contracts/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          joinCode: normalizedJoinCode,
          role: joinRole,
        }),
      });

      const data = (await readApiResponse<{ id?: string; error?: string }>(
        response,
      )) as {
        id?: string;
        error?: string;
      };

      if (!response.ok || !data.id) {
        throw new Error(data.error ?? 'Room-д нэгдэж чадсангүй.');
      }

      router.push(`/GenerateCode?contractId=${data.id}`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Room-д нэгдэж чадсангүй.',
      );
    } finally {
      setJoining(false);
    }
  };

  const copyCurrentCode = async () => {
    if (!currentJoinCode) return;

    await navigator.clipboard.writeText(currentJoinCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-900 transition-colors hover:bg-gray-100"
            aria-label="Буцах"
            onClick={() =>
              contractId
                ? router.push(`/GenerateCode?contractId=${contractId}`)
                : router.push('/Dashboard')
            }
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <p className="text-base font-bold text-gray-900">
              Нэгдэх тохиргоо
            </p>
            <p className="text-xs text-gray-500">
              Нэгдэх код болон оролцогчийн тохиргоо
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        {errorMessage ? (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h1 className="text-2xl font-bold text-gray-900">
                {contract ? contract.name : 'Гэрээний өрөөнд нэгдэх'}
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                Үүсгэгч нь 6 тэмдэгтийн кодоо эндээс удирдана. Бусад хэрэглэгч
                код оруулаад үндсэн оролцогч эсвэл зөвлөх байдлаар нэгдэнэ.
              </p>
            </div>

            {loading ? (
              <div className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-4 text-sm text-gray-600">
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Room мэдээлэл ачаалж байна...
              </div>
            ) : null}

            {contract ? (
              <div className="space-y-5">
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <div className="mb-2 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Одоогийн нэгдэх код
                      </p>
                      <p className="text-xs text-gray-500">
                        Оролцогчид энэ кодоор нэгдэнэ
                      </p>
                    </div>
                    <div className="rounded-full bg-white px-3 py-1 text-xs font-medium text-gray-600">
                      Төлөв: {contract.status}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Input
                      value={currentJoinCode}
                      readOnly
                      className="font-mono text-center tracking-[0.35em]"
                    />
                    <Button
                      variant="outline"
                      onClick={copyCurrentCode}
                      disabled={!currentJoinCode}
                      className="gap-2"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                      Хуулах
                    </Button>
                    <Button
                      variant="accent"
                      onClick={handleGenerateCode}
                      disabled={!contract.canManage || generating}
                      className="gap-2"
                    >
                      {generating ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="h-4 w-4" />
                      )}
                      Код үүсгэх
                    </Button>
                  </div>

                  <p className="mt-3 text-xs text-amber-700">
                    {contract.joinCodeActive && !countdown?.isExpired
                      ? `Үлдсэн хугацаа: ${countdown?.label ?? '05:00'}${expiryLabel ? ` · ${expiryLabel} хүртэл хүчинтэй` : ''}.`
                      : 'Энэ кодын хугацаа дууссан байна. Шинэ код үүсгэж байж нэгдэнэ.'}
                  </p>

                  {!contract.canManage ? (
                    <p className="mt-3 text-xs text-amber-700">
                      Зөвхөн гэрээ үүсгэгч нэгдэх кодыг шинэчилнэ.
                    </p>
                  ) : null}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-gray-200 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-emerald-600" />
                        <p className="text-sm font-semibold text-gray-900">
                          Үндсэн оролцогчид
                        </p>
                      </div>
                      <span className="text-xs text-gray-500">
                        {contract.mainParticipantsCount}/3 суудал ашигласан
                      </span>
                    </div>
                    <div className="space-y-2">
                      {contract.officialParticipants.map((person) => (
                        <div
                          key={person.userId}
                          className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2"
                        >
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {person.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              Албан ёсны оролцогч
                            </p>
                          </div>
                          <span className="text-xs text-gray-500">
                            {person.joinedAt}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <UserRoundCheck className="h-4 w-4 text-blue-600" />
                        <p className="text-sm font-semibold text-gray-900">
                          Зөвлөхүүд
                        </p>
                      </div>
                      <span className="text-xs text-gray-500">
                        3 хүний лимитэд тооцохгүй
                      </span>
                    </div>
                    <div className="space-y-2">
                      {contract.consultants.length ? (
                        contract.consultants.map((person) => (
                          <div
                            key={person.userId}
                            className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2"
                          >
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {person.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                Зөвхөн харах, засах болон баталгаажуулах эрхгүй
                              </p>
                            </div>
                            <span className="text-xs text-gray-500">
                              {person.joinedAt}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-500">
                          Зөвлөх хараахан нэгдээгүй байна.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Кодоор нэгдэх</h2>
            <p className="mt-2 text-sm text-gray-600">
              Өөр хүний үүсгэсэн кодыг ашиглан өрөөнд үндсэн оролцогч эсвэл
              зөвлөх байдлаар нэгдэнэ.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-900">
                  Нэгдэх код
                </label>
                <Input
                  value={joinInput}
                  maxLength={6}
                  onChange={(e) =>
                    setJoinInput(normalizeJoinCode(e.target.value))
                  }
                  className="font-mono text-center tracking-[0.35em]"
                  placeholder="ABC123"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-900">
                  Ямар эрхээр нэгдэх
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ['participant', 'Үндсэн оролцогч'],
                    ['consultant', 'Зөвлөх'],
                  ] as const).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setJoinRole(value)}
                      className={`rounded-lg border px-3 py-3 text-sm font-medium transition-colors ${
                        joinRole === value
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Зөвлөхүүд зөвхөн харах эрхтэй. Тэд засах, баталгаажуулах
                  эрхгүй бөгөөд үндсэн 3 оролцогчийн лимитэд тооцогдохгүй.
                </p>
              </div>

              <Button
                variant="accent"
                className="w-full gap-2"
                onClick={handleJoin}
                disabled={joining}
              >
                {joining ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : null}
                Гэрээний өрөөнд нэгдэх
              </Button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default function JoinRoomPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50 text-sm text-gray-600">
          Ачаалж байна...
        </div>
      }
    >
      <JoinRoomPageContent />
    </Suspense>
  );
}

'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  FileText,
  ArrowLeft,
  Copy,
  Check,
  RefreshCw,
  Upload,
  Users,
  ChevronRight,
  X,
  LoaderCircle,
} from 'lucide-react';

import { CATEGORY_OPTIONS } from '@/lib/contracts';

type Step = 'setup' | 'created';

type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'accent';
type ButtonSize = 'default' | 'icon';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

type CreatedContract = {
  id: string;
  name: string;
  category: string;
  joinCode: string;
  joinCodeExpiresAt?: string | null;
  joinCodeActive?: boolean;
  participants: number;
  maxParticipants: number;
  status?: string;
  canManage?: boolean;
  currentMembership?: string;
  workspaceStarted?: boolean;
  officialParticipants?: Array<{
    userId: string;
    name: string;
    joinedAt: string;
  }>;
  consultants?: Array<{
    userId: string;
    name: string;
    joinedAt: string;
  }>;
  lastUpdated?: string;
};

function Button({
  variant = 'primary',
  size = 'default',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50';

  const variantClasses: Record<ButtonVariant, string> = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    accent: 'bg-emerald-600 text-white hover:bg-emerald-700',
    outline: 'border border-gray-300 bg-white text-gray-900 hover:bg-gray-50',
    ghost: 'bg-transparent text-gray-900 hover:bg-gray-100',
  };

  const sizeClasses: Record<ButtonSize, string> = {
    default: 'h-10 px-4 py-2',
    icon: 'h-10 w-10',
  };

  return (
    <button
      type={type}
      className={`${base} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  );
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

function Input({ className = '', ...props }: InputProps) {
  return (
    <input
      className={`h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-gray-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 ${className}`}
      {...props}
    />
  );
}

type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

function Label({ className = '', ...props }: LabelProps) {
  return (
    <label
      className={`text-sm font-medium text-gray-900 ${className}`}
      {...props}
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
    error: text.startsWith('<!DOCTYPE')
      ? 'Сервер талд алдаа гарлаа. API route-аа шалгана уу.'
      : text || 'Серверээс ойлгомжгүй хариу ирлээ.',
  };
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

function GenerateCodePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const existingId = searchParams.get('contractId');

  const [step, setStep] = useState<Step>('setup');
  const [copied, setCopied] = useState<boolean>(false);
  const [contractName, setContractName] = useState<string>(
    searchParams.get('name') ?? '',
  );
  const [category, setCategory] = useState<string>(
    searchParams.get('category') ?? '',
  );
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [openingWorkspace, setOpeningWorkspace] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [now, setNow] = useState<number>(() => Date.now());
  const [createdContract, setCreatedContract] =
    useState<CreatedContract | null>(
      existingId
        ? {
            id: existingId,
            name: searchParams.get('name') ?? 'Гэрээ',
            category: searchParams.get('category') ?? 'Бусад',
            joinCode: searchParams.get('joinCode') ?? '',
            participants: Number(searchParams.get('participants') ?? '1'),
            maxParticipants: Number(searchParams.get('maxParticipants') ?? '4'),
            lastUpdated: searchParams.get('lastUpdated') ?? undefined,
          }
        : null,
    );

  const loadContractDetails = async (contractId: string): Promise<void> => {
    const response = await fetch(`/api/contracts/${contractId}`, {
      cache: 'no-store',
    });

    const data = (await readApiResponse<{
      id: string;
      name: string;
      category: string;
      joinCode: string;
      joinCodeExpiresAt?: string | null;
      joinCodeActive?: boolean;
      officialParticipants: Array<{
        userId: string;
        name: string;
        joinedAt: string;
      }>;
      consultants: Array<{ userId: string; name: string; joinedAt: string }>;
      maxParticipants: number;
      lastUpdated?: string;
      status?: string;
      canManage?: boolean;
      currentMembership?: string;
      workspaceStarted?: boolean;
      error?: string;
    }>(response)) as {
      id: string;
      name: string;
      category: string;
      joinCode: string;
      joinCodeExpiresAt?: string | null;
      joinCodeActive?: boolean;
      officialParticipants: Array<{
        userId: string;
        name: string;
        joinedAt: string;
      }>;
      consultants: Array<{ userId: string; name: string; joinedAt: string }>;
      maxParticipants: number;
      lastUpdated?: string;
      status?: string;
      canManage?: boolean;
      currentMembership?: string;
      workspaceStarted?: boolean;
      error?: string;
    };

    if (!response.ok || !data.id) {
      throw new Error(data.error ?? 'Гэрээний мэдээлэл ачаалж чадсангүй.');
    }

    setCreatedContract({
      id: data.id,
      name: data.name,
      category: data.category,
      joinCode: data.joinCode,
      joinCodeExpiresAt: data.joinCodeExpiresAt,
      joinCodeActive: data.joinCodeActive,
      participants: data.officialParticipants.length,
      maxParticipants: data.maxParticipants,
      lastUpdated: data.lastUpdated,
      status: data.status,
      canManage: data.canManage,
      currentMembership: data.currentMembership,
      officialParticipants: data.officialParticipants,
      consultants: data.consultants,
      workspaceStarted: data.workspaceStarted,
    });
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
    if (existingId) {
      setStep('created');
      void loadContractDetails(existingId).catch((error) => {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Гэрээний мэдээлэл ачаалж чадсангүй.',
        );
      });
      return;
    }

    setStep('setup');
  }, [existingId]);

  useEffect(() => {
    if (step !== 'created' || !createdContract?.id) {
      return;
    }

    const interval = window.setInterval(() => {
      void loadContractDetails(createdContract.id).catch(() => undefined);
    }, 3000);

    return () => {
      window.clearInterval(interval);
    };
  }, [createdContract?.id, step]);

  useEffect(() => {
    if (
      step !== 'created' ||
      !createdContract?.id ||
      createdContract.canManage ||
      !createdContract.workspaceStarted
    ) {
      return;
    }

    router.replace(`/FileEdit?contractId=${createdContract.id}`);
  }, [
    createdContract?.canManage,
    createdContract?.id,
    createdContract?.workspaceStarted,
    router,
    step,
  ]);

  const copyCode = async (): Promise<void> => {
    if (!createdContract?.joinCode) return;

    try {
      await navigator.clipboard.writeText(createdContract.joinCode);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error('Failed to copy code:', error);
    }
  };

  const regenerateCode = async (): Promise<void> => {
    if (!createdContract?.id || !createdContract.canManage) {
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage('');

      const response = await fetch(
        `/api/contracts/${createdContract.id}/join-code`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({}),
        },
      );

      const data = (await readApiResponse<{
        joinCode?: string;
        joinCodeExpiresAt?: string;
        error?: string;
      }>(response)) as {
        joinCode?: string;
        joinCodeExpiresAt?: string;
        error?: string;
      };

      if (!response.ok || !data.joinCode) {
        throw new Error(data.error ?? 'Нэгдэх код шинэчилж чадсангүй.');
      }

      setCreatedContract((current) =>
        current
          ? {
              ...current,
              joinCode: data.joinCode ?? current.joinCode,
              joinCodeExpiresAt:
                data.joinCodeExpiresAt ?? current.joinCodeExpiresAt,
              joinCodeActive: true,
            }
          : current,
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Нэгдэх код шинэчилж чадсангүй.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const allowedExtensions = ['.doc', '.docx', '.xls', '.xlsx'];
    const dotIndex = selectedFile.name.lastIndexOf('.');
    const extension =
      dotIndex >= 0 ? selectedFile.name.substring(dotIndex).toLowerCase() : '';

    if (allowedExtensions.includes(extension)) {
      setFile(selectedFile);
      if (!contractName.trim()) {
        setContractName(selectedFile.name.replace(/\.[^.]+$/, ''));
      }
      setErrorMessage('');
      e.target.value = '';
    } else {
      alert('Зөвхөн DOC, DOCX, XLS, XLSX файл зөвшөөрнө.');
      e.target.value = '';
    }
  };

  const openWorkspace = async (): Promise<void> => {
    if (!createdContract?.id) return;

    try {
      setOpeningWorkspace(true);
      setErrorMessage('');

      const response = await fetch(
        `/api/contracts/${createdContract.id}/room`,
        {
          method: 'POST',
        },
      );

      const data = (await readApiResponse<{
        error?: string;
      }>(response)) as {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error ?? 'Ажлын орчныг нээж чадсангүй.');
      }

      router.push(`/FileEdit?contractId=${createdContract.id}`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Ажлын орчныг нээж чадсангүй.',
      );
    } finally {
      setOpeningWorkspace(false);
    }
  };

  const handleCreateContract = async (): Promise<void> => {
    if (!contractName.trim() || !category || !file) {
      setErrorMessage('Нэр, ангилал, файл гурвыг бүгдийг бөглөнө үү.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage('');

      const formData = new FormData();
      formData.append('name', contractName.trim());
      formData.append('category', category);
      formData.append('file', file);

      const response = await fetch('/api/contracts', {
        method: 'POST',
        body: formData,
      });

      const data = (await readApiResponse<{
        id?: string;
        name?: string;
        category?: string;
        joinCode?: string;
        joinCodeExpiresAt?: string | null;
        joinCodeActive?: boolean;
        participants?: number;
        maxParticipants?: number;
        lastUpdated?: string;
        error?: string;
      }>(response)) as {
        id?: string;
        name?: string;
        category?: string;
        joinCode?: string;
        joinCodeExpiresAt?: string | null;
        joinCodeActive?: boolean;
        participants?: number;
        maxParticipants?: number;
        lastUpdated?: string;
        error?: string;
      };

      if (!response.ok || !data.id || !data.joinCode) {
        throw new Error(data.error ?? 'Гэрээ үүсгэж чадсангүй.');
      }

      setCreatedContract({
        id: data.id,
        name: data.name ?? contractName,
        category: data.category ?? category,
        joinCode: data.joinCode,
        joinCodeExpiresAt: data.joinCodeExpiresAt,
        joinCodeActive: data.joinCodeActive ?? true,
        participants: data.participants ?? 1,
        maxParticipants: data.maxParticipants ?? 4,
        lastUpdated: data.lastUpdated,
        canManage: true,
        workspaceStarted: false,
      });
      setStep('created');
      await loadContractDetails(data.id);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Гэрээ үүсгэж чадсангүй.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const officialParticipantsCount =
    createdContract?.officialParticipants?.length ??
    createdContract?.participants ??
    0;
  const hasJoinedTeammate = officialParticipantsCount > 1;
  const canOpenWorkspace = Boolean(createdContract?.canManage);
  const workspaceStarted = Boolean(createdContract?.workspaceStarted);
  const joinCodeCountdown = getRemainingTimeParts(
    createdContract?.joinCodeExpiresAt,
    now,
  );
  const joinCodeExpiryLabel = createdContract?.joinCodeExpiresAt
    ? new Date(createdContract.joinCodeExpiresAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-2xl items-center gap-3 px-4 sm:px-6">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Буцах"
            onClick={() => router.push('/Dashboard')}
            className="h-9 w-9"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600">
              <FileText className="h-4 w-4 text-white" />
            </div>
            <span className="text-base font-bold text-gray-900">
              {step === 'created' ? 'Гэрээний код' : 'Шинэ гэрээ'}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
        {errorMessage && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {step === 'setup' && (
          <div className="space-y-6">
            <div>
              <h2 className="mb-2 text-2xl font-bold text-gray-900">
                Шинэ гэрээ үүсгэх
              </h2>
              <p className="text-gray-600">
                Эхлээд гэрээний мэдээллээ оруулна. Код нь гэрээ амжилттай
                үүссэний дараа гарч ирнэ.
              </p>
            </div>

            <div>
              <Label htmlFor="contractName" className="mb-2 block">
                Гэрээний нэр
              </Label>
              <Input
                id="contractName"
                placeholder="жнь. Түрээсийн гэрээ"
                value={contractName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setContractName(e.target.value);
                  setErrorMessage('');
                }}
              />
            </div>

            <div>
              <Label className="mb-3 block">Ангилал</Label>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CATEGORY_OPTIONS.map((cat: string) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setErrorMessage('');
                    }}
                    className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-all ${
                      category === cat
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-gray-300 bg-white text-gray-900 hover:border-emerald-400'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label className="mb-3 block">Гэрээний файл</Label>

              {!file ? (
                <label className="block cursor-pointer">
                  <div className="rounded-xl border-2 border-dashed border-gray-300 bg-white p-8 text-center transition-colors hover:border-emerald-400">
                    <Upload className="mx-auto mb-3 h-8 w-8 text-gray-500" />
                    <p className="mb-1 text-sm font-medium text-gray-900">
                      Дарж байршуулах эсвэл чирж оруулах
                    </p>
                    <p className="text-xs text-gray-500">
                      DOC, DOCX, XLS, XLSX
                    </p>
                  </div>

                  <input
                    type="file"
                    className="hidden"
                    accept=".doc,.docx,.xls,.xlsx"
                    onChange={handleFileChange}
                  />
                </label>
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100">
                    <FileText className="h-5 w-5 text-emerald-600" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setFile(null)}
                    aria-label="Файл устгах"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => router.push('/Dashboard')}
              >
                Dashboard руу буцах
              </Button>

              <Button
                variant="accent"
                onClick={() => void handleCreateContract()}
                disabled={
                  !contractName.trim() || !category || !file || submitting
                }
                className="gap-2"
              >
                {submitting ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : null}
                Гэрээ үүсгэх <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 'created' && createdContract && (
          <div className="space-y-6">
            <div>
              <h2 className="mb-2 text-2xl font-bold text-gray-900">
                Гэрээ амжилттай үүслээ
              </h2>
              <p className="text-gray-600">
                {canOpenWorkspace
                  ? 'Гэрээ үүссэний дараа нэгдэх код автоматаар бэлэн болсон. Та энэ кодыг бусад оролцогчдод илгээж, дор хаяж нэг хүн нэгдсэний дараа ажлын орчин руу үргэлжлүүлнэ.'
                  : 'Гэрээ үүссэний дараа нэгдэх код автоматаар бэлэн болсон. Та энэ гэрээний код болон оролцогчдын мэдээллийг эндээс харах боломжтой. Үүсгэгч ажлын орчин нээх хүртэл хүлээнэ үү.'}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-5">
                <p className="text-sm font-medium text-gray-900">Нэгдэх код</p>
                <p className="mt-1 text-sm text-gray-600">
                  Доорх кодоор бусад хэрэглэгчид энэ гэрээнд нэгдэнэ.
                </p>
              </div>

              <div className="mb-5 flex items-center gap-3">
                <div className="flex-1 rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.3em] text-gray-900">
                  {createdContract.joinCode || '------'}
                </div>

                {createdContract.canManage ? (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => void regenerateCode()}
                    disabled={submitting}
                    aria-label="Шинэ код үүсгэх"
                    title="Шинэ код үүсгэх"
                  >
                    {submitting ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                  </Button>
                ) : null}

                <Button variant="outline" size="icon" onClick={copyCode}>
                  {copied ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>

              <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">
                {createdContract.joinCodeActive === false ||
                joinCodeCountdown?.isExpired
                  ? 'Энэ кодын хугацаа дууссан байна. Шинэ код үүсгээд дахин хуваалцаарай.'
                  : `Үлдсэн хугацаа: ${joinCodeCountdown?.label ?? '05:00'}${joinCodeExpiryLabel ? ` · ${joinCodeExpiryLabel} хүртэл хүчинтэй.` : ''}`}
              </div>

              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex justify-between gap-4">
                  <span>Гэрээний нэр</span>
                  <span className="font-medium text-gray-900">
                    {createdContract.name}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span>Ангилал</span>
                  <span className="font-medium text-gray-900">
                    {createdContract.category}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span>Албан ёсны оролцогчид</span>
                  <span className="font-medium text-gray-900">
                    {createdContract.participants}/
                    {createdContract.maxParticipants}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span>Зөвлөхүүд</span>
                  <span className="font-medium text-gray-900">
                    {createdContract.consultants?.length ?? 0}
                  </span>
                </div>

                {createdContract.status ? (
                  <div className="flex justify-between gap-4">
                    <span>Төлөв</span>
                    <span className="font-medium capitalize text-gray-900">
                      {createdContract.status}
                    </span>
                  </div>
                ) : null}

                {createdContract.lastUpdated ? (
                  <div className="flex justify-between gap-4">
                    <span>Сүүлд шинэчлэгдсэн</span>
                    <span className="font-medium text-gray-900">
                      {createdContract.lastUpdated}
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                <Users className="h-4 w-4" />
                Үүсгэгчээс бусад 3 үндсэн оролцогч нэгдэнэ. Зөвлөхүүд тусдаа
                бүртгэгдэнэ.
              </div>

              {canOpenWorkspace && !hasJoinedTeammate ? (
                <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">
                  Хамгийн багадаа нэг өөр оролцогч нэгдсэний дараа л та ажлын
                  орчин руу үргэлжлүүлэх боломжтой.
                </div>
              ) : null}

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">
                      Албан ёсны оролцогчид
                    </p>
                    <span className="text-xs text-gray-500">
                      {createdContract.officialParticipants?.length ?? 0}/4
                    </span>
                  </div>
                  <div className="space-y-2">
                    {createdContract.officialParticipants?.map((person) => (
                      <div
                        key={person.userId}
                        className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2"
                      >
                        <span className="text-sm font-medium text-gray-900">
                          {person.name}
                        </span>
                        <span className="text-xs text-gray-500">
                          {person.joinedAt}
                        </span>
                      </div>
                    )) ?? null}
                  </div>
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">
                      Зөвлөхүүд
                    </p>
                    <span className="text-xs text-gray-500">
                      {createdContract.consultants?.length ?? 0} нэгдсэн
                    </span>
                  </div>
                  <div className="space-y-2">
                    {createdContract.consultants?.length ? (
                      createdContract.consultants.map((person) => (
                        <div
                          key={person.userId}
                          className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2"
                        >
                          <span className="text-sm font-medium text-gray-900">
                            {person.name}
                          </span>
                          <span className="text-xs text-gray-500">
                            Зөвхөн харах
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

            <div className="flex flex-wrap justify-between gap-3">
              <Button
                variant="outline"
                onClick={() => router.push('/Dashboard')}
              >
                Dashboard руу буцах
              </Button>

              {canOpenWorkspace ? (
                <Button
                  variant="accent"
                  onClick={() => void openWorkspace()}
                  className="gap-2"
                  disabled={!hasJoinedTeammate || openingWorkspace}
                >
                  {openingWorkspace ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : null}
                  Ажлын орчин нээх <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  variant="outline"
                  disabled
                  className="gap-2"
                  title={
                    workspaceStarted
                      ? 'Ажлын орчин нээгдэж байна.'
                      : 'Үүсгэгч ажлын орчин нээхийг хүлээж байна.'
                  }
                >
                  {workspaceStarted ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : null}
                  {workspaceStarted
                    ? 'Ажлын орчин руу орж байна'
                    : 'Хүлээж байна'}
                </Button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function GenerateCodePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50 text-sm text-gray-600">
          Ачаалж байна...
        </div>
      }
    >
      <GenerateCodePageContent />
    </Suspense>
  );
}

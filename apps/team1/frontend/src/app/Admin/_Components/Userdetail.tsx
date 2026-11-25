import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  ExternalLink,
  FilePenLine,
  FileText,
  Filter,
  Mail,
  PenLine,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import {
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';

import type { AdminContractStatusBucket } from '../adminContractStatusBuckets';
import {
  ADMIN_CONTRACT_STATUS_ORDER,
  emptyContractStatusSummary,
} from '../adminContractStatusBuckets';
import type { AdminListUser } from '../adminUserTypes';
import { contractFilterOptions } from '../contractFilters';
import type {
  ContractKindLabel,
  ContractTypeFilterValue,
} from '../contractTypeFilter';
import { formatYmdMn } from '../formatYmdMn';

const labelClass =
  'text-[10px] font-semibold uppercase tracking-wide text-gray-500';

const STATUS_LABEL: Record<AdminContractStatusBucket, string> =
  Object.fromEntries(
    contractFilterOptions
      .filter((o) => o.id !== 'all')
      .map((o) => [o.id, o.label]),
  ) as Record<AdminContractStatusBucket, string>;

const STATUS_HINT: Record<AdminContractStatusBucket, string> = {
  pending: 'Хэлэлцээр, санал, баталгаа',
  done: 'Гарын үсэгтэй',
  declined: 'Цуцалсан / түгжсэн',
  draft: 'Ноорог',
};

const STATUS_STYLE: Record<
  AdminContractStatusBucket,
  { card: string; iconWrap: string; icon: string; value: string }
> = {
  pending: {
    card: 'border-amber-200/80 bg-gradient-to-br from-amber-50/90 to-white ring-amber-500/10',
    iconWrap: 'bg-amber-100 text-amber-800',
    icon: 'text-amber-700',
    value: 'text-amber-950',
  },
  done: {
    card: 'border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 to-white ring-emerald-500/10',
    iconWrap: 'bg-emerald-100 text-emerald-800',
    icon: 'text-emerald-700',
    value: 'text-emerald-950',
  },
  declined: {
    card: 'border-rose-200/80 bg-gradient-to-br from-rose-50/90 to-white ring-rose-500/10',
    iconWrap: 'bg-rose-100 text-rose-800',
    icon: 'text-rose-700',
    value: 'text-rose-950',
  },
  draft: {
    card: 'border-slate-200/80 bg-gradient-to-br from-slate-50/90 to-white ring-slate-500/10',
    iconWrap: 'bg-slate-200/80 text-slate-800',
    icon: 'text-slate-700',
    value: 'text-slate-950',
  },
};

const STATUS_ICON: Record<AdminContractStatusBucket, LucideIcon> = {
  pending: Clock3,
  done: CheckCircle2,
  declined: XCircle,
  draft: FilePenLine,
};

function toAdminStatusBucket(
  s: AdminContractStatusBucket | string | undefined,
): AdminContractStatusBucket {
  if (s === 'pending' || s === 'done' || s === 'declined' || s === 'draft') {
    return s;
  }
  return 'pending';
}

const PARTICIPANT_ROLE_MN: Record<'OWNER' | 'MEMBER', string> = {
  OWNER: 'Эзэмшигч',
  MEMBER: 'Гишүүн',
};

export default function UserDetails({
  user,
  contractTypeFilter,
  setSelectedUserId,
  getInitials,
}: {
  user: AdminListUser | undefined;
  contractTypeFilter: ContractTypeFilterValue;
  setSelectedUserId: Dispatch<SetStateAction<string | null>>;
  getInitials: (name: string) => string;
}) {
  const [createdContractsOpen, setCreatedContractsOpen] = useState(false);

  useEffect(() => {
    setCreatedContractsOpen(false);
  }, [user?.id]);

  if (!user) return null;

  const activeKind: ContractKindLabel | null =
    contractTypeFilter === 'all' ? null : contractTypeFilter;

  const kindInsight = activeKind
    ? user.contractKindInsights?.[activeKind]
    : undefined;

  const regFormatted = formatYmdMn(user.registrationDate);
  const kindsSorted = [...user.contractKinds].sort((a, b) =>
    a.localeCompare(b, 'mn'),
  );

  const statusSummary = {
    ...emptyContractStatusSummary(),
    ...(activeKind && kindInsight
      ? kindInsight.statusSummary
      : activeKind
        ? {}
        : user.contractStatusSummary),
  };

  const createdDetailsFiltered =
    activeKind && user.createdContractDetails
      ? user.createdContractDetails.filter((c) => c.kind === activeKind)
      : user.createdContractDetails;

  const signaturesThisKind =
    activeKind && user.signaturesByKind
      ? (user.signaturesByKind[activeKind] ?? 0)
      : null;

  return (
    <aside className="sticky top-24 w-full max-w-md shrink-0 lg:w-96">
      <div className="max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-gray-200/90 bg-white shadow-lg ring-1 ring-black/[0.04]">
        <div className="flex items-start justify-between gap-2 border-b border-gray-100 px-5 pb-4 pt-5">
          <h2 className="text-lg font-bold leading-tight text-gray-900">
            Хэрэглэгчийн мэдээлэл
          </h2>
          <button
            type="button"
            onClick={() => setSelectedUserId(null)}
            className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
            aria-label="Хаах"
          >
            <X className="size-5" strokeWidth={2} />
          </button>
        </div>

        <div className="space-y-6 px-5 py-5">
          {activeKind ? (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/90 px-3 py-2.5 text-sm text-emerald-950 ring-1 ring-emerald-700/10">
              <Filter
                className="mt-0.5 size-4 shrink-0 text-emerald-800"
                aria-hidden
              />
              <div>
                <p className="font-semibold">Гэрээний төрлийн шүүлт</p>
                <p className="text-[13px] text-emerald-900/90">{activeKind}</p>
              </div>
            </div>
          ) : null}

          <div className="flex flex-col items-center text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-emerald-500 text-lg font-semibold text-white shadow-md shadow-emerald-900/20">
              {getInitials(user.name)}
            </div>
            <p className="mt-3 text-base font-semibold text-gray-900">
              {user.name}
            </p>
            {/* <span
              className={`mt-1.5 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                user.isVerified
                  ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-700/20'
                  : 'bg-gray-100 text-gray-600 ring-1 ring-gray-200'
              }`}
            >
              {user.isVerified ? 'Баталгаажсан' : 'Баталгаажаагүй'}
            </span> */}
          </div>

          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50/90 p-3.5 ring-1 ring-slate-200/80">
              <div className={`${labelClass} mb-1.5`}>Имэйл</div>
              <div className="flex min-w-0 items-start gap-2">
                <Mail
                  className="mt-0.5 size-4 shrink-0 text-emerald-700/90"
                  strokeWidth={2}
                  aria-hidden
                />
                <p className="min-w-0 break-all text-sm font-medium text-gray-900">
                  {user.email.trim() ? user.email : '—'}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50/90 p-3.5 ring-1 ring-slate-200/80">
              <div className={`${labelClass} mb-1.5`}>
                Хэрэглэгчээр бүртгүүлсэн
              </div>
              <div className="flex items-start gap-2">
                <UserPlus
                  className="mt-0.5 size-4 shrink-0 text-emerald-700/90"
                  strokeWidth={2}
                  aria-hidden
                />
                {regFormatted ? (
                  <time
                    dateTime={user.registrationDate.slice(0, 10)}
                    className="text-sm font-medium tabular-nums text-gray-900"
                  >
                    {regFormatted}
                  </time>
                ) : (
                  <span className="text-sm text-gray-500">—</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              {activeKind && kindInsight ? (
                <>
                  <div className="rounded-lg bg-gray-50 px-2 py-2 ring-1 ring-gray-200/80">
                    <p className="text-lg font-bold tabular-nums text-gray-900">
                      {kindInsight.createdContractCount}
                    </p>
                    <p className="text-[10px] font-medium leading-tight text-gray-500">
                      Үүсгэсэн (энэ төрөл)
                    </p>
                  </div>
                  <div className="rounded-lg bg-gray-50 px-2 py-2 ring-1 ring-gray-200/80">
                    <p className="text-lg font-bold tabular-nums text-gray-900">
                      {kindInsight.uniqueContractCount}
                    </p>
                    <p className="text-[10px] font-medium leading-tight text-gray-500">
                      Нийт гэрээ (энэ төрөл)
                    </p>
                  </div>
                  <div className="rounded-lg bg-gray-50 px-2 py-2 ring-1 ring-gray-200/80">
                    <p className="text-lg font-bold tabular-nums text-gray-900">
                      {signaturesThisKind ?? 0}
                    </p>
                    <p className="text-[10px] font-medium leading-tight text-gray-500">
                      Гарын үсэг (энэ төрөл)
                    </p>
                  </div>
                </>
              ) : activeKind && !kindInsight ? (
                <div className="col-span-3 rounded-lg bg-amber-50/90 px-3 py-3 text-center text-xs text-amber-900 ring-1 ring-amber-200/80">
                  Энэ төрлийн нарийвчилсан өгөгдөл ачаалагдаагүй байна. Хуудсыг
                  дахин ачаална уу.
                </div>
              ) : (
                <>
                  <div className="rounded-lg bg-gray-50 px-2 py-2 ring-1 ring-gray-200/80">
                    <p className="text-lg font-bold tabular-nums text-gray-900">
                      {user.createdContracts}
                    </p>
                    <p className="text-[10px] font-medium leading-tight text-gray-500">
                      Үүсгэсэн гэрээ
                    </p>
                  </div>
                  <div className="rounded-lg bg-gray-50 px-2 py-2 ring-1 ring-gray-200/80">
                    <p className="text-lg font-bold tabular-nums text-gray-900">
                      {user.amount}
                    </p>
                    <p className="text-[10px] font-medium leading-tight text-gray-500">
                      Нийт оролцсон гэрээ
                    </p>
                  </div>
                  <div className="rounded-lg bg-gray-50 px-2 py-2 ring-1 ring-gray-200/80">
                    <p className="text-lg font-bold tabular-nums text-gray-900">
                      {user.signedContracts}
                    </p>
                    <p className="text-[10px] font-medium leading-tight text-gray-500">
                      Гарын үсэг
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {createdDetailsFiltered && createdDetailsFiltered.length > 0 ? (
            <div>
              <button
                type="button"
                onClick={() => setCreatedContractsOpen((o) => !o)}
                className="mb-2.5 flex w-full items-center justify-between gap-2 rounded-xl border border-gray-200/90 bg-gray-50/90 px-3 py-2.5 text-left shadow-sm ring-1 ring-black/[0.03] transition hover:bg-gray-100/90"
                aria-expanded={createdContractsOpen}
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <Users
                    className="size-3.5 shrink-0 text-gray-500"
                    aria-hidden
                  />
                  <span className={`${labelClass} normal-case tracking-normal`}>
                    {activeKind
                      ? 'Энэ төрлийн үүсгэсэн гэрээ, оролцогчид'
                      : 'Үүсгэсэн гэрээн дээрх оролцогчид'}
                    <span className="ml-1.5 inline font-semibold tabular-nums text-gray-600">
                      ({createdDetailsFiltered.length})
                    </span>
                  </span>
                </span>
                <ChevronDown
                  className={`size-4 shrink-0 text-gray-500 transition-transform ${createdContractsOpen ? 'rotate-180' : ''}`}
                  aria-hidden
                />
              </button>
              {createdContractsOpen ? (
              <ul className="space-y-3">
                {createdDetailsFiltered.map((contract) => {
                  const st = toAdminStatusBucket(contract.status);
                  const createdYmd = contract.createdAt?.slice(0, 10);
                  const createdLabel =
                    createdYmd && /^\d{4}-\d{2}-\d{2}$/.test(createdYmd)
                      ? (formatYmdMn(createdYmd) ?? createdYmd)
                      : null;
                  const attachment = contract.attachmentFileType ?? null;

                  return (
                  <li
                    key={contract.id}
                    className="rounded-xl border border-gray-200/90 bg-white px-3.5 py-3 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 flex-1 text-sm font-semibold leading-snug text-gray-900">
                        {contract.name}
                      </p>
                      <Link
                        href={`/GenerateCode?contractId=${contract.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-200/90 bg-emerald-50/80 px-2 py-1 text-[10px] font-semibold text-emerald-900 transition hover:bg-emerald-100"
                      >
                        Нээх
                        <ExternalLink className="size-3" aria-hidden />
                      </Link>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ${STATUS_STYLE[st].iconWrap} ring-black/5`}
                      >
                        {STATUS_LABEL[st]}
                      </span>
                      {createdLabel && createdYmd ? (
                        <time
                          dateTime={createdYmd}
                          className="text-[10px] font-medium tabular-nums text-gray-500"
                        >
                          Үүсгэсэн: {createdLabel}
                        </time>
                      ) : (
                        <span className="text-[10px] font-medium text-gray-400">
                          Үүсгэсэн: —
                        </span>
                      )}
                    </div>
                    {!activeKind ? (
                      <p className="mt-1 text-[10px] font-medium text-gray-500">
                        {contract.kind}
                      </p>
                    ) : null}
                    {(contract.participants?.length ?? 0) === 0 ? (
                      <p className="mt-2 text-[11px] text-gray-400">
                        Оролцогч бүртгэгдээгүй
                      </p>
                    ) : (
                      <ul className="mt-2.5 flex flex-col gap-1.5">
                        {(contract.participants ?? []).map((p) => (
                          <li
                            key={p.userId}
                            className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-[11px]"
                          >
                            <span className="min-w-0 font-medium text-gray-800">
                              {p.displayName}
                            </span>
                            <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200/80">
                              {PARTICIPANT_ROLE_MN[p.role]}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {attachment === 'PDF' ? (
                      <div className="mt-3 overflow-hidden rounded-lg border border-gray-200/90 bg-slate-100/80 shadow-inner">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200/80 bg-white px-2.5 py-1.5">
                          <p className="text-[10px] font-semibold text-gray-600">
                            Гэрээ (PDF)
                          </p>
                          <a
                            href={`/api/admin/contracts/${contract.id}/pdf`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] font-semibold text-emerald-800 underline decoration-emerald-800/40 underline-offset-2 hover:text-emerald-950"
                          >
                            Том дэлгэцээр нээх
                          </a>
                        </div>
                        <iframe
                          title={`${contract.name} — PDF`}
                          src={`/api/admin/contracts/${contract.id}/pdf`}
                          className="h-[min(28rem,70vh)] w-full min-h-[220px] border-0 bg-neutral-800/5"
                        />
                      </div>
                    ) : attachment === 'WORD' || attachment === 'EXCEL' ? (
                      <p className="mt-2.5 rounded-lg bg-amber-50/90 px-2.5 py-2 text-[11px] leading-snug text-amber-950 ring-1 ring-amber-200/80">
                        PDF биш файл хавсаргасан тул энд шууд урьдчилан харах
                        боломжгүй. «Нээх» товчоор системд нээнэ үү.
                      </p>
                    ) : null}
                  </li>
                  );
                })}
              </ul>
              ) : null}
            </div>
          ) : null}

          <div>
            <div className={`${labelClass} mb-2.5`}>
              Гэрээний төлөв
              {activeKind ? ' (энэ төрөл)' : ''}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {ADMIN_CONTRACT_STATUS_ORDER.map((key: AdminContractStatusBucket) => {
                const count = statusSummary[key];
                const st = STATUS_STYLE[key];
                const Icon = STATUS_ICON[key];
                return (
                  <div
                    key={key}
                    className={`flex min-h-[4.5rem] flex-col rounded-xl border p-3 shadow-sm ring-1 ${st.card}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${st.iconWrap}`}
                      >
                        <Icon className={`size-4 ${st.icon}`} strokeWidth={2} aria-hidden />
                      </div>
                      <span
                        className={`text-xl font-bold tabular-nums leading-none ${st.value}`}
                      >
                        {count}
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] font-semibold leading-tight text-gray-900">
                      {STATUS_LABEL[key]}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-snug text-gray-500">
                      {STATUS_HINT[key]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className={`${labelClass} mb-2.5 flex items-center gap-1.5`}>
              <FileText className="size-3.5 text-gray-500" aria-hidden />
              {activeKind ? 'Энэ төрөл — товч мэдээлэл' : 'Гэрээний төрөл'}
            </div>
            {activeKind && kindInsight ? (
              <ul className="space-y-2">
                <li className="rounded-xl border border-gray-200/90 bg-white px-3.5 py-3 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 flex-1 text-sm font-semibold leading-snug text-gray-900">
                      {activeKind}
                    </p>
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold tabular-nums text-emerald-900 ring-1 ring-emerald-800/15">
                      {kindInsight.uniqueContractCount}
                    </span>
                  </div>
                  <div className="mt-2 flex items-start gap-1.5 text-[11px] text-gray-600">
                    <CalendarDays
                      className="mt-0.5 size-3.5 shrink-0 text-emerald-700/85"
                      strokeWidth={2}
                      aria-hidden
                    />
                    <span>
                      <span className="font-medium text-gray-700">
                        Сүүлийн идэвх:
                      </span>{' '}
                      <time
                        dateTime={kindInsight.latestContractDate.slice(0, 10)}
                        className="tabular-nums text-gray-800"
                      >
                        {formatYmdMn(kindInsight.latestContractDate) ??
                          kindInsight.latestContractDate}
                      </time>
                    </span>
                  </div>
                </li>
              </ul>
            ) : kindsSorted.length === 0 ? (
              <p className="rounded-xl bg-gray-50 px-3 py-4 text-center text-sm text-gray-500 ring-1 ring-gray-200/80">
                Гэрээний төрөл алга
              </p>
            ) : (
              <ul className="space-y-2">
                {kindsSorted.map((kind: ContractKindLabel) => {
                  const count = user.contractCountByKind[kind] ?? 0;
                  const ymd = user.contractLatestDateByKind?.[kind];
                  const dateLabel = ymd ? formatYmdMn(ymd) : null;

                  return (
                    <li
                      key={kind}
                      className="rounded-xl border border-gray-200/90 bg-white px-3.5 py-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 flex-1 text-sm font-semibold leading-snug text-gray-900">
                          {kind}
                        </p>
                        <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold tabular-nums text-emerald-900 ring-1 ring-emerald-800/15">
                          {count}
                        </span>
                      </div>
                      <div className="mt-2 flex items-start gap-1.5 text-[11px] text-gray-600">
                        <CalendarDays
                          className="mt-0.5 size-3.5 shrink-0 text-emerald-700/85"
                          strokeWidth={2}
                          aria-hidden
                        />
                        {dateLabel && ymd ? (
                          <span>
                            <span className="font-medium text-gray-700">
                              Сүүлийн идэвх:
                            </span>{' '}
                            <time
                              dateTime={ymd.slice(0, 10)}
                              className="tabular-nums text-gray-800"
                            >
                              {dateLabel}
                            </time>
                          </span>
                        ) : (
                          <span className="text-gray-400">Огноо байхгүй</span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-slate-50/80 px-3 py-2.5 text-[11px] text-gray-600 ring-1 ring-slate-200/70">
            <PenLine className="size-3.5 shrink-0 text-gray-500" aria-hidden />
            <span>
              Системийн сүүлийн идэвх:{' '}
              <span className="font-semibold text-gray-800">{user.lastActive}</span>
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}

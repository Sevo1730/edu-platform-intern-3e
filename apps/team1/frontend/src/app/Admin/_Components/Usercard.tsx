import { ChevronRight, FileTextIcon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';

import { adminUserContractCount } from '../adminUserContractCount';
import type { AdminListUser } from '../adminUserTypes';
import type { ContractFilterId } from '../contractFilters';
import type {
  ContractKindLabel,
  ContractTypeFilterValue,
} from '../contractTypeFilter';

function cardCountTitle(
  user: AdminListUser,
  contractTypeFilter: ContractTypeFilterValue,
  activeContractFilter: ContractFilterId,
  statusFilterLabel: string,
): string {
  const n = adminUserContractCount(
    user,
    contractTypeFilter,
    activeContractFilter,
  );
  if (contractTypeFilter === 'all' && activeContractFilter === 'all') {
    return `Нийт оролцсон гэрээ: ${n}`;
  }
  if (contractTypeFilter === 'all') {
    return `${statusFilterLabel}: ${n} гэрээ`;
  }
  if (activeContractFilter === 'all') {
    return `${contractTypeFilter}: ${n} гэрээ`;
  }
  return `${contractTypeFilter} · ${statusFilterLabel}: ${n} гэрээ`;
}

function visibleContractKinds(
  kinds: readonly ContractKindLabel[],
  contractTypeFilter: ContractTypeFilterValue,
): ContractKindLabel[] {
  if (contractTypeFilter === 'all') return [...kinds];
  return kinds.filter((k) => k === contractTypeFilter);
}

export default function UserCard({
  user,
  contractTypeFilter,
  activeContractFilter,
  statusFilterLabel,
  selectedUserId,
  setSelectedUserId,
  getInitials,
}: {
  user: AdminListUser;
  contractTypeFilter: ContractTypeFilterValue;
  activeContractFilter: ContractFilterId;
  /** Сонгогдсон төлөвийн Монгол нэр (activeContractFilter === 'all' бол «Бүгд») */
  statusFilterLabel: string;
  selectedUserId: string | null;
  setSelectedUserId: Dispatch<SetStateAction<string | null>>;
  getInitials: (name: string) => string;
}) {
  const kindsToShow = visibleContractKinds(
    user.contractKinds,
    contractTypeFilter,
  );

  const contractCountForUi = adminUserContractCount(
    user,
    contractTypeFilter,
    activeContractFilter,
  );

  const isSelected = selectedUserId === user.id;
  const countTitle = cardCountTitle(
    user,
    contractTypeFilter,
    activeContractFilter,
    statusFilterLabel,
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => setSelectedUserId(isSelected ? null : user.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setSelectedUserId(isSelected ? null : user.id);
        }
      }}
      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 p-4 transition-[border-color,box-shadow,background-color] ${
        isSelected
          ? 'border-emerald-500 bg-emerald-50/90 shadow-sm shadow-emerald-900/5 ring-1 ring-emerald-500/20'
          : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/80'
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-sm font-semibold text-white shadow-sm shadow-emerald-900/15">
          {getInitials(user.name)}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-medium text-gray-900 sm:text-[15px]">
            {user.name}
          </h3>
          <p className="truncate text-sm text-gray-500">{user.email}</p>
          {kindsToShow.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {kindsToShow.map((kind) => (
                <span
                  key={kind}
                  title={kind}
                  className="inline-flex max-w-full truncate rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-700/15"
                >
                  {kind}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1.5 text-[11px] text-gray-400">
              Гэрээний төрөл алга
            </p>
          )}
        </div>

        <div
          className={`flex shrink-0 items-center gap-2 rounded-xl px-2.5 py-2 tabular-nums shadow-sm ring-1 sm:gap-2.5 sm:px-3 ${
            isSelected
              ? 'bg-white/90 ring-emerald-600/20'
              : 'bg-emerald-50/95 ring-emerald-800/10'
          }`}
          title={countTitle}
          aria-label={countTitle}
        >
          <FileTextIcon
            className="size-[15px] shrink-0 text-emerald-700"
            strokeWidth={2}
            aria-hidden
          />
          <span className="text-lg font-bold tracking-tight text-emerald-950 sm:text-xl">
            {contractCountForUi}
          </span>
        </div>
      </div>

      <ChevronRight
        className={`size-5 shrink-0 sm:size-[22px] ${
          isSelected ? 'text-emerald-700' : 'text-gray-400'
        }`}
        aria-hidden
      />
    </div>
  );
}
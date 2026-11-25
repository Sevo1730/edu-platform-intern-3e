import { Search } from 'lucide-react';
import UserCard from './Usercard';
import type { Dispatch, SetStateAction } from 'react';
import type { AdminListUser } from '../adminUserTypes';
import type { ContractFilterId } from '../contractFilters';
import type { ContractTypeFilterValue } from '../contractTypeFilter';

interface UserListProps {
  filteredUsers: AdminListUser[];
  contractFilterOptions: { id: ContractFilterId; label: string }[];
  activeContractFilter: ContractFilterId;
  setActiveContractFilter: Dispatch<SetStateAction<ContractFilterId>>;
  contractTypeFilterOptions: { value: ContractTypeFilterValue; label: string }[];
  contractTypeFilter: ContractTypeFilterValue;
  setContractTypeFilter: Dispatch<SetStateAction<ContractTypeFilterValue>>;
  searchTerm: string;
  setSearchTerm: Dispatch<SetStateAction<string>>;
  latestContractDateFrom: string;
  setLatestContractDateFrom: Dispatch<SetStateAction<string>>;
  latestContractDateTo: string;
  setLatestContractDateTo: Dispatch<SetStateAction<string>>;
  selectedUserId: string | null;
  setSelectedUserId: Dispatch<SetStateAction<string | null>>;
  getInitials: (name: string) => string;
}

const fieldLabel =
  'text-[10px] font-semibold uppercase tracking-wide text-gray-500 sm:text-[11px]';

const inputBase =
  'min-h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-base text-gray-900 shadow-sm transition placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 sm:min-h-10 sm:text-sm';

/** type="date": iOS дээр 16px+ текст (zoom-гүй), том дарах талбай */
const dateInputClass =
  'min-h-12 w-full min-w-0 rounded-xl border border-gray-200 bg-white px-2.5 py-2.5 text-base tabular-nums text-gray-900 shadow-sm transition [color-scheme:light] focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 sm:min-h-10 sm:px-3 sm:py-2 sm:text-sm touch-manipulation';

export default function UserList({
  filteredUsers,
  contractFilterOptions,
  activeContractFilter,
  setActiveContractFilter,
  contractTypeFilterOptions,
  contractTypeFilter,
  setContractTypeFilter,
  searchTerm,
  setSearchTerm,
  latestContractDateFrom,
  setLatestContractDateFrom,
  latestContractDateTo,
  setLatestContractDateTo,
  selectedUserId,
  setSelectedUserId,
  getInitials,
}: UserListProps) {
  return (
    <div className="flex-1 min-w-0">
      <div className="mb-6 flex flex-col gap-5 sm:mb-8 sm:gap-6">
        <div
          className="rounded-2xl border border-gray-200/90 bg-gradient-to-b from-slate-50/90 to-white px-4 py-4 shadow-sm ring-1 ring-black/[0.04] sm:px-5 sm:py-5"
          role="search"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-x-4 md:gap-y-4 lg:grid-cols-12 lg:items-end lg:gap-x-5 lg:gap-y-0">
            <div className="space-y-1.5 md:col-span-2 lg:col-span-5">
              <span className={fieldLabel}>Хайлт</span>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-gray-400 sm:left-3"
                  aria-hidden
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`${inputBase} pl-11 sm:pl-10`}
                  placeholder="Нэр, имэйл..."
                  autoComplete="off"
                  enterKeyHint="search"
                />
              </div>
            </div>

            <div className="space-y-1.5 md:col-span-2 lg:col-span-3">
              <span className={fieldLabel}>Гэрээний төрөл</span>
              <select
                value={contractTypeFilter}
                onChange={(e) =>
                  setContractTypeFilter(
                    e.target.value as ContractTypeFilterValue,
                  )
                }
                className={`${inputBase} cursor-pointer pr-8`}
              >
                {contractTypeFilterOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div
              className="w-full min-w-0 space-y-2 rounded-xl bg-white/80 p-3 ring-1 ring-gray-100 sm:space-y-2.5 md:col-span-2 md:p-0 md:ring-0 lg:col-span-4 lg:space-y-2 lg:rounded-none lg:bg-transparent lg:p-0 lg:pl-5 xl:border-l xl:border-gray-200"
              aria-label="Гэрээний огноогоор шүүх"
            >
              <span className={fieldLabel}>Гэрээний огноо</span>
              <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end sm:gap-x-3 sm:gap-y-3 lg:gap-x-4">
                <label className="flex min-w-0 flex-col gap-1 sm:min-w-0">
                  <span className={fieldLabel}>Эхлэх</span>
                  <input
                    type="date"
                    value={latestContractDateFrom}
                    onChange={(e) => setLatestContractDateFrom(e.target.value)}
                    className={dateInputClass}
                  />
                </label>
                <label className="flex min-w-0 flex-col gap-1 sm:min-w-0">
                  <span className={fieldLabel}>Дуусах</span>
                  <input
                    type="date"
                    value={latestContractDateTo}
                    onChange={(e) => setLatestContractDateTo(e.target.value)}
                    className={dateInputClass}
                  />
                </label>
              </div>
            </div>
          </div>
          <p className="mt-3 max-w-lg text-[10px] leading-relaxed text-gray-500 sm:ml-auto sm:mt-3.5 sm:max-w-md sm:text-right sm:text-[11px]">
            Сүүлийн гэрээ / гарын үсгийн огноогоор интервал зааж шүүх боломжтой.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wide text-gray-500 sm:text-xs">
            Гэрээ
          </span>
          <div className="-mx-1 flex flex-wrap gap-2 px-1 sm:gap-2.5">
            {contractFilterOptions.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveContractFilter(id)}
                className={`min-h-11 min-w-0 rounded-2xl px-3.5 py-2.5 text-left text-sm font-medium transition active:scale-[0.98] sm:min-h-10 sm:px-4 sm:py-2 sm:text-center ${
                  activeContractFilter === id
                    ? 'bg-blue-500 text-white shadow-md shadow-blue-900/15 ring-1 ring-blue-800/20'
                    : 'bg-gray-100 text-gray-700 ring-1 ring-gray-200/80 hover:bg-gray-200/90'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="px-2 py-12 text-center sm:px-4 sm:py-16">
          <p className="mb-2 text-base text-gray-500 sm:text-lg">
            Хэрэглэгч олдсонгүй
          </p>
          <p className="mx-auto max-w-sm text-sm leading-relaxed text-gray-400">
            Хайлтын нөхцлийг сайжруулаад дахин хайж үзээрэй
          </p>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-3.5">
          {filteredUsers.map((user: AdminListUser) => (
            <UserCard
              key={user.id}
              user={user}
              contractTypeFilter={contractTypeFilter}
              activeContractFilter={activeContractFilter}
              statusFilterLabel={
                contractFilterOptions.find((o) => o.id === activeContractFilter)
                  ?.label ?? 'Бүгд'
              }
              selectedUserId={selectedUserId}
              setSelectedUserId={setSelectedUserId}
              getInitials={getInitials}
            />
          ))}
        </div>
      )}
    </div>
  );
}

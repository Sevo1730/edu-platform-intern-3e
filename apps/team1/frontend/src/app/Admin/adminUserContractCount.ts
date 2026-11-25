import type { AdminContractStatusBucket } from './adminContractStatusBuckets';
import type { AdminListUser } from './adminUserTypes';
import type { ContractFilterId } from './contractFilters';
import type { ContractTypeFilterValue } from './contractTypeFilter';

/** Жагсаалтын карттай ижил: төрөл + гэрээний төлөвийн bucket-оор давхаргүй тоолно. */
export function adminUserContractCount(
  user: AdminListUser,
  contractTypeFilter: ContractTypeFilterValue,
  activeContractFilter: ContractFilterId,
): number {
  const statusOnly =
    activeContractFilter === 'all'
      ? null
      : (activeContractFilter as AdminContractStatusBucket);

  if (contractTypeFilter === 'all') {
    if (statusOnly === null) {
      const s = user.contractStatusSummary;
      if (s) return s.pending + s.done + s.declined + s.draft;
      return user.amount;
    }
    return user.contractStatusSummary?.[statusOnly] ?? 0;
  }

  if (statusOnly === null) {
    return user.contractCountByKind[contractTypeFilter] ?? 0;
  }

  return (
    user.contractKindInsights?.[contractTypeFilter]?.statusSummary[
      statusOnly
    ] ?? 0
  );
}

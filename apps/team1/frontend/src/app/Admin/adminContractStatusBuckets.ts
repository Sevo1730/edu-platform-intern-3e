import { ContractStatus } from '@/generated/prisma/enums';

export type AdminContractStatusBucket =
  | 'pending'
  | 'done'
  | 'declined'
  | 'draft';

export function prismaStatusToAdminBucket(
  status: ContractStatus,
): AdminContractStatusBucket {
  switch (status) {
    case ContractStatus.DRAFT:
      return 'draft';
    case ContractStatus.SIGNED:
      return 'done';
    case ContractStatus.LOCKED:
      return 'declined';
    case ContractStatus.DISCUSSION:
    case ContractStatus.POLL:
    case ContractStatus.VERIFY:
      return 'pending';
    default:
      return 'pending';
  }
}

export const ADMIN_CONTRACT_STATUS_ORDER: AdminContractStatusBucket[] = [
  'pending',
  'done',
  'declined',
  'draft',
];

export function emptyContractStatusSummary(): Record<
  AdminContractStatusBucket,
  number
> {
  return { pending: 0, done: 0, declined: 0, draft: 0 };
}

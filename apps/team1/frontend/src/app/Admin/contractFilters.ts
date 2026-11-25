export type ContractFilterId =
  | 'all'
  | 'pending'
  | 'done'
  | 'declined'
  | 'draft'

export const contractFilterOptions: {
  id: ContractFilterId;
  label: string;
}[] = [
  { id: 'all', label: 'Бүгд' },
  { id: 'pending', label: 'Хүлээгдэж буй' },
  { id: 'done', label: 'Дууссан' },
  { id: 'declined', label: 'Татгалзсан' },
  { id: 'draft', label: 'Ноорог' },
];

export function matchesContractFilter<
  T extends { createdContracts: number; signedContracts: number },
>(user: T, contractFilter: ContractFilterId): boolean {
  switch (contractFilter) {
    case 'all':
      return true;
    case 'pending':
      return user.createdContracts > 0;
    case 'done':
      return user.signedContracts > 0;
    case 'declined':
      return user.signedContracts === 0;
    case 'draft':
      return user.createdContracts > user.signedContracts;
    default:
      return true;
  }
}

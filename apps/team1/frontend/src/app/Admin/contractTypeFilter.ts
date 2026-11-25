/** Prisma `ContractType` → `contractTypeToKindLabel`-тай нийцэх 4 төрөл л байна (DB-д өөр төрөл байхгүй). */
export const CONTRACT_KIND_LABELS = [
  'Ажлын гэрээ',
  'Үйлчилгээний гэрээ',
  'Нууцлалын гэрээ',
  'Түрээсийн гэрээ',
] as const;

export type ContractKindLabel = (typeof CONTRACT_KIND_LABELS)[number];

export type ContractTypeFilterValue = 'all' | ContractKindLabel;

export const contractTypeFilterOptions: {
  value: ContractTypeFilterValue;
  label: string;
}[] = [
  { value: 'all', label: 'Бүх төрөл' },
  ...CONTRACT_KIND_LABELS.map((k) => ({ value: k, label: k })),
];

export function userMatchesContractType<
  T extends { contractKinds: readonly ContractKindLabel[] },
>(user: T, filter: ContractTypeFilterValue): boolean {
  if (filter === 'all') return true;
  return user.contractKinds.includes(filter);
}

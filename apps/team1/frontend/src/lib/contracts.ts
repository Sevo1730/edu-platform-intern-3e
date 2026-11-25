import {
  ContractStatus,
  ContractType,
  FileType,
} from '@/generated/prisma/enums';

export const CATEGORY_OPTIONS = [
  'Худалдах',
  'Түрээс',
  'Үйлчилгээ',
  'Хамтын ажиллагаа',
  'Нууцлал',
  'Бусад',
] as const;

export type CategoryLabel = (typeof CATEGORY_OPTIONS)[number];

export type DashboardContractStatus =
  | 'pending'
  | 'done'
  | 'declined'
  | 'draft';

export type DashboardContract = {
  id: string;
  name: string;
  category: CategoryLabel;
  status: DashboardContractStatus;
  canDelete?: boolean;
  participants: number;
  maxParticipants: number;
  lastUpdated: string;
  joinCode: string;
};

const categoryToTypeMap: Record<CategoryLabel, ContractType> = {
  Худалдах: ContractType.TWO_PARTY,
  Түрээс: ContractType.TWO_PARTY,
  Үйлчилгээ: ContractType.SERVICE,
  'Хамтын ажиллагаа': ContractType.CUSTOM,
  Нууцлал: ContractType.GUARANTEE,
  Бусад: ContractType.CUSTOM,
};

const typeToCategoryMap: Record<ContractType, CategoryLabel> = {
  [ContractType.TWO_PARTY]: 'Худалдах',
  [ContractType.GUARANTEE]: 'Нууцлал',
  [ContractType.SERVICE]: 'Үйлчилгээ',
  [ContractType.CUSTOM]: 'Бусад',
};

const contractStatusMap: Record<ContractStatus, DashboardContractStatus> = {
  [ContractStatus.DRAFT]: 'draft',
  [ContractStatus.DISCUSSION]: 'pending',
  [ContractStatus.POLL]: 'pending',
  [ContractStatus.VERIFY]: 'pending',
  [ContractStatus.LOCKED]: 'declined',
  [ContractStatus.SIGNED]: 'done',
};

export function categoryToContractType(category: string): ContractType {
  if (category in categoryToTypeMap) {
    return categoryToTypeMap[category as CategoryLabel];
  }

  return ContractType.CUSTOM;
}

export function contractTypeToCategory(type: ContractType): CategoryLabel {
  return typeToCategoryMap[type] ?? 'Бусад';
}

export function contractStatusToDashboardStatus(
  status: ContractStatus,
): DashboardContractStatus {
  return contractStatusMap[status] ?? 'draft';
}

export function fileNameToFileType(fileName: string): FileType {
  const extension = fileName.split('.').pop()?.toLowerCase();

  if (extension === 'xls' || extension === 'xlsx') {
    return FileType.EXCEL;
  }

  return FileType.WORD;
}

export function formatDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

import type { ContractType } from '@/generated/prisma/enums';

import type { ContractKindLabel } from './contractTypeFilter';

const CONTRACT_TYPE_TO_KIND: Record<ContractType, ContractKindLabel> = {
  TWO_PARTY: 'Ажлын гэрээ',
  GUARANTEE: 'Түрээсийн гэрээ',
  SERVICE: 'Үйлчилгээний гэрээ',
  CUSTOM: 'Нууцлалын гэрээ',
};

export function contractTypeToKindLabel(type: ContractType): ContractKindLabel {
  return CONTRACT_TYPE_TO_KIND[type];
}

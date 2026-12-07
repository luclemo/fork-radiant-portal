import type { OccurrenceScenario } from '@/components/base/pedigree/occurrence-pedigree-prototype';

const METRICS = { qualityDepth: 14.2, adAlt: 10, adTotal: 27 };

export const FAMILY: OccurrenceScenario = {
  ...METRICS,
  transmission: 'autosomal_dominant_de_novo',
  parentalOrigin: 'DENOVO',
  proband: { sex: 'male', affected: true, sample: 'DM189234', zygosity: 'HET', gq: 99 },
  father: { sex: 'male', affected: false, sample: 'DM189236', zygosity: 'WT', gq: 99 },
  mother: { sex: 'female', affected: false, sample: 'DM189235', zygosity: 'WT', gq: 15 },
};

export const DUO: OccurrenceScenario = {
  ...METRICS,
  transmission: 'unknown_father_genotype',
  parentalOrigin: 'POSSIBLE_DENOVO',
  proband: { sex: 'male', affected: true, sample: 'DM189234', zygosity: 'HET', gq: 99 },
  father: { sex: 'male', affected: false, sequenced: false },
  mother: { sex: 'female', affected: false, sample: 'DM189235', zygosity: 'WT', gq: 15 },
};

export const SOLO: OccurrenceScenario = {
  ...METRICS,
  proband: { sex: 'male', affected: true, sample: 'DM189234', zygosity: 'HET', gq: 15 },
};

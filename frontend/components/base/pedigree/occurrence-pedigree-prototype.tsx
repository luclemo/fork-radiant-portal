// STAND-IN: design prototype of the germline occurrence card with a pedigree. Lives in base/ so Tailwind scans it.
import type { PedigreeSex } from '@/components/base/pedigree/pedigree-diagram';
import {
  type PedigreePerson,
  StandInOccurrencePedigree,
  type Zygosity,
} from '@/components/base/pedigree/pedigree-stand-ins';
import SliderOccurrenceDetailsCard from '@/components/base/slider/slider-occurrence-details-card';
import { useI18n } from '@/components/hooks/i18n';

export type MockPerson = {
  sex: PedigreeSex;
  affected: boolean;
  sequenced?: boolean;
  sample?: string;
  zygosity?: Zygosity;
  gq?: number;
};

export type OccurrenceScenario = {
  transmission?: string;
  parentalOrigin?: string;
  proband: MockPerson;
  father?: MockPerson;
  mother?: MockPerson;
  qualityDepth: number;
  adAlt: number;
  adTotal: number;
};

type Relation = 'proband' | 'father' | 'mother';

export function OccurrencePedigreePrototype({ scenario, width }: { scenario: OccurrenceScenario; width: number }) {
  const { t } = useI18n();
  const toPerson = (key: Relation, person: MockPerson): PedigreePerson => ({
    key,
    label: t(`common.relationships.${key}`),
    sex: person.sex,
    isProband: key === 'proband',
    isAffected: person.affected,
    isSequenced: person.sequenced !== false,
    sample: person.sample,
    zygosity: person.zygosity,
    gq: person.gq,
  });
  const { father, mother, proband } = scenario;
  const pedigree = father && mother && (
    <StandInOccurrencePedigree
      father={toPerson('father', father)}
      mother={toPerson('mother', mother)}
      proband={toPerson('proband', proband)}
    />
  );

  return (
    <div className="bg-muted p-6" style={{ width }}>
      <SliderOccurrenceDetailsCard
        caseId={1}
        seqId={1}
        locus="5-141178734-GTC-G"
        start={141178734}
        chromosome="5"
        has_igv_files
        relationshipToProband="proband"
        layout="pedigree"
        pedigree={pedigree || undefined}
        zygosity={proband.zygosity}
        transmission={scenario.transmission}
        parental_origin={scenario.parentalOrigin}
        genotype_quality={proband.gq}
        quality_depth={scenario.qualityDepth}
        ad_alt={scenario.adAlt}
        ad_total={scenario.adTotal}
        filter="PASS"
      />
    </div>
  );
}

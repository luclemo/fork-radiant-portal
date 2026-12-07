/* eslint-disable complexity */
import { useId, useState } from 'react';
import { FlipVertical2, Triangle, Users } from 'lucide-react';

import TransmissionModeBadge from '@/components/base/badges/transmission-mode-badge';
import PedigreeFemaleNotAffectedIcon from '@/components/base/icons/pedigree-female-not-affected-icon';
import PedigreeMaleNotAffectedIcon from '@/components/base/icons/pedigree-male-not-affected-icon';
import ShapeTriangleUpIcon from '@/components/base/icons/shape-triangle-up-icon';
import IGVDialog from '@/components/base/igv/igv-dialog';
import { GqIndicator } from '@/components/base/pedigree/pedigree-stand-ins';
import { Badge } from '@/components/base/shadcn/badge';
import { Button } from '@/components/base/shadcn/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/base/shadcn/tooltip';
import { DescriptionRow, DescriptionSection } from '@/components/base/slider/description';
import SliderCard from '@/components/base/slider/slider-card';
import { useI18n } from '@/components/hooks/i18n';
import { thousandNumberFormat } from '@/components/lib/number-format';
import { replaceUnderscore, titleCase } from '@/components/lib/string-format';

import EmptyField from '../information/empty-field';

type SliderOccurrenceDetailsCardProps = {
  caseId: number;
  seqId: number;
  locus: string;
  start?: number;
  chromosome?: string;
  zygosity?: string;
  transmission?: string;
  parental_origin?: string;
  genotype_quality?: number;
  filter?: string;
  quality_depth?: number;
  relationshipToProband?: string;
  father_calls?: number[];
  mother_calls?: number[];
  ad_alt?: number;
  ad_total?: number;
  sq?: number;
  aq?: number;
  has_igv_files?: boolean;
  somatic?: boolean;
  // STAND-IN: prototype switch for the germline card with a pedigree; without `pedigree` it shows the solo layout
  layout?: 'default' | 'pedigree';
  pedigree?: React.ReactNode;
};

const PARENTAL_ORIGINS = [
  'denovo',
  'mother',
  'father',
  'both',
  'ambiguous',
  'possible_denovo',
  'possible_mother',
  'possible_father',
  'unknown',
];

function getParentalOriginLabel(value: string, t: (key: string) => string) {
  const key = value.toLowerCase();
  if (PARENTAL_ORIGINS.includes(key)) {
    return t(`preview_sheet.occurrence_details.sections.inheritance.parental_origin_values.${key}`);
  }
  return titleCase(replaceUnderscore(value));
}

function getFilterValue(filter: string | undefined, t: (key: string) => string): React.ReactNode {
  if (!filter) return <EmptyField />;

  if (filter === 'PASS') {
    return <Badge variant="green">{t('preview_sheet.occurrence_details.sections.metrics.pass')}</Badge>;
  }
  return <Badge variant="red">{t('preview_sheet.occurrence_details.sections.metrics.fail')}</Badge>;
}

function getGenotypeQuality(genotypeQuality?: number): React.ReactNode {
  if (!genotypeQuality || genotypeQuality <= 0) return <EmptyField />;

  return (
    <span className="inline-flex gap-1 items-center">
      {genotypeQuality >= 20 ? (
        <Triangle strokeWidth={1.5} className={`w-[13px] h-[13px] text-opacity-50`} />
      ) : (
        <ShapeTriangleUpIcon className="w-[13px] h-[13px] text-destructive" />
      )}
      {thousandNumberFormat(genotypeQuality)}
    </span>
  );
}

const SliderOccurrenceDetailsCard = ({
  caseId,
  seqId,
  locus,
  start,
  chromosome,
  zygosity,
  transmission,
  parental_origin,
  genotype_quality,
  quality_depth,
  relationshipToProband,
  filter,
  father_calls,
  mother_calls,
  ad_alt,
  ad_total,
  sq,
  aq,
  has_igv_files = false,
  somatic = false,
  layout = 'default',
  pedigree,
}: SliderOccurrenceDetailsCardProps) => {
  const { t } = useI18n();
  const igvDisabledReasonId = useId();
  const [igvOpen, setIGVOpen] = useState<boolean>(false);

  const filterValue = getFilterValue(filter, t);

  let actions = undefined;
  if (has_igv_files && start && chromosome) {
    actions = (
      <IGVDialog
        context="snv"
        open={igvOpen}
        setOpen={setIGVOpen}
        caseId={caseId}
        seqId={seqId}
        locus={locus}
        start={start}
        chromosome={chromosome}
        renderTrigger={handleOpen => (
          <Button variant="outline" size="xs" onClick={handleOpen}>
            <FlipVertical2 />
            {t('preview_sheet.occurrence_details.actions.view_in_igv')}
          </Button>
        )}
      />
    );
  } else {
    actions = (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-block">
            <Button variant="outline" size="xs" disabled aria-describedby={igvDisabledReasonId}>
              <FlipVertical2 />
              {t('preview_sheet.occurrence_details.actions.view_in_igv')}
            </Button>
            <span id={igvDisabledReasonId} hidden>
              {t('variant.actions.open_in_igv_disabled_tooltip')}
            </span>
          </span>
        </TooltipTrigger>
        <TooltipContent>{t('variant.actions.open_in_igv_disabled_tooltip')}</TooltipContent>
      </Tooltip>
    );
  }

  const inheritanceSection = (
    <DescriptionSection
      title={t('preview_sheet.occurrence_details.sections.inheritance.title')}
      values={[zygosity, transmission, parental_origin]}
    >
      <DescriptionRow label={t('preview_sheet.occurrence_details.sections.inheritance.zygosity')}>
        {zygosity ? <Badge variant="outline">{zygosity}</Badge> : <EmptyField />}
      </DescriptionRow>
      <DescriptionRow label={t('preview_sheet.occurrence_details.sections.inheritance.inheritance')}>
        {transmission ? <Badge variant="outline">{titleCase(replaceUnderscore(transmission))}</Badge> : <EmptyField />}
      </DescriptionRow>
      <DescriptionRow label={t('preview_sheet.occurrence_details.sections.inheritance.parental_origin')}>
        {parental_origin ? (
          <Badge variant="outline">{titleCase(replaceUnderscore(parental_origin))}</Badge>
        ) : (
          <EmptyField />
        )}
      </DescriptionRow>
    </DescriptionSection>
  );

  // only proband has father and mother call
  const familySection = relationshipToProband === 'proband' && (
    <DescriptionSection title="Family">
      <DescriptionRow
        label={
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex gap-1 items-center">
                {t('preview_sheet.occurrence_details.sections.family.father_genotype')}{' '}
                <PedigreeMaleNotAffectedIcon size={13} />
                <span className="sr-only">
                  {father_calls && father_calls[0] > 0
                    ? t('preview_sheet.occurrence_details.sections.family.affected_tooltip')
                    : t('preview_sheet.occurrence_details.sections.family.not_affected_tooltip')}
                </span>
              </span>
            </TooltipTrigger>
            <TooltipContent>
              {father_calls && father_calls[0] > 0
                ? t('preview_sheet.occurrence_details.sections.family.affected_tooltip')
                : t('preview_sheet.occurrence_details.sections.family.not_affected_tooltip')}
            </TooltipContent>
          </Tooltip>
        }
      >
        {father_calls ? <span className="font-mono">{`${father_calls[0]}/${father_calls[1]}`}</span> : <EmptyField />}
      </DescriptionRow>
      <DescriptionRow
        label={
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex gap-1 items-center">
                {t('preview_sheet.occurrence_details.sections.family.mother_genotype')}{' '}
                <PedigreeFemaleNotAffectedIcon size={13} />
                <span className="sr-only">
                  {mother_calls && mother_calls[0] > 0
                    ? t('preview_sheet.occurrence_details.sections.family.affected_tooltip')
                    : t('preview_sheet.occurrence_details.sections.family.not_affected_tooltip')}
                </span>
              </span>
            </TooltipTrigger>
            <TooltipContent>
              {mother_calls && mother_calls[0] > 0
                ? t('preview_sheet.occurrence_details.sections.family.affected_tooltip')
                : t('preview_sheet.occurrence_details.sections.family.not_affected_tooltip')}
            </TooltipContent>
          </Tooltip>
        }
      >
        {mother_calls ? <span className="font-mono">{`${mother_calls[0]}/${mother_calls[1]}`}</span> : <EmptyField />}
      </DescriptionRow>
    </DescriptionSection>
  );

  const metricsSection = (
    <div className="flex flex-col gap-4 grow max-w-full sm:max-w-72 min-w-56">
      <DescriptionSection title="Metrics" values={[ad_alt, ad_total, genotype_quality, filter, sq, aq]}>
        <DescriptionRow label={t('preview_sheet.occurrence_details.sections.metrics.quality_depth')}>
          {quality_depth ? <span className="font-mono">{thousandNumberFormat(quality_depth)}</span> : <EmptyField />}
        </DescriptionRow>
        <DescriptionRow label={t('preview_sheet.occurrence_details.sections.metrics.allele_depth_alt')}>
          {ad_alt ? <span className="font-mono">{thousandNumberFormat(ad_alt)}</span> : <EmptyField />}
        </DescriptionRow>
        <DescriptionRow label={t('preview_sheet.occurrence_details.sections.metrics.total_depth_alt_ref')}>
          {ad_total ? <span className="font-mono">{thousandNumberFormat(ad_total)}</span> : <EmptyField />}
        </DescriptionRow>
        {somatic && (
          <>
            <DescriptionRow label={t('preview_sheet.occurrence_details.sections.metrics.sq')}>
              {sq ? <span className="font-mono">{thousandNumberFormat(sq)}</span> : <EmptyField />}
            </DescriptionRow>
            <DescriptionRow label={t('preview_sheet.occurrence_details.sections.metrics.aq')}>
              {aq ? <span className="font-mono">{thousandNumberFormat(aq)}</span> : <EmptyField />}
            </DescriptionRow>
          </>
        )}
        {genotype_quality && (
          <DescriptionRow label={t('preview_sheet.occurrence_details.sections.metrics.genotype_quality')}>
            {getGenotypeQuality(genotype_quality)}
          </DescriptionRow>
        )}
        <DescriptionRow label={t('preview_sheet.occurrence_details.sections.metrics.filter')}>
          {filterValue}
        </DescriptionRow>
      </DescriptionSection>
    </div>
  );

  if (!somatic && layout === 'pedigree') {
    const inheritancePrefix = 'preview_sheet.occurrence_details.sections.inheritance';
    const metricsPrefix = 'preview_sheet.occurrence_details.sections.metrics';
    const pedigreeInheritance = (
      <DescriptionSection title={t(`${inheritancePrefix}.title`)}>
        {!pedigree && (
          <DescriptionRow label={t(`${inheritancePrefix}.zygosity`)}>
            {zygosity ? <Badge variant="outline">{zygosity}</Badge> : <EmptyField />}
          </DescriptionRow>
        )}
        <DescriptionRow label={t(`${inheritancePrefix}.mode`)}>
          {transmission ? <TransmissionModeBadge value={transmission} variant="outline" /> : <EmptyField />}
        </DescriptionRow>
        <DescriptionRow label={t(`${inheritancePrefix}.origin`)}>
          {parental_origin ? (
            <Badge variant="outline">{getParentalOriginLabel(parental_origin, t)}</Badge>
          ) : (
            <EmptyField />
          )}
        </DescriptionRow>
      </DescriptionSection>
    );
    const pedigreeMetrics = (
      <DescriptionSection title={t(`${metricsPrefix}.title`)}>
        <DescriptionRow label={t(`${metricsPrefix}.filter`)}>{filterValue}</DescriptionRow>
        {!pedigree && (
          <DescriptionRow label={t(`${metricsPrefix}.gq`)}>
            {genotype_quality !== undefined ? <GqIndicator gq={genotype_quality} /> : <EmptyField />}
          </DescriptionRow>
        )}
        <DescriptionRow label={t(`${metricsPrefix}.quality_depth`)}>
          {quality_depth ? <span className="font-mono">{thousandNumberFormat(quality_depth)}</span> : <EmptyField />}
        </DescriptionRow>
        <DescriptionRow label={t(`${metricsPrefix}.allele_depth_alt`)}>
          {ad_alt ? <span className="font-mono">{thousandNumberFormat(ad_alt)}</span> : <EmptyField />}
        </DescriptionRow>
        <DescriptionRow label={t(`${metricsPrefix}.total_depth_alt_ref`)}>
          {ad_total ? <span className="font-mono">{thousandNumberFormat(ad_total)}</span> : <EmptyField />}
        </DescriptionRow>
      </DescriptionSection>
    );

    return (
      <SliderCard icon={Users} title={t('preview_sheet.occurrence_details.title')} actions={actions}>
        <div className="@container rounded-md w-full border">
          {pedigree ? (
            <div className="grid items-center gap-x-6 gap-y-10 px-3 py-4 @xl:grid-cols-[1fr_minmax(13rem,15.75rem)]">
              <div className="flex justify-center">{pedigree}</div>
              <div className="flex flex-col gap-3">
                {pedigreeInheritance}
                {pedigreeMetrics}
              </div>
            </div>
          ) : (
            <div className="grid items-start gap-6 p-3 @xl:grid-cols-2 @xl:gap-20">
              {pedigreeInheritance}
              {pedigreeMetrics}
            </div>
          )}
        </div>
      </SliderCard>
    );
  }

  return (
    <SliderCard icon={Users} title={t('preview_sheet.occurrence_details.title')} actions={actions}>
      <div className="rounded-md w-full border">
        <div className="size-full">
          {!somatic && (
            <div className="flex flex-wrap gap-4 sm:gap-20 items-start p-3 w-full">
              <div className="flex flex-col gap-4 grow max-w-full sm:max-w-72 min-w-56">
                {inheritanceSection}
                {familySection}
              </div>
              {metricsSection}
            </div>
          )}
          {somatic && (
            <div className="flex flex-wrap gap-4 sm:gap-20 items-start p-3 w-full">
              {metricsSection}
              <div className="flex flex-col gap-4 grow max-w-full sm:max-w-72 min-w-56">{inheritanceSection}</div>
            </div>
          )}
        </div>
      </div>
    </SliderCard>
  );
};

export default SliderOccurrenceDetailsCard;

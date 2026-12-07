// STAND-IN: design prototype only. Each export stands for a piece the design system does not have yet.
import type { ComponentType, SVGProps } from 'react';

import PedigreeFemaleAffectedIcon from '@/components/base/icons/pedigree-female-affected-icon';
import PedigreeFemaleNotAffectedIcon from '@/components/base/icons/pedigree-female-not-affected-icon';
import PedigreeFemaleNotSequencedIcon from '@/components/base/icons/pedigree-female-not-sequenced-icon';
import PedigreeFemaleProbandAffectedIcon from '@/components/base/icons/pedigree-female-proband-affected-icon';
import PedigreeFemaleProbandIcon from '@/components/base/icons/pedigree-female-proband-icon';
import PedigreeMaleAffectedIcon from '@/components/base/icons/pedigree-male-affected-icon';
import PedigreeMaleNotAffectedIcon from '@/components/base/icons/pedigree-male-not-affected-icon';
import PedigreeMaleNotSequencedIcon from '@/components/base/icons/pedigree-male-not-sequenced-icon';
import PedigreeMaleProbandAffectedIcon from '@/components/base/icons/pedigree-male-proband-affected-icon';
import PedigreeMaleProbandIcon from '@/components/base/icons/pedigree-male-proband-icon';
import PedigreeUnknownAffectedIcon from '@/components/base/icons/pedigree-unknown-affected-icon';
import PedigreeUnknownNotAffectedIcon from '@/components/base/icons/pedigree-unknown-not-affected-icon';
import PedigreeUnknownNotSequencedIcon from '@/components/base/icons/pedigree-unknown-not-sequenced-icon';
import PedigreeUnknownProbandAffectedIcon from '@/components/base/icons/pedigree-unknown-proband-affected-icon';
import PedigreeUnknownProbandIcon from '@/components/base/icons/pedigree-unknown-proband-icon';
import ShapeTriangleDownIcon from '@/components/base/icons/shape-triangle-down-icon';
import type { IconType } from '@/components/base/icons/types';
import type { PedigreeMember, PedigreeSex } from '@/components/base/pedigree/pedigree-diagram';
import { Badge } from '@/components/base/shadcn/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/base/shadcn/tooltip';
import { useI18n } from '@/components/hooks/i18n';
import { cn } from '@/components/lib/utils';

type Variant = 'notAffected' | 'affected' | 'notSequenced' | 'proband' | 'probandAffected';

const ICONS: Record<PedigreeSex, Record<Variant, ComponentType<IconType>>> = {
  male: {
    notAffected: PedigreeMaleNotAffectedIcon,
    affected: PedigreeMaleAffectedIcon,
    notSequenced: PedigreeMaleNotSequencedIcon,
    proband: PedigreeMaleProbandIcon,
    probandAffected: PedigreeMaleProbandAffectedIcon,
  },
  female: {
    notAffected: PedigreeFemaleNotAffectedIcon,
    affected: PedigreeFemaleAffectedIcon,
    notSequenced: PedigreeFemaleNotSequencedIcon,
    proband: PedigreeFemaleProbandIcon,
    probandAffected: PedigreeFemaleProbandAffectedIcon,
  },
  unknown: {
    notAffected: PedigreeUnknownNotAffectedIcon,
    affected: PedigreeUnknownAffectedIcon,
    notSequenced: PedigreeUnknownNotSequencedIcon,
    proband: PedigreeUnknownProbandIcon,
    probandAffected: PedigreeUnknownProbandAffectedIcon,
  },
};

type SvgPosition = Pick<SVGProps<SVGSVGElement>, 'x' | 'y'>;

function PedigreeIcon({ member, size = 16, ...position }: { member: PedigreeMember; size?: number } & SvgPosition) {
  let variant: Variant = member.isAffected ? 'affected' : 'notAffected';
  if (member.isProband) variant = member.isAffected ? 'probandAffected' : 'proband';
  else if (member.isSequenced === false) variant = 'notSequenced';
  const Icon = ICONS[member.sex][variant];

  return <Icon size={size} className="text-foreground" {...position} />;
}

export type Zygosity = 'HET' | 'HOM' | 'HEM' | 'WT' | 'UNK';

/** STAND-IN (zygosity badge on a pedigree member): code in an outline badge, full word on hover and for screen readers. */
export function ZygosityBadge({ zygosity }: { zygosity: Zygosity }) {
  const { t } = useI18n();
  const label = t(`common.facets.values.zygosity.${zygosity.toLowerCase()}`);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge variant="outline">
          <span aria-hidden>{zygosity}</span>
          <span className="sr-only">{label}</span>
        </Badge>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export type GqLevel = 'high' | 'moderate' | 'low';

// TODO: thresholds are placeholders until the GQ levels are confirmed
export function getGqLevel(gq: number): GqLevel {
  if (gq < 20) return 'low';
  if (gq < 60) return 'moderate';
  return 'high';
}

/** STAND-IN (GQ indicator): value alone when high, grey ▼ when moderate, red ▼ and red text when low. */
export function GqIndicator({ gq, withLabel = false }: { gq: number; withLabel?: boolean }) {
  const { t } = useI18n();
  const level = getGqLevel(gq);
  const levelLabel = t(`preview_sheet.occurrence_details.sections.family.gq_level.${level}`);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={cn('inline-flex items-center gap-1 whitespace-nowrap', {
            'text-destructive font-medium': level === 'low',
          })}
        >
          {level !== 'high' && (
            <ShapeTriangleDownIcon
              size={10}
              aria-hidden
              className={level === 'low' ? 'text-destructive' : 'text-muted-foreground'}
            />
          )}
          {withLabel && <span>{t('preview_sheet.occurrence_details.sections.metrics.gq')}</span>}
          <span className={cn(!withLabel && 'font-mono')}>{gq}</span>
          <span className="sr-only">{levelLabel}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent>
        {t('preview_sheet.occurrence_details.sections.family.gq_tooltip')} : {levelLabel}
      </TooltipContent>
    </Tooltip>
  );
}

export type PedigreePerson = PedigreeMember & {
  sample?: string;
  zygosity?: Zygosity;
  gq?: number;
};

const ICON_SIZE = 36;
const SHAPE_HALF = (ICON_SIZE * 10) / 24;
const COUPLE_GAP = 180;
const TOP_ROW_Y = 24;
const BOTTOM_ROW_Y = 132;
const NODE_WIDTH = 140;
const WIDTH = COUPLE_GAP + NODE_WIDTH;
const HEIGHT = 222;

function MemberCaption({ person }: { person: PedigreePerson }) {
  const { t } = useI18n();
  const notSequenced = person.isSequenced === false;

  return (
    <div className="flex flex-col items-center whitespace-nowrap text-center">
      {!notSequenced && person.zygosity && (
        <div className="mb-1">
          <ZygosityBadge zygosity={person.zygosity} />
        </div>
      )}
      <span className={cn('text-sm leading-5', person.isProband && 'font-semibold')}>{person.label}</span>
      <span className="text-xs leading-4 text-muted-foreground">
        {notSequenced ? (
          t('preview_sheet.occurrence_details.sections.family.not_sequenced', {
            context: person.sex === 'female' ? 'female' : undefined,
          })
        ) : (
          <>
            {person.sample}
            {person.gq !== undefined && (
              <>
                {' · '}
                <GqIndicator gq={person.gq} withLabel />
              </>
            )}
          </>
        )}
      </span>
    </div>
  );
}

type TrioProps = {
  father: PedigreePerson;
  mother: PedigreePerson;
  proband: PedigreePerson;
};

/**
 * STAND-IN (pedigree with a value slot per member): same geometry and symbols as PedigreeDiagram,
 * which only takes text labels.
 */
export function StandInOccurrencePedigree({ father, mother, proband }: TrioProps) {
  const middle = WIDTH / 2;
  const fatherX = middle - COUPLE_GAP / 2;
  const motherX = middle + COUPLE_GAP / 2;
  const nodes: [PedigreePerson, number, number][] = [
    [father, fatherX, TOP_ROW_Y],
    [mother, motherX, TOP_ROW_Y],
    [proband, middle, BOTTOM_ROW_Y],
  ];

  return (
    <div className="relative shrink-0" style={{ width: WIDTH, height: HEIGHT }}>
      <svg aria-hidden width={WIDTH} height={HEIGHT} className="absolute inset-0 overflow-visible">
        <g className="stroke-muted-foreground" strokeWidth={2}>
          <line x1={fatherX + SHAPE_HALF} y1={TOP_ROW_Y} x2={motherX - SHAPE_HALF} y2={TOP_ROW_Y} />
          <line x1={middle} y1={TOP_ROW_Y} x2={middle} y2={BOTTOM_ROW_Y - SHAPE_HALF} />
        </g>
        {nodes.map(([person, x, y]) => (
          <PedigreeIcon key={person.key} member={person} size={ICON_SIZE} x={x - ICON_SIZE / 2} y={y - ICON_SIZE / 2} />
        ))}
      </svg>
      <ul className="contents">
        {nodes.map(([person, x, y]) => (
          <li
            key={person.key}
            className="absolute"
            style={{ left: x - NODE_WIDTH / 2, top: y + SHAPE_HALF + 6, width: NODE_WIDTH }}
          >
            <MemberCaption person={person} />
          </li>
        ))}
      </ul>
    </div>
  );
}

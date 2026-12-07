import type { Meta, StoryObj } from '@storybook/react-vite';

import { OccurrencePedigreePrototype } from '@/components/base/pedigree/occurrence-pedigree-prototype';

import { DUO, FAMILY, SOLO } from './occurrence-pedigree-mock';

const DRAWER_WIDTH = 768;
const NARROW_WIDTH = 575;

const meta = {
  title: 'Prototypes/Occurrence Pedigree',
  component: OccurrencePedigreePrototype,
  parameters: { layout: 'padded' },
  argTypes: {
    scenario: { table: { disable: true } },
    width: { control: { type: 'range', min: 360, max: 960, step: 1 } },
  },
  args: { scenario: FAMILY, width: DRAWER_WIDTH },
} satisfies Meta<typeof OccurrencePedigreePrototype>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Family: Story = { args: { scenario: FAMILY } };

export const Duo: Story = { args: { scenario: DUO } };

export const Solo: Story = { args: { scenario: SOLO } };

export const FamilyNarrow: Story = { name: 'Family · narrow', args: { scenario: FAMILY, width: NARROW_WIDTH } };

export const DuoNarrow: Story = { name: 'Duo · narrow', args: { scenario: DUO, width: NARROW_WIDTH } };

export const SoloNarrow: Story = { name: 'Solo · narrow', args: { scenario: SOLO, width: NARROW_WIDTH } };

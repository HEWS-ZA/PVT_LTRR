export type FlowerKind = 'tulip' | 'lily';
export type FlowerPalette = 'purple' | 'blue';

export interface ParagraphDividerSpec {
  id: string;
  sectionIndex: number;
  afterLineIndex: number;
  kind: FlowerKind;
  palette: FlowerPalette;
  sizePx: number;
  tiltDeg: number;
  swayRangeDeg: number;
  swayDurationMs: number;
  /** Optional second smaller companion stem (tulip + lily pairing) */
  companion?: {
    kind: FlowerKind;
    palette: FlowerPalette;
    sizePx: number;
    tiltDeg: number;
  };
}

export interface DriftingPetalSpec {
  id: string;
  palette: FlowerPalette;
  /** Starting X position as % of viewport width (kept safely inside 18%–82%) */
  startLeftPct: number;
  /** Starting Y position as % of viewport height */
  startTopPct: number;
  /** Horizontal drift in pixels */
  driftX: number;
  /** Vertical fall distance in pixels */
  fallY: number;
  /** Total spin angle in degrees */
  rotateDeg: number;
  scale: number;
  durationMs: number;
  delayMs: number;
}

/**
 * Botanical ink placements between paragraphs.
 * Keeps every paragraph divider strictly between 20px and 28px and never edits letter prose.
 */
export const PARAGRAPH_DIVIDERS: ParagraphDividerSpec[] = [
  {
    id: 'div-s0-l2',
    sectionIndex: 0,
    afterLineIndex: 2,
    kind: 'tulip',
    palette: 'purple',
    sizePx: 24,
    tiltDeg: -3,
    swayRangeDeg: 2.2,
    swayDurationMs: 4200,
    companion: {
      kind: 'lily',
      palette: 'blue',
      sizePx: 21,
      tiltDeg: 7,
    },
  },
  {
    id: 'div-s0-l4',
    sectionIndex: 0,
    afterLineIndex: 4,
    kind: 'lily',
    palette: 'blue',
    sizePx: 25,
    tiltDeg: 2.5,
    swayRangeDeg: 2.4,
    swayDurationMs: 4600,
  },
  {
    id: 'div-s1-gap',
    sectionIndex: 0,
    afterLineIndex: 6,
    kind: 'tulip',
    palette: 'blue',
    sizePx: 24,
    tiltDeg: 4,
    swayRangeDeg: 2.0,
    swayDurationMs: 4400,
    companion: {
      kind: 'tulip',
      palette: 'purple',
      sizePx: 20,
      tiltDeg: -8,
    },
  },
  {
    id: 'div-s1-l1',
    sectionIndex: 1,
    afterLineIndex: 1,
    kind: 'lily',
    palette: 'purple',
    sizePx: 25,
    tiltDeg: -2,
    swayRangeDeg: 2.3,
    swayDurationMs: 4800,
  },
  {
    id: 'div-s2-gap',
    sectionIndex: 1,
    afterLineIndex: 2,
    kind: 'tulip',
    palette: 'purple',
    sizePx: 23,
    tiltDeg: -5,
    swayRangeDeg: 2.1,
    swayDurationMs: 4300,
    companion: {
      kind: 'lily',
      palette: 'blue',
      sizePx: 21,
      tiltDeg: 6,
    },
  },
  {
    id: 'div-s2-l1',
    sectionIndex: 2,
    afterLineIndex: 1,
    kind: 'tulip',
    palette: 'blue',
    sizePx: 24,
    tiltDeg: 3,
    swayRangeDeg: 2.5,
    swayDurationMs: 4500,
  },
];

/** Maximum allowed size bounds for botanical illustrations */
export const BOTANICAL_SIZE_BOUNDS = {
  dividerMinPx: 20,
  dividerMaxPx: 28,
  cornerMaxPx: 70,
  signOffMaxPx: 70,
} as const;

/** Loose petals that drift down once from the open book and fade out */
export const DRIFTING_PETALS: DriftingPetalSpec[] = [
  {
    id: 'petal-1',
    palette: 'purple',
    startLeftPct: 28,
    startTopPct: 30,
    driftX: -24,
    fallY: 190,
    rotateDeg: 118,
    scale: 1.0,
    durationMs: 2800,
    delayMs: 0,
  },
  {
    id: 'petal-2',
    palette: 'blue',
    startLeftPct: 42,
    startTopPct: 26,
    driftX: 18,
    fallY: 220,
    rotateDeg: -145,
    scale: 0.9,
    durationMs: 3100,
    delayMs: 140,
  },
  {
    id: 'petal-3',
    palette: 'purple',
    startLeftPct: 56,
    startTopPct: 28,
    driftX: 28,
    fallY: 205,
    rotateDeg: 162,
    scale: 0.85,
    durationMs: 2950,
    delayMs: 260,
  },
  {
    id: 'petal-4',
    palette: 'blue',
    startLeftPct: 68,
    startTopPct: 32,
    driftX: -20,
    fallY: 240,
    rotateDeg: -120,
    scale: 1.05,
    durationMs: 3250,
    delayMs: 380,
  },
  {
    id: 'petal-5',
    palette: 'purple',
    startLeftPct: 48,
    startTopPct: 24,
    driftX: -14,
    fallY: 265,
    rotateDeg: 185,
    scale: 0.78,
    durationMs: 3400,
    delayMs: 520,
  },
  {
    id: 'petal-6',
    palette: 'blue',
    startLeftPct: 35,
    startTopPct: 34,
    driftX: 22,
    fallY: 175,
    rotateDeg: -96,
    scale: 0.82,
    durationMs: 2700,
    delayMs: 650,
  },
];

export function getDividerAfterLine(
  sectionIndex: number,
  lineIndex: number
): ParagraphDividerSpec | undefined {
  return PARAGRAPH_DIVIDERS.find(
    (item) =>
      item.sectionIndex === sectionIndex && item.afterLineIndex === lineIndex
  );
}

export function getFlowerColors(palette: FlowerPalette): {
  stroke: string;
  petalFill: string;
  innerFill: string;
  vein: string;
  stem: string;
  leafFill: string;
  stamen: string;
} {
  if (palette === 'blue') {
    return {
      stroke: '#4a7a9f',
      petalFill: 'rgba(155, 199, 232, 0.56)',
      innerFill: 'rgba(186, 219, 242, 0.62)',
      vein: '#3d6b91',
      stem: '#4e6b52',
      leafFill: 'rgba(94, 126, 98, 0.24)',
      stamen: '#8b6a3c',
    };
  }
  return {
    stroke: '#3c1857',
    petalFill: 'rgba(84, 38, 120, 0.42)',
    innerFill: 'rgba(116, 66, 152, 0.38)',
    vein: '#2e1245',
    stem: '#4e6b52',
    leafFill: 'rgba(94, 126, 98, 0.24)',
    stamen: '#8b6a3c',
  };
}

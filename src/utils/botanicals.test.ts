import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOTANICAL_SIZE_BOUNDS,
  DRIFTING_PETALS,
  PARAGRAPH_DIVIDERS,
  getDividerAfterLine,
  getFlowerColors,
} from './botanicals';
import { LETTER_CONTENT } from '../letter';
import { parseParagraphLines } from './letterParser';

test('all paragraph dividers fit strictly inside 20px-28px and valid line indices', () => {
  assert.ok(PARAGRAPH_DIVIDERS.length >= 4);

  for (const div of PARAGRAPH_DIVIDERS) {
    assert.ok(
      div.sizePx >= BOTANICAL_SIZE_BOUNDS.dividerMinPx &&
        div.sizePx <= BOTANICAL_SIZE_BOUNDS.dividerMaxPx,
      `${div.id} size ${div.sizePx}px out of 20-28px range`
    );

    if (div.companion) {
      assert.ok(
        div.companion.sizePx >= BOTANICAL_SIZE_BOUNDS.dividerMinPx &&
          div.companion.sizePx <= BOTANICAL_SIZE_BOUNDS.dividerMaxPx,
        `${div.id} companion size ${div.companion.sizePx}px out of 20-28px range`
      );
    }

    const lines = parseParagraphLines(
      LETTER_CONTENT.paragraphs[div.sectionIndex],
      'Elena',
      div.sectionIndex
    );
    assert.ok(
      div.afterLineIndex >= 0 && div.afterLineIndex < lines.length,
      `${div.id} line index ${div.afterLineIndex} invalid for section ${div.sectionIndex}`
    );
  }
});

test('dividers include both tulips and lilies in both deep purple and soft baby blue', () => {
  const kinds = new Set<string>();
  const palettes = new Set<string>();
  for (const div of PARAGRAPH_DIVIDERS) {
    kinds.add(div.kind);
    palettes.add(div.palette);
    if (div.companion) {
      kinds.add(div.companion.kind);
      palettes.add(div.companion.palette);
    }
  }
  assert.equal(kinds.has('tulip'), true);
  assert.equal(kinds.has('lily'), true);
  assert.equal(palettes.has('purple'), true);
  assert.equal(palettes.has('blue'), true);
});

test('getDividerAfterLine resolves expected placement', () => {
  const found = getDividerAfterLine(0, 2);
  assert.ok(found);
  assert.equal(found.kind, 'tulip');
  assert.equal(found.palette, 'purple');
  assert.equal(getDividerAfterLine(0, 0), undefined);
});

test('drifting petals stay horizontally centered enough to avoid overflow', () => {
  assert.ok(DRIFTING_PETALS.length >= 4 && DRIFTING_PETALS.length <= 8);
  for (const petal of DRIFTING_PETALS) {
    assert.ok(petal.startLeftPct >= 18 && petal.startLeftPct <= 82);
    assert.ok(Math.abs(petal.driftX) <= 40);
    assert.ok(petal.fallY > 100 && petal.fallY <= 300);
    assert.ok(petal.durationMs >= 2000);
  }
});

test('flower color palettes use distinct deep purple, soft baby blue, and muted green stems', () => {
  const purple = getFlowerColors('purple');
  const blue = getFlowerColors('blue');
  assert.notEqual(purple.stroke, blue.stroke);
  assert.equal(purple.stem, blue.stem);
  assert.match(purple.stem, /^#4e6b52$/i);
});

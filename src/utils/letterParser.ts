export type InkIconKind = 'heart' | 'tulip' | 'lily' | 'raindrop' | 'sweat';

export type InlineSegment =
  | { type: 'text'; value: string }
  | { type: 'icon'; icon: InkIconKind };

export interface ParsedLine {
  id: string;
  segments: InlineSegment[];
}

export type NicknameValidation =
  | { valid: true; nickname: string }
  | { valid: false; error: string };

const TOKEN_TO_ICON: Record<string, InkIconKind> = {
  heart: 'heart',
  tulip: 'tulip',
  lily: 'lily',
  raindrop: 'raindrop',
  drop: 'raindrop',
  sweat: 'sweat',
};

const ICON_TOKEN_REGEX = /\[(heart|tulip|lily|raindrop|drop|sweat)\]/gi;

export const ALLOWED_NICKNAME = 'Princess';

export function validateNickname(
  rawInput: string,
  emptyErrorMessage = 'it slipped out, put it back in',
  wrongErrorMessage = "That's not what I call you.",
  allowedNickname = ALLOWED_NICKNAME
): NicknameValidation {
  const trimmed = rawInput.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: emptyErrorMessage };
  }
  if (trimmed.toLowerCase() !== allowedNickname.trim().toLowerCase()) {
    return { valid: false, error: wrongErrorMessage };
  }
  return { valid: true, nickname: allowedNickname.trim() };
}

export function interpolateNickname(template: string, nickname: string): string {
  const cleanName = nickname.trim();
  return template.replace(/\{nickname\}/gi, cleanName);
}

export function parseInlineSegments(lineText: string): InlineSegment[] {
  const segments: InlineSegment[] = [];
  let lastIndex = 0;

  ICON_TOKEN_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null = ICON_TOKEN_REGEX.exec(lineText);

  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        value: lineText.slice(lastIndex, match.index),
      });
    }

    const tokenName = match[1].toLowerCase();
    const icon = TOKEN_TO_ICON[tokenName];
    if (icon) {
      segments.push({ type: 'icon', icon });
    }

    lastIndex = match.index + match[0].length;
    match = ICON_TOKEN_REGEX.exec(lineText);
  }

  if (lastIndex < lineText.length) {
    segments.push({
      type: 'text',
      value: lineText.slice(lastIndex),
    });
  }

  return segments;
}

export function parseParagraphLines(
  rawParagraph: string,
  nickname: string,
  paragraphIndex: number
): ParsedLine[] {
  const interpolated = interpolateNickname(rawParagraph, nickname);
  return interpolated
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line, lineIndex) => ({
      id: `p${paragraphIndex}-l${lineIndex}`,
      segments: parseInlineSegments(line),
    }));
}

export function computeSignatureDelayMs(lastParagraphLineCount: number): number {
  const perLineStaggerMs = 440;
  const lineFadeDurationMs = 900;
  return Math.max(600, (lastParagraphLineCount - 1) * perLineStaggerMs + lineFadeDurationMs);
}

const HEX_COLOR = /^#?([\da-f]{3}|[\da-f]{6})$/i;

function parseHex(hex: string): [number, number, number] {
  const match = HEX_COLOR.exec(hex.trim());
  if (!match) throw new TypeError(`Invalid hex color: ${hex}`);
  const value = match[1].length === 3
    ? [...match[1]].map((character) => character.repeat(2)).join("")
    : match[1];
  return [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16) / 255) as [number, number, number];
}

export function relativeLuminance(hex: string): number {
  const [red, green, blue] = parseHex(hex).map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(color1: string, color2: string): number {
  const first = relativeLuminance(color1);
  const second = relativeLuminance(color2);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

export function meetsWCAG_AA(textColor: string, bgColor: string, isLargeText = false): boolean {
  return contrastRatio(textColor, bgColor) >= (isLargeText ? 3 : 4.5);
}

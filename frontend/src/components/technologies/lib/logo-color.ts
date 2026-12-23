/**
 * Brand color of a logo as a CSS color, or null when the brand color is too dark to read on a dark
 * card (the logo then follows the card's text color instead).
 */
export function getLogoFill(hex: string): string | null {
  const r = parseInt(hex.slice(0, 2), 16) / 255;
  const g = parseInt(hex.slice(2, 4), 16) / 255;
  const b = parseInt(hex.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance < 0.2 ? null : `#${hex}`;
}

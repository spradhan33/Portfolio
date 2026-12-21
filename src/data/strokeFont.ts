/**
 * Single-stroke editorial fountain-pen vector font.
 * Coordinate system per glyph:
 *   capTop = 10, xHeight = 36, baseline = 80, descender = 100
 * Every stroke is authored in natural handwriting direction so
 * `path.getPointAtLength()` guides the fountain pen nib smoothly
 * along the exact ink path being drawn.
 */
export interface StrokeGlyph {
  /** Horizontal advance width in font units */
  w: number
  /** Ordered single-line SVG path definitions */
  strokes: string[]
}

export const STROKE_FONT_HEIGHT = 108
export const STROKE_BASELINE_Y = 80

export const STROKE_GLYPHS: Record<string, StrokeGlyph> = {
  // ---- Space ----
  ' ': { w: 28, strokes: [] },

  // ---- Uppercase ----
  C: {
    w: 58,
    strokes: [
      'M 52 24 C 46 11, 26 9, 15 20 C 5 31, 4 56, 15 69 C 26 81, 46 80, 53 67',
    ],
  },
  D: {
    w: 62,
    strokes: [
      'M 12 12 C 12 32, 12 58, 12 79',
      'M 8 13 C 30 9, 54 18, 54 45 C 54 71, 30 82, 8 79',
    ],
  },
  F: {
    w: 50,
    strokes: [
      'M 12 12 C 12 34, 12 58, 12 79',
      'M 10 13 C 24 12, 38 11, 46 11',
      'M 12 44 C 24 43, 33 43, 40 43',
    ],
  },
  H: {
    w: 62,
    strokes: [
      'M 11 11 C 11 33, 11 58, 11 80',
      'M 51 11 C 51 33, 51 58, 51 80',
      'M 11 45 C 25 45, 39 45, 51 45',
    ],
  },
  I: {
    w: 28,
    strokes: [
      'M 7 12 C 12 12, 17 12, 21 12',
      'M 14 12 C 14 34, 14 58, 14 79',
      'M 7 79 C 12 79, 17 79, 21 79',
    ],
  },
  S: {
    w: 54,
    strokes: [
      'M 47 23 C 44 12, 28 8, 16 15 C 6 22, 8 36, 22 42 C 36 48, 49 52, 47 67 C 45 79, 26 83, 13 76 C 9 73, 7 70, 6 66',
    ],
  },
  T: {
    w: 52,
    strokes: [
      'M 4 13 C 19 12, 34 12, 48 12',
      'M 26 13 C 26 35, 26 58, 26 80',
    ],
  },

  // ---- Lowercase ----
  a: {
    w: 44,
    strokes: [
      'M 35 44 C 29 35, 13 35, 8 48 C 4 61, 8 78, 21 79 C 31 80, 36 69, 36 56',
      'M 36 39 C 36 52, 35 66, 37 77 C 38 80, 41 80, 42 78',
    ],
  },
  b: {
    w: 46,
    strokes: [
      'M 11 10 C 11 32, 11 56, 11 79',
      'M 12 52 C 16 38, 32 34, 38 46 C 43 58, 39 76, 26 79 C 18 81, 13 76, 11 71',
    ],
  },
  c: {
    w: 40,
    strokes: [
      'M 35 46 C 30 35, 13 36, 8 50 C 4 63, 9 79, 23 79 C 30 79, 35 74, 37 69',
    ],
  },
  d: {
    w: 46,
    strokes: [
      'M 35 47 C 29 35, 13 36, 8 49 C 4 62, 9 79, 22 79 C 31 79, 35 71, 36 60',
      'M 36 10 C 36 32, 36 58, 37 79',
    ],
  },
  e: {
    w: 42,
    strokes: [
      'M 7 58 C 19 58, 30 57, 37 56 C 38 43, 29 35, 19 37 C 8 39, 5 54, 8 67 C 11 79, 26 81, 36 73',
    ],
  },
  g: {
    w: 45,
    strokes: [
      'M 35 45 C 29 35, 13 36, 8 49 C 4 61, 9 76, 22 76 C 31 76, 35 68, 36 58',
      'M 36 40 C 36 58, 36 75, 34 88 C 32 99, 17 103, 9 95',
    ],
  },
  h: {
    w: 46,
    strokes: [
      'M 11 10 C 11 32, 11 56, 11 79',
      'M 11 53 C 16 40, 29 35, 35 44 C 39 50, 38 66, 38 79',
    ],
  },
  i: {
    w: 22,
    strokes: [
      'M 11 39 C 11 52, 11 66, 11 79',
      'M 11 20 L 11.4 20.6',
    ],
  },
  l: {
    w: 22,
    strokes: [
      'M 11 10 C 11 32, 11 56, 11 79',
    ],
  },
  m: {
    w: 66,
    strokes: [
      'M 9 39 C 9 52, 9 66, 9 79',
      'M 9 52 C 13 39, 25 35, 31 44 C 33 49, 33 65, 33 79',
      'M 33 52 C 37 39, 49 35, 55 44 C 58 49, 58 65, 58 79',
    ],
  },
  n: {
    w: 46,
    strokes: [
      'M 10 39 C 10 52, 10 66, 10 79',
      'M 10 52 C 15 39, 29 35, 35 44 C 39 50, 38 66, 38 79',
    ],
  },
  o: {
    w: 45,
    strokes: [
      'M 23 37 C 10 37, 6 50, 7 62 C 8 75, 16 80, 26 79 C 36 78, 40 65, 39 53 C 38 42, 31 37, 23 37',
    ],
  },
  r: {
    w: 32,
    strokes: [
      'M 10 39 C 10 52, 10 66, 10 79',
      'M 10 54 C 13 43, 21 36, 29 39',
    ],
  },
  s: {
    w: 39,
    strokes: [
      'M 33 44 C 29 36, 15 35, 10 42 C 5 49, 10 55, 21 58 C 32 61, 37 66, 33 74 C 28 81, 13 81, 7 73',
    ],
  },
  t: {
    w: 30,
    strokes: [
      'M 15 19 C 15 39, 15 58, 15 71 C 15 78, 21 81, 27 77',
      'M 6 39 C 13 39, 20 39, 26 39',
    ],
  },
  u: {
    w: 46,
    strokes: [
      'M 10 39 C 10 52, 9 67, 13 74 C 18 81, 31 80, 36 69',
      'M 36 39 C 36 53, 36 67, 37 79',
    ],
  },
  v: {
    w: 42,
    strokes: [
      'M 6 39 C 11 53, 16 66, 21 79 C 26 66, 31 53, 37 39',
    ],
  },
  y: {
    w: 44,
    strokes: [
      'M 7 39 C 12 52, 17 65, 22 77',
      'M 37 39 C 31 55, 24 72, 17 89 C 14 96, 9 101, 5 98',
    ],
  },

  // ---- Punctuation ----
  '.': {
    w: 18,
    strokes: [
      'M 8 76 C 10 75, 12 76, 11 78 C 10 80, 7 80, 7 78 C 7 76, 7.5 76, 8 76',
    ],
  },
  '?': {
    w: 38,
    strokes: [
      'M 7 24 C 7 12, 22 8, 29 16 C 35 23, 31 33, 24 39 C 19 44, 18 50, 18 59',
      'M 18 76 C 19 75, 20.5 76, 19.5 78 C 18.5 79.5, 16.5 79, 17 77',
    ],
  },
  '’': {
    w: 16,
    strokes: [
      'M 9 16 C 10 21, 9 27, 6 31',
    ],
  },
  "'": {
    w: 16,
    strokes: [
      'M 9 16 C 10 21, 9 27, 6 31',
    ],
  },
}

/**
 * Fallback helper so any unexpected character still occupies space safely.
 */
export function getStrokeGlyph(char: string): StrokeGlyph {
  return STROKE_GLYPHS[char] ?? { w: 28, strokes: [] }
}

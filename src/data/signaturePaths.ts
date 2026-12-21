export interface SignatureStroke {
  key: string
  d: string
  transform: string
  color: string
  strokeWidth: number
}

export interface SignatureLine {
  viewBoxWidth: number
  viewBoxHeight: number
  strokes: SignatureStroke[]
}

const INK_CHARCOAL = '#16161a'
const ACCENT_TOMATO = '#ff5a36'

/**
 * Custom handwritten cursive signature for "Satyabrata."
 * Designed in viewBox (0 0 650 156) with baseline around y = 104,
 * x-height around y = 66, cap height around y = 16, descender around y = 144.
 *
 * Stroke order mimics natural fountain-pen writing:
 *   1. Expressive capital "S" with gentle variable pressure
 *   2. Connected flowing "atyabrata" (oval, stem, loop, shoulder, ligatures)
 *   3. Subtle crossbar on first "t"
 *   4. Subtle crossbar on second "t"
 *   5. Signature tomato accent period "."
 */
export const HOME_SIGNATURE_LINE: SignatureLine = {
  viewBoxWidth: 650,
  viewBoxHeight: 156,
  strokes: [
    // 1a. Capital "S" — delicate entry curve lifting into upper arch
    {
      key: 'sig-S-entry',
      d: 'M 102 31 C 94 14, 62 11, 44 24 C 31 33, 30 49, 46 58',
      transform: '',
      color: INK_CHARCOAL,
      strokeWidth: 4.8,
    },
    // 1b. Capital "S" — bolder weighted main downstroke sweeping to graceful tail
    {
      key: 'sig-S-body',
      d: 'M 46 58 C 66 69, 97 74, 92 94 C 87 111, 56 116, 30 105 C 18 100, 14 91, 20 84',
      transform: '',
      color: INK_CHARCOAL,
      strokeWidth: 5.8,
    },
    // 1c. Subtle hairline exit flourish crossing up into "a"
    {
      key: 'sig-S-link',
      d: 'M 20 84 C 32 76, 62 96, 108 102 C 118 103, 127 94, 134 80',
      transform: '',
      color: INK_CHARCOAL,
      strokeWidth: 2.8,
    },

    // 2a. Connected "a"
    {
      key: 'sig-a1',
      d: 'M 164 73 C 154 62, 136 66, 131 82 C 127 96, 135 106, 148 102 C 157 99, 163 86, 167 70 C 164 85, 163 99, 171 103 C 178 106, 188 94, 196 76',
      transform: '',
      color: INK_CHARCOAL,
      strokeWidth: 4.2,
    },

    // 2b. Connected "t" stem sweeping smoothly into "y"
    {
      key: 'sig-t1',
      d: 'M 196 76 C 204 58, 212 36, 218 22 C 213 44, 202 80, 202 96 C 202 105, 212 106, 223 95 C 228 89, 232 80, 236 72',
      transform: '',
      color: INK_CHARCOAL,
      strokeWidth: 4.4,
    },

    // 2c. Connected "y" with graceful descending loop rising into "a"
    {
      key: 'sig-y',
      d: 'M 236 72 C 231 86, 232 101, 241 102 C 251 103, 261 88, 268 70 C 261 95, 250 124, 236 141 C 227 151, 214 148, 217 136 C 221 122, 246 107, 276 96 C 284 93, 290 86, 294 79',
      transform: '',
      color: INK_CHARCOAL,
      strokeWidth: 4.1,
    },

    // 2d. Connected "a" linking cleanly up into "b"
    {
      key: 'sig-a2',
      d: 'M 322 73 C 312 62, 296 66, 291 82 C 287 96, 295 106, 307 102 C 316 99, 322 86, 326 70 C 323 85, 322 99, 330 103 C 338 106, 352 91, 362 68',
      transform: '',
      color: INK_CHARCOAL,
      strokeWidth: 4.2,
    },

    // 2e. Connected tall "b" with airy upper loop & open bowl leading into "r"
    {
      key: 'sig-b',
      d: 'M 362 68 C 374 44, 385 20, 382 14 C 379 10, 370 19, 365 36 C 357 62, 351 86, 354 99 C 357 107, 371 105, 380 94 C 387 85, 387 72, 378 69 C 370 67, 365 75, 371 82 C 378 90, 393 84, 404 71',
      transform: '',
      color: INK_CHARCOAL,
      strokeWidth: 4.3,
    },

    // 2f. Connected "r" with crisp cursive shoulder into "a"
    {
      key: 'sig-r',
      d: 'M 404 71 C 409 64, 417 65, 417 72 C 417 78, 411 91, 412 100 C 413 106, 424 103, 434 90 C 438 85, 441 79, 444 74',
      transform: '',
      color: INK_CHARCOAL,
      strokeWidth: 4.0,
    },

    // 2g. Connected "a" flowing into second "t"
    {
      key: 'sig-a3',
      d: 'M 472 73 C 462 62, 446 66, 441 82 C 437 96, 445 106, 457 102 C 466 99, 472 86, 476 70 C 473 85, 472 99, 480 103 C 488 106, 498 94, 506 76',
      transform: '',
      color: INK_CHARCOAL,
      strokeWidth: 4.2,
    },

    // 2h. Connected second "t" flowing into final "a"
    {
      key: 'sig-t2',
      d: 'M 506 76 C 514 58, 522 36, 528 23 C 522 45, 512 80, 512 96 C 512 105, 522 106, 533 95 C 538 89, 542 81, 546 74',
      transform: '',
      color: INK_CHARCOAL,
      strokeWidth: 4.4,
    },

    // 2i. Final "a" ending in a graceful tapered signature exit tail
    {
      key: 'sig-a4',
      d: 'M 573 73 C 563 62, 547 66, 542 82 C 538 96, 546 106, 558 102 C 567 99, 573 86, 577 70 C 574 86, 574 99, 582 102 C 591 105, 603 97, 616 90',
      transform: '',
      color: INK_CHARCOAL,
      strokeWidth: 4.0,
    },

    // 3. First "t" crossbar — delicate upward-right nib flick
    {
      key: 'sig-t1-bar',
      d: 'M 192 50 C 209 47, 224 44, 236 42',
      transform: '',
      color: INK_CHARCOAL,
      strokeWidth: 3.1,
    },

    // 4. Second "t" crossbar — matching confident flick
    {
      key: 'sig-t2-bar',
      d: 'M 502 51 C 520 48, 538 44, 556 41',
      transform: '',
      color: INK_CHARCOAL,
      strokeWidth: 3.1,
    },

    // 5. Signature tomato accent period "."
    {
      key: 'sig-dot',
      d: 'M 627 98 C 630 96.5, 632.5 98, 631 101 C 629.5 103.5, 626 103, 626 100 C 626 98.5, 626.5 98, 627 98',
      transform: '',
      color: ACCENT_TOMATO,
      strokeWidth: 5.4,
    },
  ],
}

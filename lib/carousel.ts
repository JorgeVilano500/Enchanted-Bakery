/** Wraps any integer into 0..count-1, so the carousel loops both ways. */
export function wrapIndex(index: number, count: number): number {
  return ((index % count) + count) % count;
}

/**
 * Position of a card relative to the focused one, in -count/2..count/2.
 * 0 = focused, -1/1 = blurred neighbours, anything else is hidden.
 * Formula from the design guide: pos = (index - current + n) % n, wrapped.
 */
export function getPosition(index: number, current: number, count: number): number {
  let pos = (index - current + count) % count;
  if (pos > count / 2) pos -= count;
  return pos;
}

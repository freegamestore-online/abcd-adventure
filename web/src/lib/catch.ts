/** Pure rules for the example "Catch" game, kept apart from Phaser so they are testable. */
export const LIVES = 3;
export const BASKET_HALF = 36;

/** Lives left after a fruit is missed. */
export function loseLife(lives: number): number {
  return Math.max(0, lives - 1);
}

/** Keep the basket fully inside the play area. */
export function clampBasket(x: number, width: number): number {
  return Math.min(width - BASKET_HALF, Math.max(BASKET_HALF, x));
}

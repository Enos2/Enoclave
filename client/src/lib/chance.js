// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/chance.js
// Purpose : Fair coin flips and dice rolls from the browser's secure random numbers.
// =============================================================================
// A whole number from 1 to "sides", every one equally likely.
export function roll(sides) {
  const limit = 2 ** 32 - (2 ** 32 % sides);
  let n;
  do [n] = crypto.getRandomValues(new Uint32Array(1));
  while (n >= limit);
  return (n % sides) + 1;
}

export const coin = () => (roll(2) === 1 ? '🪙 Heads' : '🪙 Tails');
export const die = () => `🎲 ${roll(6)}`;

// File: client/src/lib/chance.js
// End of file

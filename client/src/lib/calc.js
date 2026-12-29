// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/calc.js
// Purpose : A small, safe calculator for text such as "= 1200 / 4 + 15". It reads numbers and
//           + - * / ( ) itself and never runs the text as code.
// =============================================================================
export function calculate(text) {
  if (!/^=[\d\s.+\-*/()]+$/.test(text) || text.length > 100) return null;
  const tokens = text.slice(1).match(/\d+(\.\d+)?|[+\-*/()]/g) ?? [];
  let at = 0;

  function value() {
    const token = tokens[at++];
    if (token === '-') return -value();
    if (token === '(') {
      const inside = sum();
      return tokens[at++] === ')' ? inside : NaN;
    }
    return /^\d/.test(token ?? '') ? Number(token) : NaN;
  }
  function product() {
    let total = value();
    while (tokens[at] === '*' || tokens[at] === '/') total = tokens[at++] === '*' ? total * value() : total / value();
    return total;
  }
  function sum() {
    let total = product();
    while (tokens[at] === '+' || tokens[at] === '-') total = tokens[at++] === '+' ? total + product() : total - product();
    return total;
  }

  const result = sum();
  return at === tokens.length && Number.isFinite(result) ? Number(result.toPrecision(12)) : null;
}

// File: client/src/lib/calc.js
// End of file

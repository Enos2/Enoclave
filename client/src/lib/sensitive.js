// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/sensitive.js
// Purpose : Notices a payment card number in a text (13 to 19 digits that pass the Luhn check),
//           so the writer can think twice before sending it. It runs only on this device.
// =============================================================================
function luhn(digits) {
  let sum = 0;
  [...digits].reverse().forEach((d, i) => {
    const n = Number(d) * (i % 2 ? 2 : 1);
    sum += n > 9 ? n - 9 : n;
  });
  return sum % 10 === 0;
}

export function hasCardNumber(text) {
  return (text.match(/\d(?:[ -]?\d){12,18}/g) ?? []).some((found) => {
    const digits = found.replace(/[ -]/g, '');
    return digits.length <= 19 && !/^0+$/.test(digits) && luhn(digits);
  });
}

// File: client/src/lib/sensitive.js
// End of file
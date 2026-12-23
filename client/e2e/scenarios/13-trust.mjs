// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/13-trust.mjs
// Purpose : Verification and key-change warnings, in three real browsers. Alice and
//           Bob chat; Alice's chat shows "Not verified" with NO warning for the first key;
//           Alice opens the safety number (six groups of five digits) and marks Bob as
//           verified, and the bar says "Verified". Then Bob logs in on a NEW device (a
//           second browser for the same account), which replaces his encryption key, and
//           writes to Alice from it: Alice still reads the message (the app fetches the
//           new key), the red "safety number changed" banner appears, and the bar says
//           the verification is no longer valid. Alice accepts the change, the banner
//           goes away, and her next message reaches Bob's new device.
// =============================================================================
export const name = 'trust';
export const title = 'verification and key-change warnings';
export const timeout = 360_000;

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const hello = `hello-${t.tag}`;
  const fromPhone = `from-phone-${t.tag}`;
  const back = `back-${t.tag}`;

  await t.step('two people register and Alice writes to Bob', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(hello);
    await bob.openChat(alice.name);
    await bob.bubble(hello).waitFor();
  });
  await t.step('the first key is remembered silently and shows "Not verified"', async () => {
    await alice.page.locator('.trust-bar', { hasText: 'Not verified' }).waitFor();
    if (await alice.page.locator('.trust-alert').count()) throw new Error('a warning was shown for the first key');
  });
  await t.step('Alice compares the safety number and marks Bob as verified', async () => {
    await alice.page.locator('.trust-bar').getByRole('button', { name: 'Safety number' }).click();
    const number = await alice.page.locator('.trust-number').innerText();
    if (!/^\d{5}( \d{5}){5}$/.test(number)) throw new Error(`unexpected safety number "${number}"`);
    await alice.page.locator('.trust-body').getByRole('button', { name: 'Mark as verified' }).click();
    await alice.page.locator('.trust-bar', { hasText: '✓ Verified' }).waitFor();
  });

  const phone = await t.userAs('bob-phone', bob);
  await t.step('Bob logs in on a new device and writes to Alice from it', async () => {
    await phone.login();
    await phone.openChat(alice.name);
    await phone.send(fromPhone);
  });
  await t.step('Alice reads it and is warned that the safety number changed', async () => {
    await alice.bubble(fromPhone).waitFor();
    await alice.page.locator('.trust-alert', { hasText: 'safety number changed' }).waitFor();
    await alice.page.locator('.trust-bar', { hasText: 'Verification no longer valid' }).waitFor();
  });
  await t.step('Alice accepts the change and her next message reaches the new device', async () => {
    await alice.page.locator('.trust-alert').getByRole('button', { name: 'I trust this change' }).click();
    await alice.page.locator('.trust-alert').waitFor({ state: 'detached' });
    await alice.send(back);
    await phone.bubble(back).waitFor();
  });
}

// File: client/e2e/scenarios/13-trust.mjs
// End of file
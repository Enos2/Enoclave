// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/01-auth.mjs
// Purpose : Accounts and devices, in real browsers. A person registers (the
//           encryption key is created in the browser), logs out, is refused with a
//           wrong passphrase and a clear message, logs in again (the key saved in
//           this browser still works, so no key screen appears) and keeps the
//           session over a page reload. Then a SECOND browser logs in to the same
//           account and becomes the active device (the server holds one public key
//           per account); the first browser, after a reload, must show the "another
//           device is active" screen and let the person take over again with their
//           passphrase - the whole key-conflict flow.
// =============================================================================
export const name = 'auth';
export const title = 'accounts, sessions and device switching';

export async function run(t) {
  const alice = await t.user('alice');

  await t.step('a new person registers and reaches the app', () => alice.register());
  await t.step('the encryption key was created here (no key screen)', async () => {
    if (await alice.page.getByText(/no encryption key|Another device is active/).count()) throw new Error('a key screen was shown after registering');
  });
  await t.step('logging out shows the login screen', () => alice.logout());
  await t.step('a wrong passphrase is refused with a clear message', async () => {
    await alice.fillLogin(alice.name, 'not-the-right-passphrase');
    await alice.page.getByText('Wrong username, passphrase or code.').waitFor();
  });
  await t.step('the right passphrase logs in and the saved key still works', async () => {
    await alice.fillLogin(alice.name, alice.password);
    await alice.waitReady();
    if (await alice.page.getByText(/no encryption key|Another device is active/).count()) throw new Error('a key screen was shown after logging in again');
  });
  await t.step('reloading the page keeps the session', () => alice.reload());

  const phone = await t.userAs('alice-phone', alice);
  await t.step('a second browser logs in to the same account and becomes the active device', () => phone.login());
  await t.step('the first browser, after a reload, says another device is active', async () => {
    await alice.page.reload();
    await alice.page.getByRole('heading', { name: 'Another device is active' }).waitFor();
  });
  await t.step('the first browser takes over again with the passphrase', async () => {
    await alice.page.getByLabel('Your passphrase').fill(alice.password);
    await alice.page.getByRole('button', { name: 'Use this device' }).click();
    await alice.waitReady();
  });
}

// File: client/e2e/scenarios/01-auth.mjs
// End of file
// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/36-idle.mjs
// Purpose : The password button fills the box, and an idle page blurs until touched.
// =============================================================================
export const name = 'idle';
export const title = 'password button and idle blur';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');

  await t.step('the key button inserts a password', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.page.getByRole('button', { name: 'More tools' }).click();
    await alice.page.getByRole('button', { name: 'Insert a strong password' }).click();
    const value = await alice.page.getByLabel('Message', { exact: true }).inputValue();
    if (value.length !== 20) throw new Error(`got ${value.length} characters`);
  });
  await t.step('an untouched page blurs, and a key press clears it', async () => {
    await alice.page.evaluate(() => localStorage.setItem('enoclave.idleBlur', '1'));
    await alice.page.keyboard.press('Shift');
    await alice.page.locator('html.idle').waitFor();
    await alice.page.keyboard.press('Shift');
    await alice.page.locator('html.idle').waitFor({ state: 'detached', timeout: 900 });
  });
}

// File: client/e2e/scenarios/36-idle.mjs
// End of file

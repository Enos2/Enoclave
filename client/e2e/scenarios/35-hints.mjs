// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/35-hints.mjs
// Purpose : The card-number note appears, and the button removes link tracking.
// =============================================================================
export const name = 'hints';
export const title = 'hints while typing';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const box = () => alice.page.getByLabel('Message', { exact: true });

  await t.step('Alice opens a chat', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
  });
  await t.step('a card number brings a note', async () => {
    await box().fill('4111 1111 1111 1111');
    await alice.page.getByText('looks like a card number').waitFor();
  });
  await t.step('tracking is removed on request', async () => {
    await box().fill('https://example.com/?a=1&utm_source=x');
    await alice.page.getByRole('button', { name: 'Remove link tracking' }).click();
    if ((await box().inputValue()) !== 'https://example.com/?a=1') throw new Error(await box().inputValue());
  });
}

// File: client/e2e/scenarios/35-hints.mjs
// End of file
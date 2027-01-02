// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/43-allsearch.mjs
// Purpose : Search across chats, the calculator and the appearance settings.
// =============================================================================
export const name = 'allsearch';
export const title = 'search everywhere, calculator, appearance';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const word = `needle${t.tag}`;

  await t.step('a word is found from another page', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`a ${word} here`);
    await alice.page.locator('.msg', { hasText: word }).locator('[title="Sent"], [title="Delivered"]').waitFor();
    await alice.page.evaluate(() => { window.location.hash = '#/settings'; });
    await alice.page.getByLabel('Filter your chats').fill(word);
    await alice.page.locator('.all-hit', { hasText: word }).click();
    await alice.bubble(word).waitFor();
  });
  await t.step('the calculator replaces a sum with its answer', async () => {
    await alice.page.getByLabel('Message', { exact: true }).fill('=12*3');
    await alice.page.getByRole('button', { name: 'Use 36' }).click();
    const value = await alice.page.getByLabel('Message', { exact: true }).inputValue();
    if (value !== '36') throw new Error(value);
  });
  await t.step('appearance choices apply at once', async () => {
    await alice.page.evaluate(() => { window.location.hash = '#/settings'; });
    await alice.page.getByLabel('Accent colour').selectOption('violet');
    await alice.page.getByLabel('Compact messages').check();
    await alice.page.locator('html.compact[data-accent="violet"]').waitFor();
  });
}

// File: client/e2e/scenarios/43-allsearch.mjs
// End of file

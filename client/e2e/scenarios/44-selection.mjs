// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/44-selection.mjs
// Purpose : Two messages are selected and copied; the dice button fills the box.
// =============================================================================
export const name = 'selection';
export const title = 'copying several messages';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');

  await t.step('Alice selects two messages and copies them', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    for (const text of [`first-${t.tag}`, `second-${t.tag}`]) {
      await alice.send(text);
      await alice.page.locator('.msg', { hasText: text }).locator('[title="Sent"], [title="Delivered"]').waitFor();
    }
    await alice.menuAction(`first-${t.tag}`, 'Select');
    await alice.menuAction(`second-${t.tag}`, 'Select');
    await alice.page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await alice.page.getByRole('button', { name: 'Copy selected' }).click();
    const copied = await alice.page.evaluate(() => navigator.clipboard.readText());
    if (!copied.includes(`first-${t.tag}`) || !copied.includes(`second-${t.tag}`)) throw new Error(copied);
  });
  await t.step('the dice button writes a roll', async () => {
    await alice.page.getByRole('button', { name: 'More tools' }).click();
    await alice.page.getByRole('button', { name: 'Roll a die' }).click();
    const value = await alice.page.getByLabel('Message', { exact: true }).inputValue();
    if (!/^🎲 [1-6]$/.test(value)) throw new Error(value);
  });
}

// File: client/e2e/scenarios/44-selection.mjs
// End of file

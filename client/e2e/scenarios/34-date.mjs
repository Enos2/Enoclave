// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/34-date.mjs
// Purpose : "Go to date" and the list of shortcuts.
// =============================================================================
export const name = 'date';
export const title = 'going to a date';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');

  await t.step('a day with no messages is explained', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`today-${t.tag}`);
    await alice.page.getByRole('button', { name: 'Chat tools' }).click();
    await alice.page.getByRole('button', { name: 'Go to date' }).click();
    await alice.page.locator('input[type="date"]').fill('2099-01-01');
    await alice.page.getByText('no messages on or after that day').waitFor();
  });
  await t.step('Settings lists the shortcuts', async () => {
    await alice.page.evaluate(() => { window.location.hash = '#/settings'; });
    await alice.page.getByRole('heading', { name: 'Keyboard shortcuts' }).waitFor();
  });
}

// File: client/e2e/scenarios/34-date.mjs
// End of file

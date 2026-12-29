// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/42-localdata.mjs
// Purpose : Ctrl+F opens the chat's search; the Settings button deletes a saved phrase.
// =============================================================================
export const name = 'localdata';
export const title = 'search shortcut and deleting local data';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');

  await t.step('Ctrl+F opens the search of the chat', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.page.keyboard.press('Control+f');
    await alice.page.getByLabel('Search messages').waitFor();
  });
  await t.step('the button removes what was saved, and Alice stays signed in', async () => {
    await alice.page.evaluate(() => {
      localStorage.setItem('enoclave.phrases', '["x"]');
      window.location.hash = '#/settings';
    });
    await alice.page.getByRole('button', { name: 'Delete notes and preferences' }).click();
    await alice.page.getByRole('button', { name: 'Yes, delete them' }).click();
    await alice.page.getByRole('heading', { name: 'On this device' }).waitFor();
    await alice.page.waitForFunction(() => localStorage.getItem('enoclave.phrases') === null);
  });
}

// File: client/e2e/scenarios/42-localdata.mjs
// End of file

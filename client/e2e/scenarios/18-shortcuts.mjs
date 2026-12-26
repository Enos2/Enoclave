// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/18-shortcuts.mjs
// Purpose : Alt+Down opens a chat from another page.
// =============================================================================
export const name = 'shortcuts';
export const title = 'keyboard shortcuts between chats';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');

  await t.step('two people register and Alice writes to Bob', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`key-${t.tag}`);
    await alice.page.locator('nav.chats a.chat-item', { hasText: bob.name }).waitFor();
  });
  await t.step('Alt+Down opens the first chat', async () => {
    await alice.page.evaluate(() => { window.location.hash = '#/settings'; });
    await alice.page.locator('.chat-head').waitFor({ state: 'detached' });
    await alice.page.keyboard.press('Alt+ArrowDown');
    await alice.bubble(`key-${t.tag}`).waitFor();
  });
}

// File: client/e2e/scenarios/18-shortcuts.mjs
// End of file

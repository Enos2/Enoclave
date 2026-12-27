// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/27-filter.mjs
// Purpose : The filter hides chats whose name does not match, and Escape brings them back.
// =============================================================================
export const name = 'filter';
export const title = 'filtering the chat list';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const row = () => alice.page.locator('nav.chats a.chat-item', { hasText: bob.name });
  const box = () => alice.page.getByLabel('Filter your chats');

  await t.step('Alice has a chat with Bob', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`hi-${t.tag}`);
    await row().waitFor();
  });
  await t.step('a name that does not match hides it, and Escape restores it', async () => {
    await box().fill('nobody-like-this');
    await row().waitFor({ state: 'detached' });
    await box().press('Escape');
    await row().waitFor();
    await box().fill(bob.name.slice(0, 7).toUpperCase());
    await row().waitFor();
  });
}

// File: client/e2e/scenarios/27-filter.mjs
// End of file

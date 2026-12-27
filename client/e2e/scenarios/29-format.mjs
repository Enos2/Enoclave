// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/29-format.mjs
// Purpose : Formatting marks are drawn for the other person, and Escape cancels a reply.
// =============================================================================
export const name = 'format';
export const title = 'message formatting and Escape';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');

  await t.step('Alice sends formatted text', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`*bold-${t.tag}* and \`code-${t.tag}\``);
  });
  await t.step('Bob sees bold and code without the marks', async () => {
    await bob.openChat(alice.name);
    await bob.page.locator('.bubble strong', { hasText: `bold-${t.tag}` }).waitFor();
    await bob.page.locator('.bubble code', { hasText: `code-${t.tag}` }).waitFor();
  });
  await t.step('Escape cancels a reply', async () => {
    await bob.menuAction(`bold-${t.tag}`, 'Reply');
    await bob.page.locator('.reply-bar').waitFor();
    await bob.page.getByLabel('Message', { exact: true }).press('Escape');
    await bob.page.locator('.reply-bar').waitFor({ state: 'detached' });
  });
}

// File: client/e2e/scenarios/29-format.mjs
// End of file

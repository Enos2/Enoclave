// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/32-extras.mjs
// Purpose : Code blocks, emoji shortcodes, the list of links, text size and the privacy blur.
// =============================================================================
export const name = 'extras';
export const title = 'code, emoji, links and display settings';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const link = `https://example.com/${t.tag}`;

  await t.step('code and emoji reach Bob formatted', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`\`\`\`\ncode-${t.tag}\n\`\`\``);
    await alice.send(`:fire: ${link}`);
    await bob.openChat(alice.name);
    await bob.page.locator('.code-block', { hasText: `code-${t.tag}` }).waitFor();
    await bob.bubble('🔥').waitFor();
  });
  await t.step('the link is listed', async () => {
    await bob.page.getByRole('button', { name: 'Chat tools' }).click();
    await bob.page.getByRole('button', { name: 'Files and links' }).click();
    await bob.page.locator('.shared-item', { hasText: link }).waitFor();
  });
  await t.step('text size and blur follow the settings', async () => {
    await bob.page.evaluate(() => { window.location.hash = '#/settings'; });
    await bob.page.getByLabel('Message text size').selectOption('large');
    await bob.page.getByLabel('Blur chats when I switch away').check();
    await bob.openChat(alice.name);
    await bob.page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await bob.page.locator('html.away[data-textsize="large"]').waitFor();
    await bob.page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await bob.page.locator('html.away').waitFor({ state: 'detached' });
  });
}

// File: client/e2e/scenarios/32-extras.mjs
// End of file

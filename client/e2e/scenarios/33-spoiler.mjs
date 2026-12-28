// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/33-spoiler.mjs
// Purpose : Spoilers stay hidden until tapped, code can be copied, and Ctrl+K opens a chat.
// =============================================================================
export const name = 'spoiler';
export const title = 'spoilers, copying code and Ctrl+K';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const secret = `secret-${t.tag}`;

  await t.step('a spoiler is hidden until Bob taps it', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`ending: ||${secret}||`);
    await alice.send(`\`\`\`\ncopy-${t.tag}\n\`\`\``);
    await bob.openChat(alice.name);
    await bob.page.getByRole('button', { name: 'Show hidden text' }).waitFor();
    if (await bob.page.locator('.messages').getByText(secret).count()) throw new Error('the spoiler is visible');
    await bob.page.getByRole('button', { name: 'Show hidden text' }).click();
    await bob.page.locator('.messages .spoiler', { hasText: secret }).waitFor();
  });
  await t.step('the code block can be copied', async () => {
    await bob.page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await bob.page.locator('.code-wrap').getByRole('button', { name: 'Copy' }).click();
    const copied = await bob.page.evaluate(() => navigator.clipboard.readText());
    if (copied !== `copy-${t.tag}`) throw new Error(`the clipboard holds "${copied}"`);
  });
  await t.step('Ctrl+K, a name and Enter opens the chat', async () => {
    await bob.page.evaluate(() => { window.location.hash = '#/settings'; });
    await bob.page.locator('.chat-head').waitFor({ state: 'detached' });
    await bob.page.keyboard.press('Control+k');
    await bob.page.keyboard.type(alice.name);
    await bob.page.keyboard.press('Enter');
    await bob.page.locator('.chat-head', { hasText: alice.name }).waitFor();
  });
}

// File: client/e2e/scenarios/33-spoiler.mjs
// End of file
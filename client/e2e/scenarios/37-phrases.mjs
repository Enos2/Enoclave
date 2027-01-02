// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/37-phrases.mjs
// Purpose : A phrase saved in Settings can be inserted into a message.
// =============================================================================
export const name = 'phrases';
export const title = 'saved phrases';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const phrase = `on-my-way-${t.tag}`;

  await t.step('Alice saves a phrase and inserts it', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`hi-${t.tag}`);
    await alice.page.locator('nav.chats a.chat-item', { hasText: bob.name }).waitFor();
    await alice.page.evaluate(() => { window.location.hash = '#/settings'; });
    await alice.page.getByLabel('New phrase').fill(phrase);
    await alice.page.getByRole('button', { name: 'Save phrase' }).click();
    await alice.openChat(bob.name);
    await alice.page.getByRole('button', { name: 'Saved phrases' }).click();
    await alice.page.locator('button.phrase', { hasText: phrase }).click();
    const value = await alice.page.getByLabel('Message', { exact: true }).inputValue();
    if (value !== phrase) throw new Error(`the box holds "${value}"`);
  });
  await t.step('a phrase saved by someone else on this browser is not shown', async () => {
    await alice.page.evaluate(() => {
      localStorage.setItem('enoclave.phrases.another-user', '["not yours"]');
      localStorage.setItem('enoclave.phrases', '["old shared list"]');
      window.location.hash = '#/settings';
    });
    await alice.page.getByRole('heading', { name: 'Saved phrases' }).waitFor();
    await alice.page.locator('.phrase-list', { hasText: phrase }).waitFor();
    const shown = await alice.page.locator('.phrase-list').innerText();
    if (/not yours|old shared list/.test(shown)) throw new Error(`shown: ${shown}`);
  });
}

// File: client/e2e/scenarios/37-phrases.mjs
// End of file

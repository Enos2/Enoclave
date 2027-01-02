// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/47-privacy.mjs
// Purpose : Spoilers stay masked in chat search, a burn message cannot be copied,
//           forwarded or quoted, and the
//           privacy blur covers search results and half-typed text.
// =============================================================================
export const name = 'privacy';
export const title = 'what stays hidden';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const secret = `hidden${t.tag}`;

  await t.step('search results do not reveal a spoiler', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`ending ||${secret}||`);
    await alice.page.getByRole('button', { name: 'Search in this chat' }).click();
    await alice.page.getByLabel('Search messages').fill('ending');
    await alice.page.locator('.search-hit').first().waitFor();
    if ((await alice.page.locator('.search-hits').innerText()).includes(secret)) throw new Error('the spoiler is visible');
  }, { soft: true });
  await t.step('a burn message cannot be copied, forwarded or quoted', async () => {
    await alice.page.getByLabel('Message type').selectOption('burn:60');
    await alice.send(`burning-${t.tag}`);
    await alice.page.locator('.msg', { hasText: `burning-${t.tag}` }).locator('[title="Sent"], [title="Delivered"]').waitFor();
    await alice.msg(`burning-${t.tag}`).getByRole('button', { name: 'Message actions' }).click();
    await alice.page.getByRole('menu').waitFor();
    if (await alice.page.getByRole('menu').getByRole('button', { name: 'Copy text' }).count()) throw new Error('Copy is offered');
    if (await alice.page.getByRole('menu').getByRole('button', { name: /Forward/ }).count()) throw new Error('Forward is offered');
    await alice.page.getByRole('menu').getByRole('button', { name: /Reply/ }).click();
    const quote = await alice.page.locator('.reply-bar').innerText();
    if (quote.includes(`burning-${t.tag}`)) throw new Error('the reply quotes the burning text');
    await alice.page.getByRole('button', { name: 'Cancel reply' }).click();
  }, { soft: true });
  await t.step('a code block in a burn message has no Copy button', async () => {
    await alice.page.getByLabel('Message type').selectOption('burn:60');
    await alice.send(`\`\`\`\nfuse-${t.tag}\n\`\`\``);
    const bubble = alice.msg(`fuse-${t.tag}`);
    await bubble.locator('.code-block').waitFor();
    const shown = await bubble.getByRole('button', { name: 'Copy' }).isVisible();
    await alice.page.getByLabel('Message type').selectOption('');
    if (shown) throw new Error('Copy is offered');
  }, { soft: true });
  await t.step('the blur covers the Starred page', async () => {
    await alice.page.evaluate(() => document.documentElement.classList.remove('away'));
    await alice.menuAction(`ending`, 'Star');
    await alice.page.evaluate(() => { window.location.hash = '#/starred'; });
    await alice.page.locator('.starred-item .text').first().waitFor();
    const filter = await alice.page.evaluate(() => {
      document.documentElement.classList.add('away');
      return getComputedStyle(document.querySelector('.starred-item .text')).filter;
    });
    await alice.page.evaluate(() => document.documentElement.classList.remove('away'));
    await alice.openChat(bob.name);
    if (!filter.includes('blur')) throw new Error(`not blurred: ${filter}`);
  }, { soft: true });
  await t.step('the blur covers search results and the message box', async () => {
    await alice.page.getByRole('button', { name: 'Search in this chat' }).click();
    await alice.page.getByLabel('Search messages').fill('ending');
    const blurred = await alice.page.evaluate(() => {
      document.documentElement.classList.add('away');
      return ['.search-hits', '.composer textarea'].map((s) => getComputedStyle(document.querySelector(s)).filter);
    });
    if (blurred.some((f) => !f.includes('blur'))) throw new Error(`not blurred: ${blurred}`);
  }, { soft: true });
}

// File: client/e2e/scenarios/47-privacy.mjs
// End of file

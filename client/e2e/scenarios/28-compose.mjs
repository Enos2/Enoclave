// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/28-compose.mjs
// Purpose : The counter appears near the limit, a pasted picture has a preview, and a reader
//           who scrolled up can jump back to the latest message.
// =============================================================================
export const name = 'compose';
export const title = 'counter, preview and jump to latest';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const box = () => alice.page.getByLabel('Message', { exact: true });

  await t.step('Alice writes enough to fill the screen', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    for (let i = 0; i < 14; i += 1) await alice.send(`line${i}-${t.tag}`);
  });
  await t.step('the counter shows only near the limit', async () => {
    await box().fill('x'.repeat(100));
    if (await alice.page.locator('.char-count').count()) throw new Error('shown too early');
    await box().fill('x'.repeat(2800));
    await alice.page.locator('.char-count', { hasText: '2800 / 3000' }).waitFor();
    await box().fill('');
  });
  await t.step('a pasted picture is previewed', async () => {
    await box().evaluate(async (el) => {
      const canvas = Object.assign(document.createElement('canvas'), { width: 8, height: 8 });
      const blob = await new Promise((resolve) => canvas.toBlob(resolve));
      const data = new DataTransfer();
      data.items.add(new File([blob], 'dot.png', { type: 'image/png' }));
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    });
    await alice.page.locator('img.paste-thumb').evaluate((img) => img.decode());
    await alice.page.getByRole('button', { name: 'Discard', exact: true }).click();
  });
  await t.step('after scrolling up, "Latest" goes back down', async () => {
    const list = alice.page.locator('.messages');
    await list.evaluate((el) => { el.scrollTop = 0; });
    await alice.page.getByRole('button', { name: 'Latest' }).click();
    await alice.page.getByRole('button', { name: 'Latest' }).waitFor({ state: 'detached' });
  });
}

// File: client/e2e/scenarios/28-compose.mjs
// End of file

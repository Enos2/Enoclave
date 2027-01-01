// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/19-unsaved.mjs
// Purpose : Leaving the page is questioned only while a draft would be lost.
// =============================================================================
export const name = 'unsaved';
export const title = 'warning before losing a draft';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  // true when the page asks to stay
  const asks = () => alice.page.evaluate(() => !window.dispatchEvent(new Event('beforeunload', { cancelable: true })));

  await t.step('two people register and Alice opens a chat', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`sent-${t.tag}`);
    await alice.page.locator('.msg', { hasText: `sent-${t.tag}` }).locator('[title="Sent"], [title="Delivered"]').waitFor();
    if (await asks()) throw new Error('warned with nothing to lose');
  });
  await t.step('a half-written message brings the warning', async () => {
    await alice.page.getByLabel('Message', { exact: true }).fill('not sent yet');
    if (!(await asks())) throw new Error('no warning');
    await alice.page.getByLabel('Message', { exact: true }).fill('');
    if (await asks()) throw new Error('still warned after clearing');
  });
  await t.step('a pasted file that has not been sent also brings it', async () => {
    await alice.page.getByLabel('Message', { exact: true }).evaluate((el) => {
      const data = new DataTransfer();
      data.items.add(new File(['x'], 'waiting.txt', { type: 'text/plain' }));
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    });
    await alice.page.locator('.paste-tray').waitFor();
    if (!(await asks())) throw new Error('no warning for the waiting file');
    await alice.page.getByRole('button', { name: 'Discard', exact: true }).click();
    if (await asks()) throw new Error('still warned after discarding');
  });
}

// File: client/e2e/scenarios/19-unsaved.mjs
// End of file

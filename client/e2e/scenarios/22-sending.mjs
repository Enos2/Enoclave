// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/22-sending.mjs
// Purpose : A pasted file waits for Send and then reaches the other person; with "Enter sends"
//           turned off, Enter adds a line and Ctrl+Enter sends.
// =============================================================================
export const name = 'sending';
export const title = 'pasting files and the Enter key';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const file = `note-${t.tag}.txt`;
  const box = () => alice.page.getByLabel('Message', { exact: true });

  await t.step('two people register and Alice opens a chat', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`hello-${t.tag}`);
  });
  await t.step('a pasted file is listed, then sent on demand', async () => {
    await box().evaluate((el, name) => {
      const data = new DataTransfer();
      data.items.add(new File(['hi'], name, { type: 'text/plain' }));
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    }, file);
    await alice.page.locator('.paste-tray', { hasText: file }).waitFor();
    await alice.page.getByRole('button', { name: 'Send file' }).click();
    await bob.openChat(alice.name);
    await bob.page.locator('.messages').getByText(file).waitFor();
  });
  await t.step('with "Enter sends" off, only Ctrl+Enter sends', async () => {
    await alice.page.evaluate(() => { window.location.hash = '#/settings'; });
    await alice.page.getByLabel('Enter sends the message').uncheck();
    await alice.openChat(bob.name);
    await box().fill('line one');
    await box().press('Enter');
    if (!(await box().inputValue()).startsWith('line one\n')) throw new Error('Enter did not add a line');
    await box().pressSequentially('line two');
    await box().press('Control+Enter');
    await bob.bubble('line two').waitFor();
  });
}

// File: client/e2e/scenarios/22-sending.mjs
// End of file

// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/23-burnfiles.mjs
// Purpose : Files cannot burn after reading, so with a burn type selected they must be refused,
//           not sent quietly as permanent messages.
// =============================================================================
export const name = 'burnfiles';
export const title = 'no permanent files when burn is selected';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const file = `secret-${t.tag}.txt`;

  await t.step('two people register and Alice chooses a burning message', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`hello-${t.tag}`);
    await alice.page.getByLabel('Message type').selectOption('burn:10');
  });
  await t.step('attaching a file is refused with an explanation', async () => {
    await alice.page.locator('input[type="file"]').setInputFiles({ name: file, mimeType: 'text/plain', buffer: Buffer.from('hi') });
    await alice.page.getByText('cannot burn after reading').waitFor({ timeout: 10_000 });
    if (await alice.page.locator('.messages').getByText(file).count()) throw new Error('the file was sent');
  }, { soft: true });
  await t.step('recording a voice note is refused too', async () => {
    await alice.page.getByRole('button', { name: 'Record a voice note' }).click();
    await alice.page.getByText('cannot burn after reading').waitFor();
    await alice.page.waitForTimeout(1000);
    if (await alice.page.locator('.recording').count()) throw new Error('recording started');
  }, { soft: true });
}

// File: client/e2e/scenarios/23-burnfiles.mjs
// End of file

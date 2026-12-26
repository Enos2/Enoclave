// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/20-restore.mjs
// Purpose : When sending cannot even start (encryption is made to fail, slowly), the text must
//           come back without erasing newer typing, also after moving to another page.
// =============================================================================
export const name = 'restore';
export const title = 'keeping text when sending fails';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const box = () => alice.page.getByLabel('Message', { exact: true });

  await t.step('two people register and Alice opens a chat', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`ok-${t.tag}`);
    await alice.page.locator('.msg', { hasText: `ok-${t.tag}` }).locator('[title="Sent"], [title="Delivered"]').waitFor();
    await alice.page.evaluate(() => {
      crypto.subtle.encrypt = () => new Promise((resolve, reject) => setTimeout(() => reject(new Error('forced failure')), 1500));
    });
  });
  await t.step('newer typing is not erased', async () => {
    await box().fill('first thought');
    await box().press('Enter');
    await box().fill('second thought');
    await alice.page.getByText('forced failure').waitFor();
    const value = await box().inputValue();
    if (value !== 'first thought\nsecond thought') throw new Error(`the box holds ${JSON.stringify(value)}`);
    await box().fill('');
  }, { soft: true });
  await t.step('the text survives leaving the chat before the failure', async () => {
    await box().fill('do not lose me');
    await box().press('Enter');
    await alice.page.evaluate(() => { window.location.hash = '#/settings'; });
    await alice.page.waitForTimeout(2500);
    await alice.openChat(bob.name);
    const value = await box().inputValue();
    if (value !== 'do not lose me') throw new Error(`the box holds ${JSON.stringify(value)}`);
  }, { soft: true });
}

// File: client/e2e/scenarios/20-restore.mjs
// End of file

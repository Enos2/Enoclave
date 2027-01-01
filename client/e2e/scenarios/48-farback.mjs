// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/48-farback.mjs
// Purpose : In a chat longer than one page, tapping a quote and "Go to date" load what they
//           need and show the right message.
// =============================================================================
export const name = 'farback';
export const title = 'jumping to messages that are not loaded';
export const timeout = 360_000;

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const original = `origin-${t.tag}`;
  const sent = (text) => alice.page.locator('.msg', { hasText: text }).locator('[title="Sent"], [title="Delivered"], [title="Read"]').first().waitFor();
  // the original itself, not the reply that quotes its text
  const first = () => bob.page.locator('.messages .bubble', { hasText: original }).filter({ hasNotText: `answer-${t.tag}` });
  const onScreen = () => first().evaluate((el) => {
    const list = el.closest('.messages').getBoundingClientRect();
    const box = el.getBoundingClientRect();
    return box.bottom > list.top && box.top < list.bottom;
  });
  const reopen = async () => {
    await bob.page.reload();
    await bob.openChat(alice.name);
    await bob.bubble(`f104-${t.tag}`).waitFor();
    if (await first().count()) throw new Error('the original should not be loaded yet');
  };

  await t.step('a message, 105 more, then a reply to the first one', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(original);
    await sent(original);
    for (let i = 0; i < 105; i += 1) {
      await alice.page.waitForTimeout(400); // stay under the server's send limit
      await alice.send(`f${i}-${t.tag}`);
    }
    await sent(`f104-${t.tag}`);
    await alice.menuAction(original, 'Reply');
    await alice.send(`answer-${t.tag}`);
    await sent(`answer-${t.tag}`);
  });
  await t.step('"Go to date" loads back to the first message of the day', async () => {
    await reopen();
    await bob.page.getByRole('button', { name: 'Chat tools' }).click();
    await bob.page.getByRole('button', { name: 'Go to date' }).click();
    const today = await bob.page.evaluate(() => new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10));
    await bob.page.locator('input[type="date"]').fill(today);
    await first().waitFor();
    await bob.page.waitForTimeout(1000);
    if (!(await onScreen())) throw new Error('the first message is loaded but not shown');
  }, { soft: true });
  await t.step('a quote leads to its original', async () => {
    await reopen();
    await bob.bubble(`answer-${t.tag}`).waitFor();
    await bob.page.getByTitle('Show the original message').click();
    await first().waitFor();
    await bob.page.waitForTimeout(1000);
    if (!(await onScreen())) throw new Error('the original is loaded but not shown');
  }, { soft: true });
}

// File: client/e2e/scenarios/48-farback.mjs
// End of file

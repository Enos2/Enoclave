// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/14-history.mjs
// Purpose : A message the server never receives is shown as not sent, survives leaving the chat
//           and can be retried. Then, with more than 100 messages, the oldest one appears only
//           after "Load older messages".
// =============================================================================
export const name = 'history';
export const title = 'retrying a failed message and loading older messages';
export const timeout = 360_000;

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  let drop = false;
  await alice.page.routeWebSocket(/socket\.io/, (ws) => {
    const server = ws.connectToServer();
    ws.onMessage((data) => {
      if (!(drop && String(data).includes('message:send'))) server.send(data);
    });
  });
  const first = `first-${t.tag}`;
  const lost = `lost-${t.tag}`;

  await t.step('two people register and Alice writes to Bob', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(first);
    await alice.bubble(first).waitFor();
  });
  await t.step('a message the server never gets is marked as not sent', async () => {
    drop = true;
    await alice.send(lost);
    await alice.page.locator('.retry-row').waitFor({ timeout: 30_000 });
    drop = false;
  });
  await t.step('it is still there after leaving the chat and coming back', async () => {
    await alice.page.evaluate(() => { window.location.hash = '/'; });
    await alice.openChat(bob.name);
    await alice.page.locator('.retry-row').waitFor();
  });
  await t.step('"Try again" delivers it to Bob', async () => {
    await alice.page.getByRole('button', { name: 'Try again' }).click();
    await alice.page.locator('.retry-row').waitFor({ state: 'detached' });
    await bob.openChat(alice.name);
    await bob.bubble(lost).waitFor();
  });
  await t.step('after 105 more messages the first one needs "Load older messages"', async () => {
    for (let i = 0; i < 105; i += 1) {
      await alice.send(`n${i}-${t.tag}`);
      await alice.page.waitForTimeout(400); // stay under the server's 30 messages per 10 seconds
    }
    await bob.bubble(`n104-${t.tag}`).waitFor();
    await bob.page.reload();
    await bob.openChat(alice.name);
    await bob.bubble(`n104-${t.tag}`).waitFor();
    if (await bob.bubble(first).count()) throw new Error('the first message should not be loaded yet');
    await bob.page.getByRole('button', { name: 'Load older messages' }).click();
    await bob.bubble(first).waitFor();
    await bob.page.locator('.older-messages').waitFor({ state: 'detached' });
  });
  await t.step('a new message does not pull Bob away from what he is reading', async () => {
    const late = `late-${t.tag}`;
    const list = bob.page.locator('.messages');
    await bob.page.locator('.day-divider', { hasText: 'Today' }).first().waitFor();
    await list.evaluate((el) => { el.scrollTop = 0; });
    await alice.send(late);
    await bob.page.getByRole('button', { name: 'New messages' }).waitFor();
    if ((await list.evaluate((el) => el.scrollTop)) > 80) throw new Error('the list moved');
    await bob.page.getByRole('button', { name: 'New messages' }).click();
    await bob.page.getByRole('button', { name: 'New messages' }).waitFor({ state: 'detached' });
  });
  await t.step('search can reach messages that are not loaded yet', async () => {
    await bob.page.reload();
    await bob.openChat(alice.name);
    await bob.page.getByRole('button', { name: 'Search in this chat' }).click();
    await bob.page.getByLabel('Search messages').fill(first);
    await bob.page.getByRole('button', { name: 'Search older messages too' }).click();
    await bob.page.locator('.search-hit', { hasText: first }).waitFor();
  });
}

// File: client/e2e/scenarios/14-history.mjs
// End of file

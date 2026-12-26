// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/16-duplicates.mjs
// Purpose : The server stores a message but its confirmation never reaches the sender, so it
//           shows as not sent. Pressing "Try again" must not make a second copy. Direct and group.
// =============================================================================
export const name = 'duplicates';
export const title = 'retrying a message the server already has';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const title = `dup-${t.tag}`;
  let lose = false;
  await alice.page.routeWebSocket(/socket\.io/, (ws) => {
    const server = ws.connectToServer();
    server.onMessage((data) => {
      const s = String(data);
      // "43..." is an acknowledgement; the other two are the echo of the sent message
      if (!(lose && (s.startsWith('43') || s.includes('"message:new"') || s.includes('"group:message"')))) ws.send(data);
    });
  });

  async function loseThenRetry(text) {
    lose = true;
    await alice.send(text);
    await alice.page.locator('.retry-row').waitFor({ timeout: 30_000 });
    lose = false;
    await alice.page.getByRole('button', { name: 'Try again' }).click();
    await alice.page.locator('.retry-row').waitFor({ state: 'detached' });
  }
  async function onlyOnce(user, text) {
    await user.bubble(text).waitFor();
    await user.page.waitForTimeout(1000);
    const count = await user.page.locator('.messages .bubble', { hasText: text }).count();
    if (count !== 1) throw new Error(`${user.name} sees ${count} copies`);
  }

  await t.step('two people register and Alice writes to Bob', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`hi-${t.tag}`);
    await alice.page.locator('.msg', { hasText: `hi-${t.tag}` }).locator('[title="Sent"], [title="Delivered"]').waitFor();
  });
  await t.step('a retried direct message arrives once', async () => {
    await loseThenRetry(`direct-${t.tag}`);
    await bob.openChat(alice.name);
    await onlyOnce(bob, `direct-${t.tag}`);
    await onlyOnce(alice, `direct-${t.tag}`);
  }, { soft: true });
  await t.step('a retried group message arrives once', async () => {
    await alice.page.locator('a[aria-label="New group"]').click();
    await alice.page.getByLabel('Group name').fill(title);
    await alice.page.getByPlaceholder('Search a username…').fill(bob.name);
    await alice.page.locator('.people .chat-item', { hasText: `@${bob.name}` }).click();
    await alice.page.getByRole('button', { name: /^Create group/ }).click();
    await alice.page.locator('.chat-head strong', { hasText: title }).waitFor();
    await loseThenRetry(`group-${t.tag}`);
    await bob.openGroup(title);
    await onlyOnce(bob, `group-${t.tag}`);
    await onlyOnce(alice, `group-${t.tag}`);
  }, { soft: true });
}

// File: client/e2e/scenarios/16-duplicates.mjs
// End of file

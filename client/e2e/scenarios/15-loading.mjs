// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/15-loading.mjs
// Purpose : A message that arrives while a chat (or group) is still loading must not be lost.
//           Bob's history request is answered by the server, then held back while Alice writes.
// =============================================================================
export const name = 'loading';
export const title = 'messages arriving while a chat loads';

// Holds the next history response until release() is called.
async function holdNext(page, pattern) {
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  let fetched;
  const ready = new Promise((resolve) => { fetched = resolve; });
  await page.route(pattern, async (route) => {
    const response = await route.fetch();
    fetched();
    await gate;
    await route.fulfill({ response });
  }, { times: 1 });
  return { ready, release };
}

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const title = `room-${t.tag}`;

  await t.step('two people register and Alice writes to Bob', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`one-${t.tag}`);
    await bob.page.locator('nav.chats a.chat-item', { hasText: alice.name }).waitFor();
  });
  await t.step('a message sent while the chat is loading still appears', async () => {
    const held = await holdNext(bob.page, /\/api\/messages\/[0-9a-f-]{36}\?/);
    await bob.openChat(alice.name);
    await held.ready;
    await alice.send(`during-${t.tag}`);
    await alice.page.locator('.msg', { hasText: `during-${t.tag}` }).locator('[title="Delivered"], [title="Read"]').waitFor();
    held.release();
    await bob.bubble(`one-${t.tag}`).waitFor();
    await bob.bubble(`during-${t.tag}`).waitFor({ timeout: 10_000 });
  }, { soft: true });
  await t.step('the same holds for a group', async () => {
    await alice.page.locator('a[aria-label="New group"]').click();
    await alice.page.getByLabel('Group name').fill(title);
    await alice.page.getByPlaceholder('Search a username…').fill(bob.name);
    await alice.page.locator('.people .chat-item', { hasText: `@${bob.name}` }).click();
    await alice.page.getByRole('button', { name: /^Create group/ }).click();
    await alice.page.locator('.chat-head strong', { hasText: title }).waitFor();
    await bob.page.locator('.groups a.chat-item', { hasText: title }).waitFor();
    const held = await holdNext(bob.page, /\/api\/groups\/[0-9a-f-]{36}\/messages\?/);
    await bob.openGroup(title);
    await held.ready;
    await alice.send(`group-${t.tag}`);
    await alice.page.locator('.msg', { hasText: `group-${t.tag}` }).locator('[title="Sent"]').waitFor();
    await bob.page.waitForTimeout(1500);
    held.release();
    await bob.bubble(`group-${t.tag}`).waitFor({ timeout: 10_000 });
  }, { soft: true });
  await t.step('a half-written message is marked "Draft" and a message can be copied', async () => {
    await bob.openChat(alice.name);
    await bob.page.getByLabel('Message', { exact: true }).fill('unfinished');
    await bob.openGroup(title);
    await bob.page.locator('nav.chats .draft-mark').waitFor();
    await bob.page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await bob.page.getByLabel('Message', { exact: true }).fill('unfinished for the group');
    await bob.openChat(alice.name);
    await bob.page.locator('.groups .draft-mark').waitFor();
    await bob.menuAction(`one-${t.tag}`, 'Copy text');
    const copied = await bob.page.evaluate(() => navigator.clipboard.readText());
    if (copied !== `one-${t.tag}`) throw new Error(`the clipboard holds "${copied}"`);
  }, { soft: true });
}

// File: client/e2e/scenarios/15-loading.mjs
// End of file

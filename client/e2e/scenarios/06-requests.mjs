// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/06-requests.mjs
// Purpose : Message requests, in two real browsers. Bob sets "who can message me"
//           to message requests; Carol, a stranger, writes to him; Bob does NOT see
//           it in his normal chat list but under "Message requests". If that does not
//           show within 10 seconds the step reloads Bob's page and says which part
//           is broken: the server has the request but the live update did not reach
//           Bob, or the server does not list a request at all. Opening it shows the
//           banner (the person is not in his contacts); Bob accepts, the banner goes
//           away, the chat moves to his normal list, and his reply reaches Carol.
// =============================================================================
export const name = 'requests';
export const title = 'message requests from strangers';

export async function run(t) {
  const bob = await t.user('bob');
  const carol = await t.user('carol');
  const hello = `stranger-${t.tag}`;
  const reply = `welcome-${t.tag}`;

  await t.step('two people register', () => Promise.all([bob.register(), carol.register()]));
  await t.step('Bob chooses message requests for strangers', async () => {
    await bob.go('Settings');
    const select = bob.page.getByLabel('Who can message me');
    await select.waitFor();
    await Promise.all([bob.page.waitForResponse((r) => r.url().includes('/api/privacy') && r.request().method() === 'PUT'), select.selectOption('requests')]);
  });
  await t.step('Carol writes to Bob', async () => {
    await carol.startChatWith(bob.name);
    await carol.send(hello);
    await carol.bubble(hello).waitFor();
  });
  await t.step('Bob sees it under Message requests, not in his chat list', async () => {
    const heading = bob.page.getByRole('heading', { name: /Message requests/ });
    try {
      await heading.waitFor({ timeout: 10_000 });
    } catch {
      await bob.page.reload();
      await bob.waitReady();
      const there = await heading.waitFor({ timeout: 10_000 }).then(() => true, () => false);
      throw new Error(
        there
          ? 'the request exists on the server but the live update did not reach Bob'
          : 'the server does not list a request for Bob (the message was delivered as a normal message?)'
      );
    }
    await bob.page.locator('.requests a.chat-item', { hasText: `@${carol.name}` }).waitFor();
    if (await bob.page.locator('nav[aria-label="Chats"] a.chat-item', { hasText: `@${carol.name}` }).count()) {
      throw new Error('the request also appears in the normal chat list');
    }
  });
  await t.step('opening the request shows the banner and the message', async () => {
    await bob.page.locator('.requests a.chat-item', { hasText: `@${carol.name}` }).click();
    await bob.page.locator('.request-banner').waitFor();
    await bob.bubble(hello).waitFor();
  });
  await t.step('Bob accepts: the banner goes away and the chat joins his list', async () => {
    await bob.page.locator('.request-banner').getByRole('button', { name: 'Accept' }).click();
    await bob.page.locator('.request-banner').waitFor({ state: 'detached' });
    await bob.page.locator('nav[aria-label="Chats"] a.chat-item', { hasText: `@${carol.name}` }).waitFor();
  });
  await t.step('Bob replies and Carol receives it', async () => {
    await bob.send(reply);
    await carol.bubble(reply).waitFor();
  });
}

// File: client/e2e/scenarios/06-requests.mjs
// End of file
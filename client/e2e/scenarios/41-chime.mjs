// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/41-chime.mjs
// Purpose : With the sound on and the window away, another person's message plays it.
// =============================================================================
export const name = 'chime';
export const title = 'new message sound';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');

  await t.step('Bob turns the sound on and waits in the chat', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`hi-${t.tag}`);
    await bob.page.locator('nav.chats a.chat-item', { hasText: alice.name }).waitFor();
    await bob.page.evaluate(() => { window.location.hash = '#/settings'; });
    await bob.page.getByLabel('Play a sound for new messages').check();
    await bob.openChat(alice.name);
    await bob.bubble(`hi-${t.tag}`).waitFor();
    await bob.page.evaluate(() => {
      window.chimes = 0;
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function counted(...args) {
        window.chimes += 1;
        return start.apply(this, args);
      };
      document.hasFocus = () => false;
    });
  });
  await t.step("Alice's next message plays it once", async () => {
    await alice.send(`ping-${t.tag}`);
    await bob.bubble(`ping-${t.tag}`).waitFor();
    await bob.page.waitForFunction(() => window.chimes === 1);
  });
}

// File: client/e2e/scenarios/41-chime.mjs
// End of file
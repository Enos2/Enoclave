// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/49-elsewhere.mjs
// Purpose : The sound plays for a chat that is not open, and a pasted file is still waiting
//           after visiting another page.
// =============================================================================
export const name = 'elsewhere';
export const title = 'sound from other chats, files kept per chat';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');

  await t.step('Bob hears a message while on another page', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`hi-${t.tag}`);
    await bob.page.locator('nav.chats a.chat-item', { hasText: alice.name }).waitFor();
    await bob.page.evaluate(() => { window.location.hash = '#/settings'; });
    await bob.page.getByLabel('Play a sound for new messages').check();
    await bob.page.waitForTimeout(500);
    await bob.page.evaluate(() => {
      window.chimes = 0;
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function counted(...args) {
        window.chimes += 1;
        return start.apply(this, args);
      };
    });
    await alice.send(`ping-${t.tag}`);
    await bob.page.waitForFunction(() => window.chimes === 1);
  });
  await t.step('a pasted file waits in its chat', async () => {
    await alice.page.getByLabel('Message', { exact: true }).evaluate((el) => {
      const data = new DataTransfer();
      data.items.add(new File(['x'], 'kept.txt', { type: 'text/plain' }));
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    });
    await alice.page.locator('.paste-tray').waitFor();
    await alice.page.evaluate(() => { window.location.hash = '#/settings'; });
    await alice.page.locator('.paste-tray').waitFor({ state: 'detached' });
    await alice.openChat(bob.name);
    await alice.page.locator('.paste-tray', { hasText: 'kept.txt' }).waitFor();
  });
}

// File: client/e2e/scenarios/49-elsewhere.mjs
// End of file

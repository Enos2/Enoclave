// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/17-details.mjs
// Purpose : "Details" in the message menu shows when a message was sent.
// =============================================================================
export const name = 'details';
export const title = 'message details';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const text = `info-${t.tag}`;

  await t.step('two people register and Alice writes to Bob', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(text);
    await alice.page.locator('.msg', { hasText: text }).locator('[title="Sent"], [title="Delivered"]').waitFor();
  });
  await t.step('the menu shows the time the message was sent', async () => {
    await alice.menuAction(text, 'Details');
    await alice.page.locator('.message-details', { hasText: 'Sent' }).waitFor();
  });
}

// File: client/e2e/scenarios/17-details.mjs
// End of file

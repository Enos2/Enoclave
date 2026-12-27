// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/26-quote.mjs
// Purpose : Tapping the quoted part of a reply highlights the original message.
// =============================================================================
export const name = 'quote';
export const title = 'jumping to a quoted message';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const text = `original-${t.tag}`;

  await t.step('Alice writes and replies to her own message', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(text);
    await alice.page.locator('.msg', { hasText: text }).locator('[title="Sent"], [title="Delivered"]').waitFor();
    await alice.menuAction(text, 'Reply');
    await alice.send(`answer-${t.tag}`);
  });
  await t.step('tapping the quote highlights the original', async () => {
    await alice.page.getByTitle('Show the original message').click();
    await alice.page.locator('.msg.flash', { hasText: text }).waitFor();
  });
}

// File: client/e2e/scenarios/26-quote.mjs
// End of file

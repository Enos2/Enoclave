// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/31-editreply.mjs
// Purpose : A reply can be edited; it stays a reply for the other person.
// =============================================================================
export const name = 'editreply';
export const title = 'editing a reply';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const original = `ask-${t.tag}`;
  const sent = (text) => alice.page.locator('.msg', { hasText: text }).locator('[title="Sent"], [title="Delivered"], [title="Read"]').first().waitFor();

  await t.step('Alice replies to her own message', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(original);
    await sent(original);
    await alice.menuAction(original, 'Reply');
    await alice.send(`typo-${t.tag}`);
    await sent(`typo-${t.tag}`);
  });
  await t.step('she edits the reply and Bob sees it with its quote', async () => {
    await alice.menuAction(`typo-${t.tag}`, 'Edit');
    const box = alice.page.getByLabel('Edit message');
    if ((await box.inputValue()) !== `typo-${t.tag}`) throw new Error('the box does not hold just the reply text');
    await box.fill(`fixed-${t.tag}`);
    await alice.page.getByRole('button', { name: 'Save' }).click();
    await bob.openChat(alice.name);
    await bob.page.locator('.reply-body', { hasText: `fixed-${t.tag}` }).filter({ hasText: original }).waitFor();
  });
}

// File: client/e2e/scenarios/31-editreply.mjs
// End of file

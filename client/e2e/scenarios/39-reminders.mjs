// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/39-reminders.mjs
// Purpose : A reminder appears when its time comes and leads back to the chat.
// =============================================================================
export const name = 'reminders';
export const title = 'reminders';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const text = `remember-${t.tag}`;

  await t.step('Alice asks to be reminded', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(text);
    await alice.page.locator('.msg', { hasText: text }).locator('[title="Sent"], [title="Delivered"]').waitFor();
    await alice.page.clock.install();
    await alice.menuAction(text, '10 minutes');
    await alice.page.reload();
    await alice.openChat(bob.name);
    await alice.bubble(text).waitFor();
  });
  await t.step('ten minutes later the reminder opens the chat', async () => {
    await alice.page.evaluate(() => { window.location.hash = '#/settings'; });
    await alice.page.clock.fastForward('10:01');
    await alice.page.getByRole('button', { name: 'Show message' }).click();
    await alice.bubble(text).waitFor();
  });
}

// File: client/e2e/scenarios/39-reminders.mjs
// End of file

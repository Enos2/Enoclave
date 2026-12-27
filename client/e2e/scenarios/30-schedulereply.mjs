// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/30-schedulereply.mjs
// Purpose : A reply that is scheduled is delivered as a reply, and the reply bar closes.
// =============================================================================
export const name = 'schedulereply';
export const title = 'scheduling a reply';
export const timeout = 360_000;

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const original = `question-${t.tag}`;

  await t.step('Alice replies to a message and schedules the reply', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(original);
    await alice.page.locator('.msg', { hasText: original }).locator('[title="Sent"], [title="Delivered"]').waitFor();
    await alice.menuAction(original, 'Reply');
    await alice.page.getByLabel('Message', { exact: true }).fill(`later-${t.tag}`);
    await alice.page.getByRole('button', { name: 'Schedule this message' }).click();
    const when = await alice.page.evaluate(() => {
      const d = new Date(Date.now() + 150_000);
      return new Date(d - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
    });
    await alice.page.getByLabel('Date and time').fill(when);
    await alice.page.getByRole('button', { name: 'Schedule', exact: true }).click();
    await alice.page.getByText('Scheduled for').waitFor();
  });
  await t.step('the reply bar is gone', async () => {
    await alice.page.locator('.reply-bar').waitFor({ state: 'detached', timeout: 5000 });
  }, { soft: true });
  await t.step('the delivery time passes', async () => {
    await bob.page.waitForTimeout(110_000);
  });
  await t.step('Bob receives it as a reply', async () => {
    await bob.openChat(alice.name);
    await bob.page.locator('.reply-body', { hasText: `later-${t.tag}` }).filter({ hasText: original }).waitFor({ timeout: 100_000 });
  }, { soft: true });
}

// File: client/e2e/scenarios/30-schedulereply.mjs
// End of file

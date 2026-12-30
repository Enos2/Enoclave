// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/38-summary.mjs
// Purpose : The chat summary counts messages, and "Read aloud" without an offline voice says so.
// =============================================================================
export const name = 'summary';
export const title = 'chat summary and reading aloud';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const text = `count-${t.tag}`;

  await t.step('the summary counts what is on screen', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(text);
    await alice.page.locator('.msg', { hasText: text }).locator('[title="Sent"], [title="Delivered"]').waitFor();
    await alice.page.getByRole('button', { name: 'Chat tools' }).click();
    await alice.page.getByRole('button', { name: 'Chat summary' }).click();
    await alice.page.locator('.summary-line', { hasText: '1 messages (1 from you' }).waitFor();
  });
  await t.step('without an offline voice, reading aloud explains why', async () => {
    await alice.page.evaluate(() => { window.speechSynthesis.getVoices = () => []; });
    await alice.menuAction(text, 'Read aloud');
    await alice.page.getByText('no offline voice').waitFor();
  });
}

// File: client/e2e/scenarios/38-summary.mjs
// End of file

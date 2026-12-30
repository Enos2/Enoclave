// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/40-note.mjs
// Purpose : A private note is still there after a reload.
// =============================================================================
export const name = 'note';
export const title = 'private notes';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const note = `note-${t.tag}`;

  await t.step('Alice writes a note and reloads', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`hi-${t.tag}`);
    await alice.page.locator('nav.chats a.chat-item', { hasText: bob.name }).waitFor();
    await alice.page.getByRole('button', { name: 'Chat tools' }).click();
    await alice.page.getByRole('button', { name: 'Private note' }).click();
    await alice.page.getByLabel('Private note').last().fill(note);
    await alice.page.reload();
    await alice.openChat(bob.name);
    await alice.page.getByRole('button', { name: 'Chat tools' }).click();
    await alice.page.getByRole('button', { name: 'Private note' }).click();
    const value = await alice.page.locator('textarea[aria-label="Private note"]').inputValue();
    if (value !== note) throw new Error(`the note holds "${value}"`);
  });
}

// File: client/e2e/scenarios/40-note.mjs
// End of file

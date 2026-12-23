// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/02-direct.mjs
// Purpose : One-to-one chat between two real browsers. The basics must work in
//           order (stop at the first failure): Alice finds Bob and writes; Bob's
//           list shows the chat with an unread badge; Bob opens it and reads the
//           decrypted text; Alice's message turns "read"; Bob replies. Then the
//           message features are checked INDEPENDENTLY (soft steps - one broken
//           feature does not hide the others, and every step first puts BOTH people
//           back in the chat, so a failure can never leave the next step on the wrong
//           page): a reaction reaches the other person live (on a miss the step
//           reloads that browser to say whether the reaction exists on the server and
//           only the live update is missing); an edit shows "edited"; unsending
//           removes a message for both; pinning shows the pinned bar for both;
//           starring shows the ⭐ marker and then the message on the Starred page (the
//           step waits for the marker before leaving the chat, because the page can only
//           list a star the server has saved, and always returns to the chat); both see
//           the SAME safety number and Alice can verify Bob; and a burn-after-read
//           message disappears after Bob has read it.
// =============================================================================
export const name = 'direct';
export const title = 'one-to-one chat features';
export const timeout = 480_000;

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const m1 = `hello-${t.tag}`;
  const m2 = `reply-${t.tag}`;
  const m3 = `typo-${t.tag}`;
  const fixed = `fixed-${t.tag}`;
  const gone = `gone-${t.tag}`;
  const burn = `burn-${t.tag}`;
  const soft = { soft: true };
  const inChat = () => Promise.all([alice.openChat(bob.name), bob.openChat(alice.name)]);

  await t.step('two people register', () => Promise.all([alice.register(), bob.register()]));
  await t.step('Alice finds Bob by username and opens a chat', () => alice.startChatWith(bob.name));
  await t.step('Alice sends a message and sees it', async () => {
    await alice.send(m1);
    await alice.bubble(m1).waitFor();
  });
  await t.step('Bob gets the chat in his list with an unread badge', async () => {
    const row = bob.page.locator('nav.chats a.chat-item', { hasText: `@${alice.name}` });
    await row.waitFor();
    await row.locator('.badge').waitFor();
  });
  await t.step('Bob opens the chat and reads the decrypted message', async () => {
    await bob.openChat(alice.name);
    await bob.bubble(m1).waitFor();
  });
  await t.step('Alice sees her message turn "read"', () => alice.msg(m1).locator('.ticks.read').waitFor());
  await t.step('Bob replies and Alice receives it', async () => {
    await bob.send(m2);
    await alice.bubble(m2).waitFor();
  });

  await t.step(
    'Bob reacts with a thumbs-up and Alice sees it live',
    async () => {
      await inChat();
      await bob.msg(m1).getByRole('button', { name: 'Message actions' }).click();
      await bob.page.getByRole('button', { name: 'thumbs up', exact: true }).click();
      await bob.msg(m1).locator('.chip').waitFor();
      try {
        await alice.msg(m1).locator('.chip').waitFor({ timeout: 10_000 });
      } catch {
        await alice.page.reload();
        await alice.waitReady();
        await alice.bubble(m1).waitFor();
        const stored = await alice.msg(m1).locator('.chip').waitFor({ timeout: 8000 }).then(() => true, () => false);
        throw new Error(stored ? 'the reaction is stored on the server but Alice did not get the live update' : 'the reaction was not stored on the server');
      }
    },
    soft
  );
  await t.step(
    'Alice edits a message and Bob sees the new text marked edited',
    async () => {
      await inChat();
      await alice.send(m3);
      await bob.bubble(m3).waitFor();
      await alice.menuAction(m3, /Edit/);
      await alice.page.getByLabel('Edit message').fill(fixed);
      await alice.page.getByRole('button', { name: 'Save', exact: true }).click();
      await bob.bubble(fixed).waitFor();
      await bob.bubble(fixed).locator('.meta', { hasText: 'edited' }).waitFor();
    },
    soft
  );
  await t.step(
    'Alice unsends a message and it disappears for both',
    async () => {
      await inChat();
      await alice.send(gone);
      await bob.bubble(gone).waitFor();
      await alice.menuAction(gone, /Unsend for everyone/);
      await bob.bubble(gone).waitFor({ state: 'hidden' });
      await alice.bubble(gone).waitFor({ state: 'hidden' });
    },
    soft
  );
  await t.step(
    'Alice pins a message and the pinned bar shows for both',
    async () => {
      await inChat();
      await alice.menuAction(m1, /^\S+ Pin$/);
      await alice.page.locator('.pins-bar').waitFor();
      await bob.page.locator('.pins-bar').waitFor();
    },
    soft
  );
  await t.step(
    'Bob stars a message and finds it on the Starred page',
    async () => {
      await inChat();
      await bob.menuAction(m2, /^\S+ Star$/);
      await bob.msg(m2).getByText('⭐ Starred').waitFor();
      await bob.go('Starred');
      try {
        await bob.page.locator('.starred-item', { hasText: m2 }).waitFor();
      } finally {
        await bob.openChat(alice.name);
      }
    },
    soft
  );
  await t.step(
    'both see the same safety number',
    async () => {
      await inChat();
      for (const person of [alice, bob]) await person.page.getByRole('button', { name: /Security/ }).click();
      const [a, b] = await Promise.all([alice.page.locator('.safety-number').innerText(), bob.page.locator('.safety-number').innerText()]);
      if (!/^\d{5}( \d{5}){5}$/.test(a)) throw new Error(`unexpected safety number "${a}"`);
      if (a !== b) throw new Error(`the safety numbers differ: "${a}" and "${b}"`);
    },
    soft
  );
  await t.step(
    'Alice marks Bob as verified',
    async () => {
      await inChat();
      await alice.page.getByRole('button', { name: 'Mark as verified' }).click();
      await alice.page.getByText(/You verified this person/).waitFor();
    },
    soft
  );
  await t.step(
    'a burn-after-read message disappears after Bob has read it',
    async () => {
      await inChat();
      await alice.page.getByLabel('Message type').selectOption('burn:10');
      await alice.send(burn);
      await bob.bubble(burn).waitFor();
      await bob.bubble(burn).waitFor({ state: 'hidden', timeout: 60_000 });
    },
    soft
  );
}

// File: client/e2e/scenarios/02-direct.mjs
// End of file
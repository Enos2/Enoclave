// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/02-direct.mjs
// Purpose : One-to-one chat between two real browsers. Alice finds Bob by username
//           and writes; Bob's list shows the chat with an unread badge; Bob opens it
//           and reads the decrypted text; Alice's message turns "read" (blue double
//           tick); Bob replies; Bob reacts with a thumbs-up and Alice sees it; Alice
//           edits a message and Bob sees the new text marked "edited"; Alice pins a
//           message and the pinned bar shows for both; Bob stars a message and finds
//           it on the Starred page; Alice unsends the edited message and it vanishes
//           for Bob; both see the SAME safety number and Alice marks Bob verified;
//           finally a burn-after-read message disappears from Bob's screen after he
//           has read it.
// =============================================================================
export const name = 'direct';
export const title = 'one-to-one chat features';
export const timeout = 420_000;

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const m1 = `hello-${t.tag}`;
  const m2 = `reply-${t.tag}`;
  const m3 = `typo-${t.tag}`;
  const fixed = `fixed-${t.tag}`;
  const burn = `burn-${t.tag}`;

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
  await t.step('Bob reacts with a thumbs-up and Alice sees it', async () => {
    await bob.msg(m1).getByRole('button', { name: 'Message actions' }).click();
    await bob.page.getByRole('button', { name: 'thumbs up', exact: true }).click();
    await alice.msg(m1).locator('.chip').waitFor();
  });
  await t.step('Alice edits a message and Bob sees the new text marked edited', async () => {
    await alice.send(m3);
    await bob.bubble(m3).waitFor();
    await alice.menuAction(m3, /Edit/);
    await alice.page.getByLabel('Edit message').fill(fixed);
    await alice.page.getByRole('button', { name: 'Save', exact: true }).click();
    await bob.bubble(fixed).waitFor();
    await bob.bubble(fixed).locator('.meta', { hasText: 'edited' }).waitFor();
  });
  await t.step('Alice pins a message and the pinned bar shows for both', async () => {
    await alice.menuAction(m1, /^\S+ Pin$/);
    await alice.page.locator('.pins-bar').waitFor();
    await bob.page.locator('.pins-bar').waitFor();
  });
  await t.step('Bob stars a message and finds it on the Starred page', async () => {
    await bob.menuAction(m2, /^\S+ Star$/);
    await bob.go('Starred');
    await bob.page.locator('.starred-item', { hasText: m2 }).waitFor();
    await bob.openChat(alice.name);
  });
  await t.step('Alice unsends the edited message and it disappears for Bob', async () => {
    await alice.menuAction(fixed, /Unsend for everyone/);
    await bob.bubble(fixed).waitFor({ state: 'hidden' });
    await alice.bubble(fixed).waitFor({ state: 'hidden' });
  });
  await t.step('both see the same safety number', async () => {
    for (const person of [alice, bob]) await person.page.getByRole('button', { name: /Security/ }).click();
    const [a, b] = await Promise.all([alice.page.locator('.safety-number').innerText(), bob.page.locator('.safety-number').innerText()]);
    if (!/^\d{5}( \d{5}){5}$/.test(a)) throw new Error(`unexpected safety number "${a}"`);
    if (a !== b) throw new Error(`the safety numbers differ: "${a}" and "${b}"`);
  });
  await t.step('Alice marks Bob as verified', async () => {
    await alice.page.getByRole('button', { name: 'Mark as verified' }).click();
    await alice.page.getByText(/You verified this person/).waitFor();
  });
  await t.step('a burn-after-read message disappears after Bob has read it', async () => {
    await alice.page.getByLabel('Message type').selectOption('burn:10');
    await alice.send(burn);
    await bob.bubble(burn).waitFor();
    await bob.bubble(burn).waitFor({ state: 'hidden', timeout: 60_000 });
  });
}

// File: client/e2e/scenarios/02-direct.mjs
// End of file
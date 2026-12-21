// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/11-conversation.mjs
// Purpose : Links, mentions, group typing, search and forwarding, in three real
//           browsers. Setup in order: three people register, Alice creates a group with
//           Bob and Carol, and Bob and Carol open it. Then independent SOFT steps:
//           LINKS - a normal https link is a real link with rel noopener, while
//           javascript: and an address with embedded credentials are NOT links;
//           MENTIONS - Bob sees a mention of himself highlighted as his own, Carol sees
//           the same mention highlighted but not as hers; TYPING - while Alice types
//           (without sending) Bob's group header says she is typing; SEARCH - Bob finds
//           a message through the search panel; FORWARD - Bob and Carol share only a
//           group (no chat of their own), so Bob forwards the mention message to Carol
//           by SEARCHING her username in the forward dialog, and it arrives in their
//           chat.
// =============================================================================
export const name = 'conversation';
export const title = 'links, mentions, group typing, search, forward';
export const timeout = 480_000;

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const carol = await t.user('carol');
  const soft = { soft: true };
  const title = `Crew-${t.tag}`;
  const linkText = `see https://example.com/docs/page-${t.tag}.`;
  const unsafe = `try javascript:alert(1) and https://user:pw@evil.example/x-${t.tag}`;
  const ping = `ping @${bob.name} please-${t.tag}`;

  await t.step('three people register', () => Promise.all([alice.register(), bob.register(), carol.register()]));
  await t.step('Alice creates a group with Bob and Carol', async () => {
    await alice.page.locator('a[aria-label="New group"]').click();
    await alice.page.getByLabel('Group name').fill(title);
    for (const person of [bob, carol]) {
      await alice.page.getByPlaceholder('Search a username…').fill(person.name);
      await alice.page.locator('.people .chat-item', { hasText: `@${person.name}` }).click();
    }
    await alice.page.getByRole('button', { name: /^Create group/ }).click();
    await alice.chatOpen(title);
  });
  await t.step('Bob and Carol open the group', async () => {
    await bob.openGroup(title);
    await carol.openGroup(title);
  });

  await t.step(
    'a normal link is a real link and dangerous ones are not',
    async () => {
      await alice.send(linkText);
      const link = bob.page.locator(`.messages .bubble a[href="https://example.com/docs/page-${t.tag}"]`);
      await link.waitFor();
      const rel = await link.getAttribute('rel');
      if (!rel || !rel.includes('noopener')) throw new Error(`the link has rel="${rel}"`);
      await alice.send(unsafe);
      await bob.bubble('javascript:alert(1)').waitFor();
      const links = await bob.msg('javascript:alert(1)').locator('a').count();
      if (links !== 0) throw new Error(`${links} link(s) were created for dangerous addresses`);
    },
    soft
  );
  await t.step(
    'a mention is highlighted, and stronger for the person mentioned',
    async () => {
      await alice.send(ping);
      await bob.msg(`please-${t.tag}`).locator('.mention.me').waitFor();
      await carol.msg(`please-${t.tag}`).locator('.mention').waitFor();
      const mine = await carol.msg(`please-${t.tag}`).locator('.mention.me').count();
      if (mine !== 0) throw new Error("Carol's screen marks the mention as hers");
    },
    soft
  );
  await t.step(
    'Bob sees that Alice is typing in the group',
    async () => {
      await alice.page.getByLabel('Message', { exact: true }).pressSequentially('abc');
      await bob.page.locator('.chat-head .muted', { hasText: 'typing' }).waitFor();
    },
    soft
  );
  await t.step(
    'Bob finds a message through the search panel',
    async () => {
      await bob.page.getByRole('button', { name: /Search in this chat/ }).click();
      await bob.page.getByLabel('Search messages').fill(`docs/page-${t.tag}`);
      await bob.page.locator('.search-hit', { hasText: 'example.com' }).first().waitFor();
    },
    soft
  );
  await t.step(
    'Bob forwards a message to Carol, found by searching her username',
    async () => {
      await bob.menuAction(`please-${t.tag}`, /Forward/);
      const dialog = bob.page.getByRole('dialog', { name: /Forward/ });
      await dialog.getByLabel('Find a chat').fill(carol.name);
      const row = dialog.locator('.forward-row', { hasText: `@${carol.name}` });
      await row.waitFor();
      await row.getByRole('button', { name: 'Send' }).click();
      await row.getByText('✓ Sent').waitFor();
      await dialog.getByRole('button', { name: 'Close' }).click();
      await carol.openChat(bob.name);
      await carol.bubble(`please-${t.tag}`).waitFor();
    },
    soft
  );
}

// File: client/e2e/scenarios/11-conversation.mjs
// End of file
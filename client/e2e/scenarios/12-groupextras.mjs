// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/12-groupextras.mjs
// Purpose : Group read state, burn-after-read, emoji, drafts and notices, in three
//           real browsers. Setup in order: three people register, Alice creates a group
//           with Bob and Carol, and Bob and Carol open it. Then independent SOFT steps:
//           SEEN BY - with both looking at the group, Alice's message shows "Seen by
//           everyone"; BURN - a burn-after-read message goes to the group, both read it,
//           and it disappears from Bob's screen (the countdown only starts when EVERY
//           member has read); EMOJI - Bob picks an emoji and it lands in his message box;
//           DRAFTS - Bob types without sending, visits Settings and comes back: the text
//           is still there; NOTICES - while Carol is on another page Alice posts, Carol
//           gets an in-app notice naming the group (without the text) and her tab title
//           shows an unread count.
// =============================================================================
import { until } from '../lib/util.mjs';

export const name = 'groupextras';
export const title = 'seen by, group burn-after-read, emoji, drafts, notices';
export const timeout = 480_000;

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const carol = await t.user('carol');
  const soft = { soft: true };
  const title = `Club-${t.tag}`;
  const seen = `seen-${t.tag}`;
  const burn = `burn-${t.tag}`;
  const draft = `draft-${t.tag}`;
  const toast = `toast-${t.tag}`;
  const box = (person) => person.page.getByLabel('Message', { exact: true });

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
    'Alice sees that both have read her message',
    async () => {
      await alice.send(seen);
      const line = alice.msg(seen).locator('.seen-by');
      await until(async () => ((await line.count()) ? (await line.innerText()) === 'Seen by everyone' : false), {
        timeout: 40_000,
        message: 'Alice to see "Seen by everyone"',
      });
    },
    soft
  );
  await t.step(
    'a burn-after-read message disappears after everyone has read it',
    async () => {
      await alice.page.getByLabel('Message type').selectOption('burn:10');
      await alice.send(burn);
      await bob.bubble(burn).waitFor();
      await carol.bubble(burn).waitFor();
      await bob.bubble(burn).waitFor({ state: 'hidden', timeout: 90_000 });
      await alice.page.getByLabel('Message type').selectOption('');
    },
    soft
  );
  await t.step(
    'an emoji picked in the picker lands in the message box',
    async () => {
      await bob.page.getByRole('button', { name: 'Insert emoji' }).click();
      await bob.page.getByRole('group', { name: 'Emoji' }).getByRole('button', { name: '👍' }).click();
      const value = await box(bob).inputValue();
      if (!value.includes('👍')) throw new Error(`the message box holds "${value}"`);
      await box(bob).fill('');
    },
    soft
  );
  await t.step(
    'a draft survives a visit to another page',
    async () => {
      await box(bob).fill(draft);
      await bob.go('Settings');
      await bob.page.getByRole('heading', { name: 'Notifications', exact: true }).waitFor();
      await bob.openGroup(title);
      const value = await box(bob).inputValue();
      if (value !== draft) throw new Error(`the draft came back as "${value}"`);
      await box(bob).fill('');
    },
    soft
  );
  await t.step(
    'a new message in a chat you are not looking at gives a notice and an unread count',
    async () => {
      await carol.go('Settings');
      await carol.page.getByRole('heading', { name: 'Notifications', exact: true }).waitFor();
      await alice.send(toast);
      const notice = carol.page.locator('.toasts .toast', { hasText: title });
      await notice.waitFor();
      if ((await notice.innerText()).includes(toast)) throw new Error('the notice contains the message text');
      await until(async () => (await carol.page.title()).startsWith('(1)'), { timeout: 15_000, message: 'the tab title to show (1)' });
    },
    soft
  );
}

// File: client/e2e/scenarios/12-groupextras.mjs
// End of file
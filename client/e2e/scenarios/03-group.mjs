// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/03-group.mjs
// Purpose : Group chat and its encryption, in three real browsers. The core flow
//           must work in order: Alice creates a group with Bob (the key is made in
//           her browser and wrapped for him); the group appears for Bob; they
//           exchange messages; Alice adds Carol through the Info panel - Carol reads
//           new messages but NOT the ones from before she joined. Then independent
//           features are checked as SOFT steps: Alice creates a poll and sees it;
//           Bob receives it live (on a miss the step reloads Bob and says whether
//           the poll is on the server and only the live update is missing); Bob
//           votes and the live count updates for both; announcement-only locks
//           Carol's message box and can be switched off again (the checkbox is
//           CLICKED, not "checked": it only changes after the server has answered,
//           and a "check" would wrongly fail because the box does not flip
//           instantly). Finally Alice removes Bob: the group is re-keyed by an
//           admin's browser, a message sent afterwards reaches Carol, and Bob's
//           group is gone.
// =============================================================================
import { until } from '../lib/util.mjs';

export const name = 'group';
export const title = 'groups, keys, polls and re-keying';
export const timeout = 480_000;

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const carol = await t.user('carol');
  const title = `Team-${t.tag}`;
  const g1 = `g1-${t.tag}`;
  const g2 = `g2-${t.tag}`;
  const g3 = `g3-${t.tag}`;
  const g4 = `g4-${t.tag}`;
  const soft = { soft: true };

  await t.step('three people register', () => Promise.all([alice.register(), bob.register(), carol.register()]));
  await t.step('Alice creates a group with Bob', async () => {
    await alice.page.locator('a[aria-label="New group"]').click();
    await alice.page.getByLabel('Group name').fill(title);
    await alice.page.getByPlaceholder('Search a username…').fill(bob.name);
    await alice.page.locator('.people .chat-item', { hasText: `@${bob.name}` }).click();
    await alice.page.getByRole('button', { name: /^Create group/ }).click();
    await alice.page.locator('.chat-head strong', { hasText: title }).waitFor();
  });
  await t.step("the group appears in Bob's list and he opens it", () => bob.openGroup(title));
  await t.step('Alice posts and Bob reads it (decrypted with the group key)', async () => {
    await alice.send(g1);
    await bob.bubble(g1).waitFor();
  });
  await t.step('Bob replies and Alice sees it with his name above', async () => {
    await bob.send(g2);
    await alice.bubble(g2).waitFor();
    await alice.page.locator('.sender', { hasText: `@${bob.name}` }).first().waitFor();
  });
  await t.step('Alice opens Info and adds Carol', async () => {
    await alice.page.getByRole('button', { name: /Info/ }).click();
    await alice.page.getByPlaceholder('Search a username…').fill(carol.name);
    await alice.page.locator('.info .chat-item', { hasText: `Add @${carol.name}` }).click();
    await alice.page.locator('.info .member', { hasText: `@${carol.name}` }).waitFor();
  });
  await t.step('Carol reads new messages but not the ones from before she joined', async () => {
    await carol.openGroup(title);
    await alice.send(g3);
    await carol.bubble(g3).waitFor();
    if (await carol.page.locator('.messages .bubble', { hasText: g1 }).count()) throw new Error('Carol can see a message from before she joined');
  });

  await t.step(
    'Alice creates a poll and sees it',
    async () => {
      await alice.page.getByRole('button', { name: 'Create a poll' }).click();
      await alice.page.getByLabel('Question').fill(`Lunch-${t.tag}?`);
      await alice.page.getByLabel('Option 1').fill('Yes');
      await alice.page.getByLabel('Option 2').fill('No');
      await alice.page.getByRole('button', { name: 'Create poll', exact: true }).click();
      await alice.page.locator('.polls-bar').waitFor();
    },
    soft
  );
  await t.step(
    'Bob receives the poll live',
    async () => {
      try {
        await bob.page.locator('.polls-bar').waitFor({ timeout: 10_000 });
      } catch {
        await bob.page.reload();
        await bob.waitReady();
        const there = await bob.page.locator('.polls-bar').waitFor({ timeout: 10_000 }).then(() => true, () => false);
        throw new Error(there ? 'the poll is on the server but Bob did not get the live update' : 'the poll is not on the server for Bob either');
      }
    },
    soft
  );
  await t.step(
    'Bob votes and the live count updates for Alice',
    async () => {
      await bob.page.locator('.polls-bar .pins-head').click();
      await bob.page.locator('.poll-option', { hasText: 'Yes' }).click();
      await bob.page.locator('.poll-option', { hasText: 'Yes' }).filter({ hasText: '1 · 100%' }).waitFor();
      await alice.page.locator('.polls-bar .pins-head').click();
      await alice.page.locator('.poll-option', { hasText: 'Yes' }).filter({ hasText: '1 · 100%' }).waitFor();
    },
    soft
  );
  await t.step(
    "announcement-only locks Carol's message box and can be turned off again",
    async () => {
      await alice.page.getByLabel('Announcement-only').click();
      await carol.page.getByText('Only admins can post in this group.').first().waitFor();
      const box = carol.page.getByLabel('Message', { exact: true });
      await until(() => box.isDisabled(), { timeout: 20_000, message: "Carol's message box to be disabled" });
      await alice.page.getByLabel('Announcement-only').click();
      await until(async () => !(await box.isDisabled()), { timeout: 20_000, message: "Carol's message box to be enabled again" });
    },
    soft
  );

  await t.step('Alice removes Bob; the group is re-keyed and still works for Carol', async () => {
    const row = alice.page.locator('.info .member', { hasText: `@${bob.name}` });
    await row.getByRole('button', { name: 'Remove', exact: true }).click();
    await row.waitFor({ state: 'detached' });
    await alice.send(g4);
    await carol.bubble(g4).waitFor({ timeout: 40_000 });
  });
  await t.step('Bob no longer has the group', () => bob.page.locator('.groups a.chat-item', { hasText: title }).waitFor({ state: 'detached' }));
}

// File: client/e2e/scenarios/03-group.mjs
// End of file
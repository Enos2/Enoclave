// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/10-features.mjs
// Purpose : Chat options, replies, profile links and export, in three real browsers.
//           The setup must work in order: three people register and Alice chats with
//           Bob and then with Carol. Then each feature is an independent SOFT step:
//           PIN - Alice pins the older chat (Bob) and it moves above Carol's, with a
//           pin marker; MUTE - muting shows the end time and a 🔕 marker in the list
//           and unmuting removes it; DEFAULT TIMER - choosing "1 hour" makes the
//           message box start on that timer and the next message carries the
//           disappearing marker, then the timer is switched off again; ARCHIVE - the
//           chat leaves the list, appears under "Archived" and comes back;
//           REPLY - Bob writes, Alice replies through the menu, and both see the
//           quoted block; PROFILE LINK - Carol's link opens a chat with her for Bob;
//           EXPORT - Alice's export downloads a text file that contains the
//           conversation.
// =============================================================================
import { readFile } from 'node:fs/promises';
import { until } from '../lib/util.mjs';

export const name = 'features';
export const title = 'chat options, replies, profile links, export';
export const timeout = 480_000;

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const carol = await t.user('carol');
  const soft = { soft: true };
  const question = `question-${t.tag}`;
  const answer = `answer-${t.tag}`;
  const timed = `timed-${t.tag}`;

  const options = () => alice.page.getByRole('button', { name: /Chat options/ });
  const openOptions = async () => {
    if (!(await alice.page.getByRole('group', { name: 'Chat options' }).count())) await options().click();
  };
  const firstRow = () => alice.page.locator('nav[aria-label="Chats"] a.chat-item').first();
  const rowOf = (person) => alice.page.locator('nav[aria-label="Chats"] a.chat-item', { hasText: `@${person.name}` });

  await t.step('three people register', () => Promise.all([alice.register(), bob.register(), carol.register()]));
  await t.step('Alice chats with Bob and then with Carol', async () => {
    await alice.startChatWith(bob.name);
    await alice.send(`hi-bob-${t.tag}`);
    await alice.startChatWith(carol.name);
    await alice.send(`hi-carol-${t.tag}`);
    await until(async () => (await firstRow().innerText()).includes(carol.name), { message: "Carol's chat to be on top" });
  });
  await t.step('Alice opens the chat with Bob', () => alice.openChat(bob.name));

  await t.step(
    'pinning moves the chat to the top and marks it',
    async () => {
      await openOptions();
      await alice.page.getByRole('button', { name: 'Pin chat', exact: true }).click();
      await until(async () => (await firstRow().innerText()).includes(bob.name), { message: "Bob's pinned chat to move to the top" });
      await rowOf(bob).getByLabel('Pinned').waitFor();
    },
    soft
  );
  await t.step(
    'muting shows the end time and a marker, unmuting removes them',
    async () => {
      await openOptions();
      await alice.page.getByLabel('Mute notifications').selectOption({ label: '1 hour' });
      await alice.page.getByText(/Muted until/).waitFor();
      await rowOf(bob).getByLabel('Muted').waitFor();
      await alice.page.getByRole('button', { name: 'Unmute', exact: true }).click();
      await rowOf(bob).getByLabel('Muted').waitFor({ state: 'detached' });
    },
    soft
  );
  await t.step(
    'a default timer makes the message box start on it',
    async () => {
      await openOptions();
      await alice.page.getByLabel('New messages disappear').selectOption({ label: '1 hour' });
      await until(async () => (await alice.page.getByLabel('Message type').inputValue()) === 'ttl:3600', { message: 'the message box to start on 1 hour' });
      await alice.send(timed);
      await alice.msg(timed).locator('.meta', { hasText: '⏱' }).waitFor();
      await alice.page.getByLabel('New messages disappear').selectOption({ label: 'Off' });
      await until(async () => (await alice.page.getByLabel('Message type').inputValue()) === '', { message: 'the message box to return to normal' });
    },
    soft
  );
  await t.step(
    'archiving moves the chat to the Archived list and unarchiving brings it back',
    async () => {
      await openOptions();
      await alice.page.getByRole('button', { name: 'Archive chat', exact: true }).click();
      await rowOf(bob).waitFor({ state: 'detached' });
      await alice.page.locator('details.archived summary').first().click();
      await alice.page.locator('nav[aria-label="Archived chats"] a.chat-item', { hasText: `@${bob.name}` }).waitFor();
      await alice.page.getByRole('button', { name: 'Unarchive chat', exact: true }).click();
      await rowOf(bob).waitFor();
    },
    soft
  );
  await t.step(
    'a reply shows a quoted block for both people',
    async () => {
      await bob.openChat(alice.name);
      await bob.send(question);
      await alice.bubble(question).waitFor();
      await alice.menuAction(question, /Reply/);
      await alice.page.locator('.reply-bar', { hasText: question }).waitFor();
      await alice.send(answer);
      await alice.page.locator('.reply-bar').waitFor({ state: 'detached' });
      await alice.page.locator('.quote', { hasText: question }).waitFor();
      await bob.bubble(answer).waitFor();
      await bob.page.locator('.quote', { hasText: question }).waitFor();
    },
    soft
  );
  await t.step(
    "Carol's profile link opens a chat with her",
    async () => {
      await carol.go('Settings');
      const link = await carol.page.getByLabel('Your profile link').inputValue();
      if (!link.includes(`#/u/${carol.name}`)) throw new Error(`unexpected profile link "${link}"`);
      await bob.page.goto(link);
      await bob.page.locator('.chat-head strong', { hasText: `@${carol.name}` }).waitFor();
    },
    soft
  );
  await t.step(
    'exporting a chat downloads a text file with the conversation',
    async () => {
      await alice.openChat(bob.name);
      await alice.bubble(answer).waitFor();
      await openOptions();
      const [download] = await Promise.all([alice.page.waitForEvent('download'), alice.page.getByRole('button', { name: 'Export chat (text file)' }).click()]);
      if (!download.suggestedFilename().startsWith('enoclave-chat-')) throw new Error(`unexpected file name "${download.suggestedFilename()}"`);
      const text = await readFile(await download.path(), 'utf8');
      for (const part of [question, answer, 'Enoclave chat export']) if (!text.includes(part)) throw new Error(`the export does not contain "${part}"`);
    },
    soft
  );
}

// File: client/e2e/scenarios/10-features.mjs
// End of file
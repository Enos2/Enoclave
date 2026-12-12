// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/04-files.mjs
// Purpose : Attachments and scheduling, in two real browsers. The file flow must
//           work in order: Alice attaches a text file (encrypted in her browser,
//           uploaded as ciphertext, the key travels inside an encrypted message);
//           Bob sees the file card, downloads it and the saved file must be
//           BYTE-FOR-BYTE what Alice attached, with the same name. Then two
//           independent features are checked as SOFT steps: a voice note recorded
//           with the browser's fake microphone that Bob can play, and a message
//           Alice schedules 150 seconds ahead (the date field has MINUTE precision
//           and rounds down, and the app requires at least a minute, so 90 seconds
//           would fail at random) - it shows on the Scheduled page and the server
//           delivers it to Bob at that time while Alice is on another page. The
//           delivery step fails immediately, instead of waiting for minutes, when
//           the scheduling step did not succeed.
// =============================================================================
import { readFile } from 'node:fs/promises';
import { sleep } from '../lib/util.mjs';

export const name = 'files';
export const title = 'encrypted files, voice notes and scheduled messages';
export const timeout = 540_000;

const pad = (n) => String(n).padStart(2, '0');
const localInput = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const fileName = `notes-${t.tag}.txt`;
  const content = `secret notes ${t.tag}\nline two ✓`;
  const later = `later-${t.tag}`;
  const soft = { soft: true };
  let scheduled = false;

  await t.step('two people register and start a chat', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`opener-${t.tag}`);
  });
  await t.step('Alice attaches a file', async () => {
    await alice.page.locator('input[type="file"]').setInputFiles({ name: fileName, mimeType: 'text/plain', buffer: Buffer.from(content) });
    await alice.page.locator('.file-card .file-name', { hasText: fileName }).waitFor({ timeout: 40_000 });
  });
  await t.step('Bob sees the file card', async () => {
    await bob.openChat(alice.name);
    await bob.page.locator('.file-card .file-name', { hasText: fileName }).waitFor();
  });
  await t.step('Bob downloads it and gets exactly what Alice attached', async () => {
    const card = bob.page.locator('.file-card', { hasText: fileName });
    const [download] = await Promise.all([bob.page.waitForEvent('download'), card.getByRole('button', { name: 'Download' }).click()]);
    if (download.suggestedFilename() !== fileName) throw new Error(`the saved file is called "${download.suggestedFilename()}"`);
    const saved = await readFile(await download.path(), 'utf8');
    if (saved !== content) throw new Error('the downloaded content differs from the original');
  });

  await t.step(
    'Alice records and sends a voice note',
    async () => {
      await alice.page.getByRole('button', { name: 'Record a voice note' }).click();
      await alice.page.locator('.recording').waitFor();
      await sleep(2500);
      await alice.page.locator('.recording').getByRole('button', { name: 'Send' }).click();
      await alice.page.locator('.voice-card').first().waitFor({ timeout: 40_000 });
    },
    soft
  );
  await t.step(
    'Bob can play the voice note',
    async () => {
      const card = bob.page.locator('.voice-card').first();
      await card.waitFor();
      await card.getByRole('button', { name: /Play/ }).click();
      await card.locator('audio').waitFor();
    },
    soft
  );
  await t.step(
    'Alice schedules a message 150 seconds ahead',
    async () => {
      await alice.page.getByLabel('Message', { exact: true }).fill(later);
      await alice.page.getByRole('button', { name: 'Schedule this message' }).click();
      await alice.page.locator('input[type="datetime-local"]').fill(localInput(Date.now() + 150_000));
      await alice.page.getByRole('button', { name: 'Schedule', exact: true }).click();
      await alice.page.getByText(/Scheduled for/).first().waitFor();
      await alice.go('Scheduled');
      await alice.page.locator('.people li', { hasText: `@${bob.name}` }).waitFor();
      scheduled = true;
    },
    soft
  );
  await t.step(
    'the server delivers it to Bob at that time',
    async () => {
      if (!scheduled) throw new Error('nothing was scheduled (see the failure above)');
      await bob.bubble(later).waitFor({ timeout: 240_000 });
    },
    { timeout: 300_000, soft: true }
  );
}

// File: client/e2e/scenarios/04-files.mjs
// End of file
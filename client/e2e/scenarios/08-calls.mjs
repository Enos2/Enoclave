// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/08-calls.mjs
// Purpose : Voice calls between two real browsers with Chromium's fake microphone.
//           Alice rings Bob (the call setup travels end-to-end encrypted through the
//           server); Bob's screen shows the incoming call and he accepts; both
//           screens reach the connected state with a running timer; Alice mutes and
//           unmutes; Alice hangs up and both see that the call ended. Then Alice
//           calls again and Bob declines: Alice is told it was declined. Both browsers
//           are on the same computer, so no STUN or TURN server is needed. This is the
//           scenario most likely to need adjustment on unusual networks or browsers.
// =============================================================================
import { until } from '../lib/util.mjs';

export const name = 'calls';
export const title = 'voice calls (WebRTC with fake microphones)';
export const timeout = 300_000;

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');

  const connected = (person) =>
    until(async () => /^\d+:\d\d$/.test(await person.page.locator('.call-status').first().innerText({ timeout: 1000 }).catch(() => '')), {
      timeout: 60_000,
      message: `${person.label}'s call to connect`,
    });

  await t.step('two people register and have a chat', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`hi-${t.tag}`);
    await bob.openChat(alice.name);
    await bob.bubble(`hi-${t.tag}`).waitFor();
  });
  await t.step('Alice rings Bob and his screen shows the incoming call', async () => {
    await alice.page.getByRole('button', { name: 'Voice call' }).click();
    await alice.page.getByText(/Calling @/).waitFor();
    await bob.page.getByRole('alertdialog', { name: 'Incoming call' }).waitFor();
  });
  await t.step('Bob accepts and both reach the connected state', async () => {
    await bob.page.getByRole('button', { name: 'Accept' }).click();
    await Promise.all([connected(alice), connected(bob)]);
  });
  await t.step('Alice mutes and unmutes', async () => {
    await alice.page.getByRole('button', { name: 'Mute', exact: true }).click();
    await alice.page.getByRole('button', { name: 'Unmute', exact: true }).waitFor();
    await alice.page.getByRole('button', { name: 'Unmute', exact: true }).click();
    await alice.page.getByRole('button', { name: 'Mute', exact: true }).waitFor();
  });
  await t.step('Alice hangs up and both see the call ended', async () => {
    await alice.page.getByRole('button', { name: 'Hang up' }).click();
    await alice.page.getByText('Call ended.').waitFor();
    await bob.page.getByText('Call ended.').waitFor();
  });
  await t.step('Alice calls again and Bob declines', async () => {
    await alice.page.locator('.call-toast').waitFor({ state: 'detached', timeout: 15_000 });
    await alice.page.getByRole('button', { name: 'Voice call' }).click();
    await bob.page.getByRole('alertdialog', { name: 'Incoming call' }).waitFor();
    await bob.page.getByRole('button', { name: 'Decline' }).click();
    await alice.page.getByText('The call was declined.').waitFor();
  });
}

// File: client/e2e/scenarios/08-calls.mjs
// End of file
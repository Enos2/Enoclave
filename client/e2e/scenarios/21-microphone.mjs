// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/21-microphone.mjs
// Purpose : The microphone must never stay on: not when the chat is left while the browser is
//           still granting access, and not when the record button is clicked twice.
// =============================================================================
export const name = 'microphone';
export const title = 'releasing the microphone';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  const button = () => alice.page.getByRole('button', { name: 'Record a voice note' });
  const live = () => alice.page.evaluate(() => window.streams.flatMap((s) => s.getTracks()).filter((x) => x.readyState === 'live').length);

  await t.step('two people register and Alice opens a chat with a slow microphone', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.page.evaluate(() => {
      const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      window.streams = [];
      navigator.mediaDevices.getUserMedia = async (options) => {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const stream = await real(options);
        window.streams.push(stream);
        return stream;
      };
    });
  });
  await t.step('a double click leaves no microphone on after Cancel', async () => {
    await button().dblclick();
    await alice.page.waitForTimeout(2000);
    await alice.page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await alice.page.waitForTimeout(500);
    if (await live()) throw new Error(`${await live()} microphone tracks are still live`);
  }, { soft: true });
  await t.step('leaving while access is being granted leaves no microphone on', async () => {
    await alice.page.evaluate(() => { window.streams.length = 0; });
    await button().click();
    await alice.page.evaluate(() => { window.location.hash = '#/settings'; });
    await alice.page.waitForTimeout(2000);
    if (await live()) throw new Error(`${await live()} microphone tracks are still live`);
  }, { soft: true });
}

// File: client/e2e/scenarios/21-microphone.mjs
// End of file

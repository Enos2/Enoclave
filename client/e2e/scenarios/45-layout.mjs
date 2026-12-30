// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/45-layout.mjs
// Purpose : The message box stays wide enough to write in, on a desktop and on a phone.
// =============================================================================
export const name = 'layout';
export const title = 'the message box stays wide';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');

  await t.step('the box is wide on both screen sizes', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    for (const [width, height] of [[1100, 750], [390, 760]]) {
      await alice.page.setViewportSize({ width, height });
      const box = await alice.page.getByLabel('Message', { exact: true }).boundingBox();
      if (box.width < 150) throw new Error(`only ${Math.round(box.width)} px wide at ${width} px`);
    }
  });
}

// File: client/e2e/scenarios/45-layout.mjs
// End of file

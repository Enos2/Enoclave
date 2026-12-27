// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/24-reconnect.mjs
// Purpose : Older messages that were loaded stay on screen after the connection drops and
//           comes back.
// =============================================================================
export const name = 'reconnect';
export const title = 'older messages after a reconnect';
export const timeout = 360_000;

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');
  let socket = null;
  await bob.page.routeWebSocket(/socket\.io/, (ws) => {
    ws.connectToServer();
    socket = ws;
  });
  const first = `first-${t.tag}`;

  await t.step('Alice writes 106 messages to Bob', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(first);
    for (let i = 0; i < 105; i += 1) {
      await alice.page.waitForTimeout(400); // stay under the server's send limit
      await alice.send(`m${i}-${t.tag}`);
    }
  });
  await t.step('Bob loads the older ones', async () => {
    await bob.page.reload();
    await bob.openChat(alice.name);
    await bob.page.getByRole('button', { name: 'Load older messages' }).click();
    await bob.bubble(first).waitFor();
  });
  await t.step('they are still there after the connection drops', async () => {
    const reload = bob.page.waitForResponse((r) => /\/api\/messages\/[0-9a-f-]{36}\?limit=100$/.test(r.url()));
    await socket.close();
    await reload;
    await bob.page.waitForTimeout(2000);
    await bob.bubble(first).waitFor({ timeout: 10_000 });
  });
}

// File: client/e2e/scenarios/24-reconnect.mjs
// End of file

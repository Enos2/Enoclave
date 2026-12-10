// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/07-moderation.mjs
// Purpose : Reporting and the admin console, in three real browsers. A moderator is
//           made an administrator the only allowed way (the server's script) and the
//           Admin menu appears for them. Bad sends Rep a message; Rep reports the
//           message with its text included; the moderator sees the report with the
//           two evidence boxes (recorded by the server / written by the reporter,
//           unverified) and dismisses it. Rep then reports the PERSON; the moderator
//           comes back to the list (which must show the new report without a manual
//           refresh) and suspends Bad with a reason: Bad is signed out live and sees
//           the suspension notice. The moderator lifts the suspension on the Users
//           tab, Bad logs in again, and the audit trail lists both decisions.
// =============================================================================
export const name = 'moderation';
export const title = 'reporting, admin console, suspension';
export const timeout = 480_000;

export async function run(t) {
  const mod = await t.user('mod');
  const rep = await t.user('rep');
  const bad = await t.user('bad');
  const text = `rude-${t.tag}`;

  await t.step('three people register', () => Promise.all([mod.register(), rep.register(), bad.register()]));
  await t.step('the moderator is made an admin and the Admin menu appears', async () => {
    await t.makeAdmin(mod.name);
    await mod.reload();
    await mod.page.getByRole('link', { name: 'Admin', exact: true }).waitFor();
  });
  await t.step('Bad sends Rep a message', async () => {
    await bad.startChatWith(rep.name);
    await bad.send(text);
    await rep.openChat(bad.name);
    await rep.bubble(text).waitFor();
  });
  await t.step('Rep reports the message with its text', async () => {
    await rep.menuAction(text, /Report message/);
    const dialog = rep.page.getByRole('dialog', { name: /Report a message/ });
    await dialog.getByLabel('Reason').selectOption('spam');
    await dialog.getByLabel('Include the text of this message').check();
    await dialog.getByRole('button', { name: 'Send report' }).click();
    await dialog.getByText(/Report sent/).waitFor();
    await dialog.getByRole('button', { name: 'Close' }).click();
  });
  await t.step(
    'the Overview tab shows server numbers',
    async () => {
      await mod.go('Admin');
      await mod.page.locator('.tile').first().waitFor();
    },
    { soft: true }
  );
  await t.step('the moderator opens the report and sees both evidence boxes', async () => {
    await mod.page.getByRole('tab', { name: 'Reports' }).click();
    await mod.page.locator('.report-row', { hasText: `@${bad.name}` }).first().click();
    await mod.page.getByText('Recorded by the server').waitFor();
    await mod.page.locator('.evidence.unverified', { hasText: text }).waitFor();
  });
  await t.step('the moderator dismisses it', async () => {
    await mod.page.getByRole('button', { name: 'Dismiss', exact: true }).click();
    await mod.page.getByText(/Closed/).first().waitFor();
  });
  await t.step('Rep reports the person', async () => {
    await rep.menuAction(text, /Report @/);
    const dialog = rep.page.getByRole('dialog', { name: /Report @/ });
    await dialog.getByRole('button', { name: 'Send report' }).click();
    await dialog.getByText(/Report sent/).waitFor();
    await dialog.getByRole('button', { name: 'Close' }).click();
  });
  await t.step('the moderator suspends Bad and Bad is signed out live', async () => {
    await mod.page.getByRole('button', { name: '← All reports' }).click();
    await mod.page.locator('.report-row', { hasText: `@${bad.name}` }).first().click();
    await mod.page.getByLabel('Reason', { exact: true }).fill('e2e test');
    await mod.page.getByRole('button', { name: 'Suspend', exact: true }).click();
    await bad.page.getByText('This account has been suspended.').waitFor({ timeout: 30_000 });
  });
  await t.step('the moderator lifts the suspension and Bad can log in again', async () => {
    await mod.page.getByRole('tab', { name: 'Users' }).click();
    await mod.page.getByLabel('Search users').fill(bad.name);
    const card = mod.page.locator('.user-card', { hasText: `@${bad.name}` });
    await card.getByRole('button', { name: 'Lift suspension' }).click();
    await card.getByText('Not suspended').waitFor();
    await bad.login();
  });
  await t.step('the audit trail lists both decisions', async () => {
    await mod.page.getByRole('tab', { name: 'Audit trail' }).click();
    await mod.page.getByText(/Dismissed a report about/).first().waitFor();
    await mod.page.getByText(/Lifted the suspension of/).first().waitFor();
  });
}

// File: client/e2e/scenarios/07-moderation.mjs
// End of file
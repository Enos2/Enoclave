// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/05-account.mjs
// Purpose : Settings and account security, in one real browser. Features are
//           checked as independent SOFT steps wherever possible: a privacy toggle is
//           saved on the server and survives a reload; the dark theme applies and is
//           remembered; the security checkup shows a score and warns that two-factor
//           is off; the passphrase and then the username are changed (the username
//           step checks the OUTCOME - the header shows the new name - before it checks
//           the confirmation text); two-factor is turned on with a REAL one-time code
//           computed from the secret the app shows (an independent implementation of
//           the standard) and ten recovery codes appear; logging in then asks for a
//           code, a recovery code works once and only once; the data export downloads
//           as JSON that contains the profile and no passphrase hash. The last step
//           deletes the account and checks it can no longer log in.
// =============================================================================
import { readFile } from 'node:fs/promises';
import { totp } from '../lib/totp.mjs';

export const name = 'account';
export const title = 'settings, passphrase, username, two-factor, export, deletion';
export const timeout = 480_000;

export async function run(t) {
  const alice = await t.user('alice');
  const newPass = `new-pass-${t.tag}-xyz`;
  const newName = `${alice.name}_b`;
  const soft = { soft: true };
  let codes = [];

  await t.step('a person registers', () => alice.register());
  await t.step(
    'a privacy toggle is saved on the server and survives a reload',
    async () => {
      await alice.go('Settings');
      const box = alice.page.getByLabel('Typing indicators');
      await box.waitFor();
      await Promise.all([alice.page.waitForResponse((r) => r.url().includes('/api/settings') && r.request().method() === 'PUT'), box.uncheck()]);
      await alice.reload();
      await box.waitFor();
      if (await box.isChecked()) throw new Error('the toggle was not saved');
    },
    soft
  );
  await t.step(
    'the dark theme applies at once and is remembered',
    async () => {
      await alice.page.getByLabel('Dark', { exact: true }).check();
      await alice.page.locator('html[data-theme="dark"]').waitFor({ state: 'attached' });
      await alice.reload();
      await alice.page.locator('html[data-theme="dark"]').waitFor({ state: 'attached' });
    },
    soft
  );
  await t.step(
    'the security checkup shows a score and warns that two-factor is off',
    async () => {
      await alice.go('Security');
      await alice.page.locator('.score strong').waitFor();
      await alice.page.getByText('Two-factor authentication is off').waitFor();
    },
    soft
  );
  await t.step(
    'the passphrase can be changed',
    async () => {
      const card = alice.section('Change passphrase');
      await card.getByLabel('Current passphrase', { exact: true }).fill(alice.password);
      await card.getByLabel('New passphrase', { exact: true }).fill(newPass);
      await card.getByLabel('Repeat the new passphrase', { exact: true }).fill(newPass);
      await card.getByRole('button', { name: 'Change passphrase' }).click();
      await card.getByText(/Passphrase changed/).waitFor();
      alice.password = newPass;
    },
    soft
  );
  await t.step(
    'the username can be changed',
    async () => {
      const card = alice.section('Username');
      await card.getByLabel('New username').fill(newName);
      await card.getByLabel('Passphrase', { exact: true }).fill(alice.password);
      await card.getByRole('button', { name: 'Change username' }).click();
      await alice.page.locator('.account-name strong', { hasText: `@${newName}` }).waitFor();
      alice.name = newName;
      await card.getByText(new RegExp(`Your username is now @${newName}`)).waitFor();
    },
    soft
  );
  await t.step(
    'two-factor is turned on with a real one-time code and gives ten recovery codes',
    async () => {
      const card = alice.section('Two-factor authentication');
      await card.getByRole('button', { name: 'Turn on', exact: true }).click();
      await card.getByLabel('Confirm your passphrase').fill(alice.password);
      await card.getByRole('button', { name: 'Continue' }).click();
      const secret = (await card.locator('code.secret').innerText()).replace(/\s+/g, '');
      await card.getByLabel('Then enter the 6-digit code it shows').fill(totp(secret));
      await card.getByRole('button', { name: 'Turn on', exact: true }).click();
      await card.locator('ul.codes li code').first().waitFor();
      codes = await card.locator('ul.codes li code').allInnerTexts();
      if (codes.length !== 10) throw new Error(`expected 10 recovery codes, got ${codes.length}`);
      await card.getByLabel('I saved my recovery codes somewhere safe').check();
      await card.getByRole('button', { name: 'Done' }).click();
      await card.getByText(/✓ On/).waitFor();
    },
    soft
  );
  await t.step(
    'logging in now asks for a code; a recovery code works',
    async () => {
      await alice.logout();
      await alice.fillLogin(alice.name, alice.password);
      await alice.page.getByLabel('Code from your authenticator app').waitFor();
      await alice.page.getByRole('button', { name: 'Use a recovery code instead' }).click();
      await alice.page.getByLabel('Recovery code').fill(codes[0]);
      await alice.page.getByRole('button', { name: 'Log in', exact: true }).click();
      await alice.waitReady();
    },
    soft
  );
  await t.step(
    'the same recovery code does not work a second time, the next one does',
    async () => {
      await alice.logout();
      await alice.fillLogin(alice.name, alice.password);
      await alice.page.getByRole('button', { name: 'Use a recovery code instead' }).click();
      await alice.page.getByLabel('Recovery code').fill(codes[0]);
      await alice.page.getByRole('button', { name: 'Log in', exact: true }).click();
      await alice.page.getByText('Wrong username, passphrase or code.').waitFor();
      await alice.page.getByLabel('Recovery code').fill(codes[1]);
      await alice.page.getByRole('button', { name: 'Log in', exact: true }).click();
      await alice.waitReady();
    },
    soft
  );
  await t.step(
    'the data export contains the profile and no passphrase hash',
    async () => {
      await alice.go('Security');
      const card = alice.section('Export my data');
      await card.getByLabel('Passphrase', { exact: true }).fill(alice.password);
      const [download] = await Promise.all([alice.page.waitForEvent('download'), card.getByRole('button', { name: 'Download my data' }).click()]);
      const text = await readFile(await download.path(), 'utf8');
      const data = JSON.parse(text);
      if (data.profile?.username !== alice.name) throw new Error(`the export has the wrong profile: ${JSON.stringify(data.profile)}`);
      if (/password_hash|secret_enc|code_hash/i.test(text)) throw new Error('the export contains secret material');
    },
    soft
  );
  await t.step('the account can be deleted and can no longer log in', async () => {
    // something this account saved on the device, which must go with it
    await alice.page.evaluate(() => { window.location.hash = '#/settings'; });
    await alice.page.getByLabel('New phrase').fill('bye for now');
    await alice.page.getByRole('button', { name: 'Save phrase' }).click();
    await alice.go('Security');
    const card = alice.section('Delete my account');
    await card.getByLabel(/Type your username/).fill(alice.name);
    await card.getByLabel('Passphrase', { exact: true }).fill(alice.password);
    await card.getByRole('button', { name: 'Delete my account', exact: true }).click();
    await alice.page.getByText('Your account was deleted.').waitFor();
    const left = await alice.page.evaluate(() => Object.keys(localStorage).filter((k) => /^enoclave\.(phrases|note|reminders)/.test(k)));
    if (left.length) throw new Error(`left behind: ${left}`);
    await alice.fillLogin(alice.name, alice.password);
    await alice.page.getByText('Wrong username, passphrase or code.').waitFor();
  });
}

// File: client/e2e/scenarios/05-account.mjs
// End of file
// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/09-pwa.mjs
// Purpose : The installable-app pieces, in one real browser. The page links a web
//           app manifest that parses and names the app, and every icon the manifest
//           lists is really served as a PNG (run "npm run icons" once if this step
//           fails); the service worker registers; and the Settings page offers the
//           "Notifications" and "Install the app" sections. Push delivery itself
//           needs a real push service and is checked by hand (see docs/HOSTING.md).
// =============================================================================
import { until } from '../lib/util.mjs';

export const name = 'pwa';
export const title = 'manifest, icons, service worker, settings sections';

export async function run(t) {
  const alice = await t.user('alice');

  await t.step('a person registers', () => alice.register());
  await t.step('the page links a manifest that names the app and lists icons', async () => {
    if ((await alice.page.locator('link[rel="manifest"]').count()) !== 1) throw new Error('no manifest link in the page');
    const res = await alice.page.request.get('/manifest.webmanifest');
    if (!res.ok()) throw new Error(`the manifest answered ${res.status()}`);
    const manifest = await res.json();
    if (manifest.name !== 'Enoclave' || manifest.display !== 'standalone') throw new Error('the manifest has unexpected content');
    if (!Array.isArray(manifest.icons) || manifest.icons.length < 3) throw new Error('the manifest lists too few icons');
  });
  await t.step('every icon is served as a PNG', async () => {
    const manifest = await (await alice.page.request.get('/manifest.webmanifest')).json();
    for (const icon of manifest.icons) {
      const res = await alice.page.request.get(icon.src);
      if (!res.ok() || !String(res.headers()['content-type']).includes('image/png')) {
        throw new Error(`${icon.src} is not served as a PNG (status ${res.status()}); run "npm run icons" in the client folder`);
      }
    }
  });
  await t.step('the service worker registers', () =>
    until(() => alice.page.evaluate(async () => Boolean(await navigator.serviceWorker.getRegistration('/'))), { timeout: 20_000, message: 'the service worker to register' })
  );
  await t.step('Settings offers Notifications and Install sections', async () => {
    await alice.go('Settings');
    await alice.page.getByRole('heading', { name: 'Notifications', exact: true }).waitFor();
    await alice.page.getByRole('heading', { name: 'Install the app', exact: true }).waitFor();
  });
}

// File: client/e2e/scenarios/09-pwa.mjs
// End of file
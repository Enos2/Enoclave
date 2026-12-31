// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/46-settings.mjs
// Purpose : Settings: every checkbox and radio button sits right beside its label, and no
//           heading appears twice.
// =============================================================================
export const name = 'settings';
export const title = 'the settings page layout';

export async function run(t) {
  const alice = await t.user('alice');

  await t.step('labels are beside their boxes and headings are unique', async () => {
    await alice.register();
    await alice.page.evaluate(() => { window.location.hash = '#/settings'; });
    await alice.page.getByRole('heading', { name: 'Keyboard shortcuts' }).waitFor();
    const found = await alice.page.evaluate(() => {
      const gaps = [...document.querySelectorAll('.card-section input[type="checkbox"], .card-section input[type="radio"]')].map((input) => {
        const range = document.createRange();
        const row = input.closest('label') ?? input.parentElement;
        range.selectNodeContents(row);
        const words = [...range.getClientRects()].filter((r) => r.left >= input.getBoundingClientRect().right && r.width > 1);
        return words.length ? Math.round(Math.min(...words.map((r) => r.left)) - input.getBoundingClientRect().right) : 0;
      });
      const headings = [...document.querySelectorAll('.card-section h2, .card-section h3')].map((h) => h.textContent.trim());
      return { gaps, headings };
    });
    if (Math.max(...found.gaps) > 40) throw new Error(`a label is far from its box: ${found.gaps}`);
    const twice = found.headings.filter((h, i) => found.headings.indexOf(h) !== i);
    if (twice.length) throw new Error(`headings used twice: ${twice}`);
  });
}

// File: client/e2e/scenarios/46-settings.mjs
// End of file

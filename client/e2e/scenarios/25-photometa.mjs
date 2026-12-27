// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/scenarios/25-photometa.mjs
// Purpose : A photo with location data is sent; what the other person receives has none, still
//           opens as a picture and is still turned the right way.
// =============================================================================
export const name = 'photometa';
export const title = 'location is removed from photos';

export async function run(t) {
  const alice = await t.user('alice');
  const bob = await t.user('bob');

  await t.step('two people register and Alice opens a chat', async () => {
    await Promise.all([alice.register(), bob.register()]);
    await alice.startChatWith(bob.name);
    await alice.send(`hi-${t.tag}`);
  });
  await t.step('the received photo has no location and is still upright', async () => {
    // a real 40x20 JPEG with an Exif block (orientation 6 and a marker text) put in
    const photo = await alice.page.evaluate(() => {
      const canvas = Object.assign(document.createElement('canvas'), { width: 40, height: 20 });
      canvas.getContext('2d').fillRect(0, 0, 10, 10);
      const jpeg = [...atob(canvas.toDataURL('image/jpeg').split(',')[1])].map((c) => c.charCodeAt(0));
      const body = [69, 120, 105, 102, 0, 0, 77, 77, 0, 42, 0, 0, 0, 8, 0, 1, 1, 18, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0, 0, 0, 0, ...[...'GPS-SECRET'].map((c) => c.charCodeAt(0))];
      return [...jpeg.slice(0, 2), 255, 225, 0, body.length + 2, ...body, ...jpeg.slice(2)];
    });
    await alice.page.locator('input[type="file"]').setInputFiles({ name: 'place.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(photo) });
    await bob.openChat(alice.name);
    const image = bob.page.locator('.messages img').first();
    await bob.page.locator('.messages').getByRole('button', { name: 'Show image' }).click();
    await image.waitFor();
    const got = await image.evaluate(async (el) => {
      await el.decode();
      const bytes = new Uint8Array(await (await fetch(el.src)).arrayBuffer());
      return { text: String.fromCharCode(...bytes), width: el.naturalWidth, height: el.naturalHeight };
    });
    if (got.text.includes('GPS-SECRET')) throw new Error('the location data arrived');
    if (got.width !== 20 || got.height !== 40) throw new Error(`the picture is ${got.width}x${got.height}`);
  });
  await t.step('real PNG and WebP pictures still open after cleaning', async () => {
    const sizes = await alice.page.evaluate(async () => {
      const { stripPhotoMetadata } = await import('/src/lib/photometa.js');
      const canvas = Object.assign(document.createElement('canvas'), { width: 30, height: 10 });
      canvas.getContext('2d').fillRect(0, 0, 5, 5);
      return Promise.all(['image/png', 'image/webp'].map(async (type) => {
        const bytes = new Uint8Array(await (await new Promise((r) => canvas.toBlob(r, type))).arrayBuffer());
        const picture = await createImageBitmap(new Blob([stripPhotoMetadata(bytes)], { type }));
        return `${picture.width}x${picture.height}`;
      }));
    }).catch((err) => (/dynamically imported module/.test(err.message) ? null : Promise.reject(err)));
    // the production build has no source files to import: the unit tests cover it there
    if (sizes && sizes.join() !== '30x10,30x10') throw new Error(`got ${sizes}`);
  });
}

// File: client/e2e/scenarios/25-photometa.mjs
// End of file

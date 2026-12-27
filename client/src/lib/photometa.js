// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/photometa.js
// Purpose : Removes location and camera details from a JPEG before it is encrypted: the Exif
//           and XMP (APP1), IPTC (APP13) and comment segments, and anything appended after the
//           end of the picture (motion-photo video, extra frames). The picture data is not
//           re-compressed. Only the rotation flag is kept, so photos do not arrive sideways.
//           Anything that is not a well-formed JPEG is returned unchanged.
// =============================================================================
const DROP = new Set([0xe1, 0xed, 0xfe]);

// The Exif orientation (1-8) of an APP1 segment, or 1 if it says nothing usable.
function orientationOf(seg) {
  if (String.fromCharCode(...seg.subarray(4, 8)) !== 'Exif' || seg.length < 20) return 1;
  const view = new DataView(seg.buffer, seg.byteOffset + 10, seg.length - 10); // the TIFF block
  const little = view.getUint16(0) === 0x4949;
  try {
    const ifd = view.getUint32(4, little);
    for (let i = 0; i < view.getUint16(ifd, little); i += 1) {
      const at = ifd + 2 + i * 12;
      if (view.getUint16(at, little) === 0x0112) {
        const value = view.getUint16(at + 8, little);
        return value >= 1 && value <= 8 ? value : 1;
      }
    }
  } catch {
    // a damaged table: treat it as not rotated
  }
  return 1;
}

// A minimal Exif segment that holds the orientation and nothing else.
const onlyOrientation = (value) => new Uint8Array([
  0xff, 0xe1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0,
  0x4d, 0x4d, 0, 42, 0, 0, 0, 8,
  0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, value, 0, 0,
  0, 0, 0, 0,
]);

export function stripPhotoMetadata(bytes) {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;
  const parts = [bytes.subarray(0, 2)];
  let turned = 1;
  let at = 2;
  while (at + 1 < bytes.length) {
    if (bytes[at] !== 0xff) return bytes;
    const marker = bytes[at + 1];
    if (marker === 0xff) {
      at += 1; // fill byte
      continue;
    }
    if (marker === 0xd9) {
      parts.push(bytes.subarray(at, at + 2));
      if (turned !== 1) parts.splice(1, 0, onlyOrientation(turned));
      return join(parts);
    }
    if (at + 3 >= bytes.length) return bytes;
    const length = (bytes[at + 2] << 8) | bytes[at + 3];
    let end = at + 2 + length;
    if (length < 2 || end > bytes.length) return bytes;
    if (marker === 0xda) {
      // picture data follows: it runs to the next real marker
      while (end + 1 < bytes.length && !(bytes[end] === 0xff && bytes[end + 1] !== 0 && (bytes[end + 1] < 0xd0 || bytes[end + 1] > 0xd7))) end += 1;
    }
    const segment = bytes.subarray(at, end);
    if (marker === 0xe1 && turned === 1) turned = orientationOf(segment);
    if (!DROP.has(marker)) parts.push(segment);
    at = end;
  }
  return bytes; // no end marker: not something we understand
}

function join(parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

// File: client/src/lib/photometa.js
// End of file

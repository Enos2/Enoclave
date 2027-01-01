// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/isometa.js
// Purpose : Removes location and camera details from HEIC/AVIF pictures and MP4/MOV videos
//           (the ISO "box" format). Data is blanked IN PLACE, so every size and offset stays
//           the same and the file still opens. Pictures: the Exif and XMP items (rotation is
//           stored elsewhere and survives). Videos: the udta and meta boxes of the movie and
//           its tracks, and uuid boxes. NOT covered: GPS recorded as its own track (some action
//           cameras). Anything that cannot be read is returned unchanged.
// =============================================================================
const PICTURES = /^(heic|heix|heim|heis|hevc|mif1|msf1|avif)$/;
const FREE = [0x66, 0x72, 0x65, 0x65]; // "free": a box that readers skip

const text = (b, from, to) => String.fromCharCode(...b.subarray(from, to));

function uint(b, at, size) {
  if (at + size > b.length) throw new Error('truncated');
  let n = 0;
  for (let i = 0; i < size; i += 1) n = n * 256 + b[at + i];
  return n;
}

// The boxes found between "from" and "to".
function boxes(b, from, to) {
  const found = [];
  for (let at = from; at + 8 <= to; ) {
    let size = uint(b, at, 4);
    let head = 8;
    if (size === 1) {
      size = uint(b, at + 8, 8);
      head = 16;
    } else if (size === 0) size = to - at;
    if (size < head || at + size > to) throw new Error('bad box');
    found.push({ type: text(b, at + 4, at + 8), start: at, body: at + head, end: at + size });
    at += size;
  }
  return found;
}

function blankBox(b, box) {
  b.set(FREE, box.start + 4);
  b.fill(0, box.body, box.end);
}

function cleanMovie(b, top) {
  const visit = (parent) => {
    for (const box of boxes(b, parent.body, parent.end)) {
      if (box.type === 'udta' || box.type === 'meta' || box.type === 'uuid') blankBox(b, box);
      else if (box.type === 'trak') visit(box);
    }
  };
  for (const box of top) {
    if (box.type === 'moov') visit(box);
    else if (box.type === 'udta' || box.type === 'uuid') blankBox(b, box);
  }
}

// IDs of the items that hold Exif or XMP, from the "iinf" box.
function privateItems(b, iinf) {
  const first = iinf.body + 4 + (b[iinf.body] === 0 ? 2 : 4);
  const ids = new Set();
  for (const infe of boxes(b, first, iinf.end)) {
    const version = b[infe.body];
    if (infe.type !== 'infe' || version < 2) continue;
    const idSize = version === 2 ? 2 : 4;
    const id = uint(b, infe.body + 4, idSize);
    const at = infe.body + 4 + idSize + 2;
    const type = text(b, at, at + 4);
    if (type === 'Exif' || (type === 'mime' && /xml|rdf/.test(text(b, at + 4, infe.end)))) ids.add(id);
  }
  return ids;
}

// Blanks the bytes of those items, located by the "iloc" box.
function blankItems(b, iloc, ids, idat) {
  const version = b[iloc.body];
  let at = iloc.body + 4;
  const read = (size) => {
    const n = uint(b, at, size);
    at += size;
    return n;
  };
  const sizes = read(1);
  const more = read(1);
  const offsetSize = sizes >> 4;
  const lengthSize = sizes & 15;
  const baseSize = more >> 4;
  const indexSize = version ? more & 15 : 0;
  const count = read(version < 2 ? 2 : 4);
  for (let i = 0; i < count; i += 1) {
    const id = read(version < 2 ? 2 : 4);
    const method = version ? read(2) & 15 : 0;
    read(2); // data reference
    const base = read(baseSize);
    const extents = read(2);
    for (let e = 0; e < extents; e += 1) {
      read(indexSize);
      const offset = base + read(offsetSize);
      const length = read(lengthSize);
      if (!ids.has(id)) continue;
      const start = method === 1 ? idat.body + offset : offset;
      if (method > 1 || !length || start + length > b.length) throw new Error('unexpected layout');
      b.fill(0, start, start + length);
    }
  }
}

function cleanPicture(b, top) {
  const meta = top.find((box) => box.type === 'meta');
  if (!meta) return;
  const inside = boxes(b, meta.body + 4, meta.end);
  const find = (type) => inside.find((box) => box.type === type);
  if (find('iinf') && find('iloc')) blankItems(b, find('iloc'), privateItems(b, find('iinf')), find('idat'));
}

export const isIsoMedia = (bytes) => bytes.length > 12 && text(bytes, 4, 8) === 'ftyp';

export function stripIsoMetadata(bytes) {
  try {
    const out = bytes.slice();
    const top = boxes(out, 0, out.length);
    if (PICTURES.test(text(out, 8, 12))) cleanPicture(out, top);
    else cleanMovie(out, top);
    return out;
  } catch {
    return bytes;
  }
}

// File: client/src/lib/isometa.js
// End of file

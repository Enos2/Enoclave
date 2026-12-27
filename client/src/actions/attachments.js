// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/attachments.js
// Purpose : Sending and opening encrypted attachments. sendAttachment(target,
//           { kind: 'file' | 'voice', bytes, name, mime, dur }, opts): checks the
//           size limit (25 MB files, 10 MB voice notes), encrypts the bytes with
//           a fresh key (lib/filecrypto.js), asks the server for permission and
//           space (POST /files/init: it checks you may write to that person or
//           group, blocks and your 500 MB quota BEFORE any bytes move), uploads
//           the CIPHERTEXT, and finally sends a normal encrypted chat message
//           that carries the file id and key (lib/payload.js). The file lives on
//           the server for 30 days, or as long as the message's disappearing
//           timer when that is shorter (never under 60 seconds). If the message is
//           refused after the upload, the orphaned upload is cleaned up by the
//           server. fetchAttachment(payload) does the reverse: asks for a 60-second
//           signed download link, downloads the ciphertext, decrypts it with the
//           key from the message and returns the bytes (an error if the file
//           expired - 404 - or cannot be decrypted).
// =============================================================================
import { stripPhotoMetadata } from '../lib/photometa.js';
import { api } from '../lib/api.js';
import { fromB64, toB64 } from '../lib/crypto.js';
import { decryptFile, encryptFile } from '../lib/filecrypto.js';
import { MAX_FILE_BYTES, MAX_VOICE_BYTES, encodeAttachment } from '../lib/payload.js';
import { sendTo } from './send.js';

const DAY30 = 2_592_000;

export const NO_BURN = 'Files and voice notes cannot burn after reading. Choose another message type.';

export async function sendAttachment(target, { kind, bytes, name, mime, dur }, opts = {}) {
  // never send as a permanent message what the person asked to have burned
  if (opts.burnAfterReadSeconds) throw new Error(NO_BURN);
  const limit = kind === 'voice' ? MAX_VOICE_BYTES : MAX_FILE_BYTES;
  // photos carry the place they were taken: remove it before anything leaves this device
  if (kind !== 'voice') bytes = stripPhotoMetadata(bytes);
  if (bytes.length > limit) throw new Error(`Too large. The limit is ${Math.floor(limit / (1024 * 1024)) + 1} MB.`);

  const { ciphertext, key, iv } = await encryptFile(bytes);
  const ttlSeconds = Math.min(DAY30, Math.max(60, opts.ttlSeconds ?? DAY30));
  const init = await api.files.init({
    kind,
    sizeBytes: ciphertext.length,
    ...(target.kind === 'group' ? { groupId: target.id } : { recipientId: target.id }),
    ttlSeconds,
  });
  await api.files.upload(init.file.id, ciphertext);

  const text = encodeAttachment({ kind, id: init.file.id, key: toB64(key), iv: toB64(iv), name, mime, size: bytes.length, dur });
  const ok = await sendTo(target, text, opts.ttlSeconds ? { ttlSeconds: opts.ttlSeconds } : {});
  if (!ok) throw new Error('The attachment was uploaded but the message could not be sent.');
  return init.file.id;
}

export async function fetchAttachment(p) {
  const link = await api.files.link(p.id);
  const cipher = new Uint8Array(await api.files.download(link.url));
  const bytes = await decryptFile(cipher, fromB64(p.key), fromB64(p.iv));
  if (!bytes) throw new Error('This file could not be decrypted. It may be damaged.');
  return bytes;
}

// File: client/src/actions/attachments.js
// End of file
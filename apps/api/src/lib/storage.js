import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { AwsClient } from 'aws4fetch';
import { config, dataDir } from '../config.js';

export const uploadsDir = path.join(dataDir, 'uploads');

const disk = {
  put: async (name, buffer) => {
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, name), buffer);
  },
  remove: (name) => rm(path.join(uploadsDir, name), { force: true }),
};

const r2 = ({ accountId, bucket, accessKeyId, secretAccessKey }) => {
  const client = new AwsClient({
    accessKeyId,
    secretAccessKey,
    service: 's3',
    region: 'auto',
  });
  const call = async (name, init) => {
    const url = `https://${accountId}.r2.cloudflarestorage.com/${bucket}/${name}`;
    const res = await client.fetch(url, init);
    if (res.ok) return;
    // O corpo traz o motivo (InvalidAccessKeyId, SignatureDoesNotMatch, AccessDenied...).
    const body = await res.text().catch(() => '');
    const code = body.match(/<Code>([^<]+)<\/Code>/)?.[1];
    const message = body.match(/<Message>([^<]+)<\/Message>/)?.[1];
    throw new Error(
      `R2 respondeu ${res.status} em ${init.method} ${bucket}/${name}` +
        (code ? `: ${code}${message ? ` (${message})` : ''}` : '')
    );
  };
  return {
    put: (name, body, type) =>
      call(name, {
        method: 'PUT',
        body,
        headers: {
          'Content-Type': type,
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      }),
    remove: (name) => call(name, { method: 'DELETE' }),
  };
};

export const storage = config.r2 ? r2(config.r2) : disk;

// O tipo vem dos bytes do arquivo, nunca do nome ou do que o navegador diz.
export const sniffImage = (buffer) => {
  const bytes = (from, to) => buffer.toString('latin1', from, to);
  if (bytes(0, 3) === '\xff\xd8\xff') return { ext: 'jpg', type: 'image/jpeg' };
  if (bytes(0, 8) === '\x89PNG\r\n\x1a\n') return { ext: 'png', type: 'image/png' };
  if (/^GIF8[79]a$/.test(bytes(0, 6))) return { ext: 'gif', type: 'image/gif' };
  if (bytes(0, 4) === 'RIFF' && bytes(8, 12) === 'WEBP')
    return { ext: 'webp', type: 'image/webp' };
  return null;
};

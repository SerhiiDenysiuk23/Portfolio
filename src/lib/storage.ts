import 'server-only';
import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';

// Uploaded images (project screenshots).
// - On Netlify: Netlify Blobs (the function filesystem is read-only/ephemeral).
// - Locally: files in .data/uploads (gitignored).
// Both are served by src/app/uploads/[key]/route.ts at /uploads/<key>.
// Override the choice with UPLOADS_STORAGE=netlify|local.

const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
};
const CONTENT_TYPES: Record<string, string> = Object.fromEntries(
  Object.entries(IMAGE_EXTENSIONS).map(([type, ext]) => [ext, type]),
);

export const ACCEPTED_IMAGE_TYPES = Object.keys(IMAGE_EXTENSIONS).join(',');
// Netlify functions accept request bodies up to ~6 MB; keep a margin for the rest of the form.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

const URL_PREFIX = '/uploads/';
const KEY_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp|avif|gif)$/;

interface StoredFile {
  data: ArrayBuffer;
  contentType: string;
}

interface StorageDriver {
  put(key: string, data: ArrayBuffer, contentType: string): Promise<void>;
  get(key: string): Promise<StoredFile | null>;
  remove(key: string): Promise<void>;
}

const LOCAL_DIR = path.join(process.cwd(), '.data', 'uploads');

const localDriver: StorageDriver = {
  async put(key, data) {
    await fs.mkdir(LOCAL_DIR, { recursive: true });
    await fs.writeFile(path.join(LOCAL_DIR, key), Buffer.from(data));
  },
  async get(key) {
    try {
      const buffer = await fs.readFile(path.join(LOCAL_DIR, key));
      const contentType = CONTENT_TYPES[key.split('.').pop() ?? ''] ?? 'application/octet-stream';
      return { data: new Uint8Array(buffer).buffer, contentType };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw error;
    }
  },
  async remove(key) {
    await fs.rm(path.join(LOCAL_DIR, key), { force: true });
  },
};

async function createNetlifyDriver(): Promise<StorageDriver> {
  // Loaded lazily: the package needs Node 22+ and the Netlify runtime context.
  const { getStore } = await import('@netlify/blobs');
  const store = getStore({ name: 'uploads', consistency: 'strong' });
  return {
    async put(key, data, contentType) {
      await store.set(key, data, { metadata: { contentType } });
    },
    async get(key) {
      // The typings claim non-null for arrayBuffer, but a missing key returns null.
      const blob = (await store.getWithMetadata(key, { type: 'arrayBuffer' })) as
        | { data: ArrayBuffer; metadata: Record<string, unknown> }
        | null;
      if (!blob) return null;
      return { data: blob.data, contentType: String(blob.metadata.contentType ?? 'application/octet-stream') };
    },
    async remove(key) {
      await store.delete(key);
    },
  };
}

/** Netlify provides the Blobs context either as an env var or as a global (same lookup as @netlify/blobs). */
function hasNetlifyBlobsContext(): boolean {
  const globalContext = (globalThis as { netlifyBlobsContext?: unknown }).netlifyBlobsContext;
  return Boolean(process.env.NETLIFY_BLOBS_CONTEXT || globalContext);
}

function getDriver(): Promise<StorageDriver> {
  const mode = process.env.UPLOADS_STORAGE || (hasNetlifyBlobsContext() ? 'netlify' : 'local');
  return mode === 'netlify' ? createNetlifyDriver() : Promise.resolve(localDriver);
}

/** Checks the file's first bytes, so a renamed non-image can't pass as one. */
function matchesSignature(bytes: Uint8Array, type: string): boolean {
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.slice(start, end));
  switch (type) {
    case 'image/png':
      return bytes[0] === 0x89 && ascii(1, 4) === 'PNG';
    case 'image/jpeg':
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'image/gif':
      return ascii(0, 4) === 'GIF8';
    case 'image/webp':
      return ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP';
    case 'image/avif':
      return ascii(4, 8) === 'ftyp' && ['avif', 'avis'].includes(ascii(8, 12));
    default:
      return false;
  }
}

/** Returns an error message, or undefined if the file is an acceptable image. */
export async function validateImage(file: File): Promise<string | undefined> {
  if (!IMAGE_EXTENSIONS[file.type]) return 'Use a PNG, JPEG, WebP, AVIF or GIF image.';
  if (file.size > MAX_UPLOAD_BYTES) return `The image is larger than ${MAX_UPLOAD_BYTES / 1024 / 1024} MB.`;
  const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (!matchesSignature(header, file.type)) return 'The file content does not match its image type.';
  return undefined;
}

/** Stores a validated image and returns its public URL. */
export async function saveUpload(file: File): Promise<string> {
  const key = `${randomUUID()}.${IMAGE_EXTENSIONS[file.type]}`;
  const driver = await getDriver();
  await driver.put(key, await file.arrayBuffer(), file.type);
  return URL_PREFIX + key;
}

export async function readUpload(key: string): Promise<StoredFile | null> {
  if (!KEY_PATTERN.test(key)) return null;
  const driver = await getDriver();
  return driver.get(key);
}

/** Deletes a previously uploaded file. Ignores URLs that aren't uploads (e.g. /media/... seed images). */
export async function deleteUpload(url: string | undefined | null): Promise<void> {
  if (!url?.startsWith(URL_PREFIX)) return;
  const key = url.slice(URL_PREFIX.length);
  if (!KEY_PATTERN.test(key)) return;
  const driver = await getDriver();
  await driver.remove(key);
}

import { readUpload } from '@/lib/storage';

// Serves uploaded images. Keys are random UUIDs and never reused, so the
// response can be cached forever.
export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const file = await readUpload(key);
  if (!file) {
    return new Response('Not found', { status: 404 });
  }

  return new Response(file.data, {
    headers: {
      'Content-Type': file.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

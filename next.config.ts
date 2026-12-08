import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Screenshot uploads (max 4 MB, checked in src/lib/storage.ts) + the rest of the form.
      // Netlify functions accept request bodies up to ~6 MB.
      bodySizeLimit: '5mb',
    },
  },
};

export default nextConfig;

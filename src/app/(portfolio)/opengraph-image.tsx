import { ImageResponse } from 'next/og';
import { getProfile } from '@/lib/data';

// Preview card for links shared in LinkedIn, Telegram, Slack and the like.
// Generated at build time (and on revalidation) from the profile.

export const alt = 'Portfolio preview';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const revalidate = 3600;

export default async function Image() {
  const profile = await getProfile();
  // Two first frontend skills + four first backend ones, without the details in parentheses.
  const [frontend, backend] = profile.cvSkills;
  const stack = [...(frontend?.items.slice(0, 2) ?? []), ...(backend?.items.slice(0, 4) ?? [])].map((item) =>
    item.replace(/\s*\(.*\)$/, ''),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: 'radial-gradient(circle at 85% 10%, rgba(161,148,255,0.28), transparent 55%), #0e1014',
          color: '#e8eaef',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 30, color: '#a194ff' }}>{profile.cvTitle}</div>
          <div style={{ display: 'flex', marginTop: 16, fontSize: 92, fontWeight: 700, letterSpacing: -3 }}>
            {profile.fullName}
          </div>
          <div style={{ display: 'flex', marginTop: 24, fontSize: 30, color: '#98a0ae' }}>{profile.location}</div>
        </div>
        <div style={{ display: 'flex', gap: 14 }}>
          {stack.map((item) => (
            <div
              key={item}
              style={{
                display: 'flex',
                padding: '10px 22px',
                border: '2px solid #363c48',
                borderRadius: 999,
                fontSize: 26,
                color: '#e8eaef',
              }}
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}

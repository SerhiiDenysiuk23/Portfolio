import type { ExperienceType } from '@/types/content';
import { splitBullet } from '@/lib/format';

const Experience = ({ items }: { items: ExperienceType[] }) => {
  if (items.length === 0) return null;

  return (
    <div className="info-block" id="experience">
      <h3>Experience</h3>
      {items.map((item) => (
        <div key={item.id} className="experience">
          <div className="experience-header">
            <span className="experience-company">{item.company}</span>
            {item.companyNote && <span className="experience-note">, {item.companyNote}</span>}
            <span className="experience-role"> | {item.role}</span>
          </div>
          <div className="item-meta">{[item.duration, item.employment].filter(Boolean).join(' · ')}</div>
          {item.description && <p className="experience-description">{item.description}</p>}
          {item.bullets.length > 0 && (
            <ul className="experience-bullets">
              {item.bullets.map((bullet, index) => {
                const { lead, text } = splitBullet(bullet);
                return (
                  <li key={index}>
                    {lead && <b>{lead}</b>} {text}
                  </li>
                );
              })}
            </ul>
          )}
          {item.stack.length > 0 && (
            <div className="experience-stack">
              <b>Stack:</b> {item.stack.join(', ')}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default Experience;

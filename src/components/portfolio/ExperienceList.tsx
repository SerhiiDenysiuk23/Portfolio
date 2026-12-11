import type { ExperienceType } from '@/types/content';
import { splitBullet } from '@/lib/format';
import Tags from './Tags';

/** Achievements visible before "Show more"; the rest sit in a native <details>. */
const VISIBLE_BULLETS = 3;

const Bullet = ({ text }: { text: string }) => {
  const { lead, text: rest } = splitBullet(text);
  return (
    <li>
      {lead && <strong>{lead}</strong>} {rest}
    </li>
  );
};

const ExperienceList = ({ items }: { items: ExperienceType[] }) => (
  <ol className="timeline">
    {items.map((item) => {
      const visible = item.bullets.slice(0, VISIBLE_BULLETS);
      const hidden = item.bullets.slice(VISIBLE_BULLETS);
      return (
        <li key={item.id} className="timeline__item">
          <div className="timeline__meta">
            {item.duration && <p className="timeline__dates">{item.duration}</p>}
            {item.employment && <p className="timeline__employment">{item.employment}</p>}
          </div>

          <article className="timeline__body">
            <h3 className="timeline__role">{item.role}</h3>
            <p className="timeline__company">
              {item.company}
              {item.companyNote && <span>, {item.companyNote}</span>}
            </p>
            {item.description && <p className="timeline__description">{item.description}</p>}

            {visible.length > 0 && (
              <ul className="timeline__bullets">
                {visible.map((bullet) => (
                  <Bullet key={bullet} text={bullet} />
                ))}
              </ul>
            )}
            {hidden.length > 0 && (
              <details className="timeline__more">
                <summary>
                  <span className="timeline__more-closed">Show {hidden.length} more</span>
                  <span className="timeline__more-open">Show less</span>
                </summary>
                <ul className="timeline__bullets">
                  {hidden.map((bullet) => (
                    <Bullet key={bullet} text={bullet} />
                  ))}
                </ul>
              </details>
            )}

            <Tags items={item.stack} label={`${item.company} stack`} />
          </article>
        </li>
      );
    })}
  </ol>
);

export default ExperienceList;

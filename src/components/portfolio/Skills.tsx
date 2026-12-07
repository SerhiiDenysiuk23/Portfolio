'use client';

import { useEffect, useMemo, useState } from 'react';
import { splitIntoColumns } from '@/lib/columns';
import type { SkillGroups } from '@/types/project';

type SkillFilter = 'fe' | 'be';

function getColumnCount(viewportWidth: number): number {
  if (viewportWidth >= 1023) return 4;
  if (viewportWidth >= 564) return 3;
  return 2;
}

const Skills = ({ frontend, backend }: SkillGroups) => {
  const [filter, setFilter] = useState<SkillFilter>('fe');
  const [columnCount, setColumnCount] = useState(4);

  useEffect(() => {
    const handleResize = () => setColumnCount(getColumnCount(window.innerWidth));
    handleResize(); // apply the correct count on first load, not only after a resize
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const columns = useMemo(
    () => splitIntoColumns(filter === 'fe' ? frontend : backend, columnCount),
    [filter, frontend, backend, columnCount],
  );

  return (
    <section id="skills">
      <h2>Skills</h2>
      <div className="skill-filter">
        <div onClick={() => setFilter('fe')} className={filter === 'fe' ? 'active' : ''}>
          FRONT-END
        </div>
        <div onClick={() => setFilter('be')} className={filter === 'be' ? 'active' : ''}>
          BACK-END
        </div>
      </div>

      <div className="skills-table">
        {columns.map((column, columnIndex) => (
          <div key={columnIndex} className="column">
            {column.map((skill) => (
              <div key={skill}>{skill}</div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
};

export default Skills;

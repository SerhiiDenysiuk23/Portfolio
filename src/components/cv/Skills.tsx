import { splitIntoColumns } from '@/lib/columns';

const COLUMN_COUNT = 4;

const Skills = ({ skills }: { skills: string[] }) => {
  const columns = splitIntoColumns(skills, COLUMN_COUNT);

  return (
    <div className="info-block" id="skills">
      <h3>Skills</h3>
      <div className="skills-table">
        {columns.map((column, columnIndex) => (
          <div key={columnIndex} className="column">
            {column.map((skill) => (
              <div key={skill}>{skill}</div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Skills;

import type { CvSkillGroup } from '@/types/content';

const Skills = ({ groups }: { groups: CvSkillGroup[] }) => {
  return (
    <div className="info-block" id="skills">
      <h3>Skills</h3>
      <ul className="skill-groups">
        {groups.map((group) => (
          <li key={group.name}>
            <b>{group.name}:</b> {group.items.join(', ')}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Skills;

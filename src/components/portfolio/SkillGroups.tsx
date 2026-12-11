import type { CvSkillGroup } from '@/types/content';
import Tags from './Tags';

const SkillGroups = ({ groups }: { groups: CvSkillGroup[] }) => (
  <div className="skill-groups">
    {groups.map((group) => (
      <div key={group.name} className="skill-group">
        <h3 className="skill-group__name">{group.name}</h3>
        <Tags items={group.items} label={group.name} />
      </div>
    ))}
  </div>
);

export default SkillGroups;

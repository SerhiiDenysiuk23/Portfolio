import type { EducationItem } from '@/types/content';

const Education = ({ items }: { items: EducationItem[] }) => {
  return (
    <div className="info-block" id="education">
      <h3>Education</h3>
      {items.map((item) => (
        <div key={item.institution} className="education-item">
          <div className="university">{item.institution}</div>
          <div className="date-edu">{item.period}</div>
          {item.specialization && <div className="specialization">{item.specialization}</div>}
        </div>
      ))}
    </div>
  );
};

export default Education;

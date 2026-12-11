import type { LanguageItem } from '@/types/content';

const Languages = ({ items }: { items: LanguageItem[] }) => {
  return (
    <div className="info-block" id="languages">
      <h3>Languages</h3>
      <ul id="languages-block">
        {items.map((language) => (
          <li key={language.name}>
            {language.name} ({language.level})
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Languages;

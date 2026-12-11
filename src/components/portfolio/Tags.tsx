/** Technology chips. */
const Tags = ({ items, label = 'Technologies' }: { items: string[]; label?: string }) =>
  items.length === 0 ? null : (
    <ul className="tags" aria-label={label}>
      {items.map((item) => (
        <li key={item} className="tag">
          {item}
        </li>
      ))}
    </ul>
  );

export default Tags;

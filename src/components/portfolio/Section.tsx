import type { ReactNode } from 'react';

/** A page section with an anchor id, a heading and an optional one-line intro. */
const Section = ({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) => (
  <section id={id} className="section" aria-labelledby={`${id}-title`}>
    <div className="container">
      <header className="section__header">
        <h2 id={`${id}-title`} className="section__title">
          {title}
        </h2>
        {intro && <p className="section__intro">{intro}</p>}
      </header>
      {children}
    </div>
  </section>
);

export default Section;

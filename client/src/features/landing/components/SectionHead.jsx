import { Fragment } from 'react';

/** A section's heading row: the title comes into focus word by word (a \n in it starts a new line), then one light line on what the part is for. */
export default function SectionHead({ title, note }) {
  return (
    <header className="shead" data-reveal>
      <h2 aria-label={title}>
        {title.split(/(?<=[ \n])/).map((word, index) => (
          <Fragment key={index}>
            <span className="shead__word" style={{ '--w': index }} aria-hidden="true">
              {word.replace('\n', '')}
            </span>
            {word.endsWith('\n') && <br />}
          </Fragment>
        ))}
      </h2>
      <p className="shead__note">{note}</p>
    </header>
  );
}

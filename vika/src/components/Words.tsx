import { Fragment } from 'react';

/* Titre qui apparaît mot à mot (masque + glissement). Le texte reste lisible tel quel pour Google et les lecteurs d'écran. */
export function Words({ text, delay = 0 }: { text: string; delay?: number }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="word" aria-hidden="true"><span style={{ animationDelay: `${(delay + i) * 70 + 120}ms` }}>{w}</span></span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
      <span className="sr-only">{text}</span>
    </>
  );
}

import { Fragment } from 'react';

// Título que sobe palavra por palavra, como quem levanta uma peça da arara.
export function TituloAnimado({ texto, className = '' }: { texto: string; className?: string }) {
  return (
    <h1 className={className} aria-label={texto}>
      {texto.split(' ').map((p, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span aria-hidden className="palavra">
            <span style={{ '--i': i } as React.CSSProperties}>{p}</span>
          </span>
        </Fragment>
      ))}
    </h1>
  );
}

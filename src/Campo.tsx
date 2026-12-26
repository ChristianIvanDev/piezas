'use client';
import { useId, type ComponentProps, type ReactNode } from 'react';
import { clases, ids } from './util.ts';

export interface PropsCampo extends Omit<ComponentProps<'input'>, 'id'> {
  etiqueta: ReactNode;
  ayuda?: ReactNode;
  error?: ReactNode;
}

export function Notas({ id, ayuda, error }: { id: string; ayuda?: ReactNode; error?: ReactNode }) {
  return (
    <>
      {ayuda && <p id={`${id}-a`} className="pz-ayuda">{ayuda}</p>}
      {error && <p id={`${id}-e`} className="pz-error">{error}</p>}
    </>
  );
}

export function Campo({ etiqueta, ayuda, error, className, ...resto }: PropsCampo) {
  const id = useId();
  return (
    <div className={clases('pz-campo', className)}>
      <label htmlFor={id} className="pz-etiqueta">{etiqueta}</label>
      <input {...resto} id={id} className="pz-entrada" aria-invalid={error ? true : undefined} aria-describedby={ids(!!ayuda && `${id}-a`, !!error && `${id}-e`)} />
      <Notas id={id} ayuda={ayuda} error={error} />
    </div>
  );
}

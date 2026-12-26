'use client';
import { useId, type ReactNode } from 'react';
import { ids } from './util.ts';

export interface PropsInterruptor {
  children: ReactNode;
  activo: boolean;
  alCambiar: (activo: boolean) => void;
  ayuda?: ReactNode;
  disabled?: boolean;
}

export function Interruptor({ children, activo, alCambiar, ayuda, disabled }: PropsInterruptor) {
  const id = useId();
  return (
    <div className="pz-campo">
      <button type="button" role="switch" aria-checked={activo} aria-describedby={ids(!!ayuda && `${id}-a`)} disabled={disabled} className="pz-interruptor" onClick={() => alCambiar(!activo)}>
        <span className="pz-riel" aria-hidden="true" />
        <span>{children}</span>
      </button>
      {ayuda && <p id={`${id}-a`} className="pz-ayuda">{ayuda}</p>}
    </div>
  );
}

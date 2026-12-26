'use client';
import { useId, type ReactNode } from 'react';
import { Notas } from './Campo.tsx';
import { ids } from './util.ts';

export interface PropsOpciones {
  etiqueta: ReactNode;
  opciones: readonly { valor: string; texto: ReactNode; disabled?: boolean }[];
  valor: string;
  alCambiar: (valor: string) => void;
  ayuda?: ReactNode;
  error?: ReactNode;
  required?: boolean;
}

export function Opciones({ etiqueta, opciones, valor, alCambiar, ayuda, error, required }: PropsOpciones) {
  const id = useId();
  return (
    <fieldset role="radiogroup" className="pz-campo pz-opciones" aria-required={required} aria-invalid={error ? true : undefined} aria-describedby={ids(!!ayuda && `${id}-a`, !!error && `${id}-e`)}>
      <legend className="pz-etiqueta">{etiqueta}</legend>
      <div className="pz-opciones__lista">
        {opciones.map((o) => (
          <label key={o.valor} className="pz-opcion">
            <input type="radio" name={id} value={o.valor} checked={o.valor === valor} disabled={o.disabled} onChange={() => alCambiar(o.valor)} />
            <span>{o.texto}</span>
          </label>
        ))}
      </div>
      <Notas id={id} ayuda={ayuda} error={error} />
    </fieldset>
  );
}

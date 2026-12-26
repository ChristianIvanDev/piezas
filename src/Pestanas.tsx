'use client';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { vuelta } from './util.ts';

export interface PropsPestanas {
  /** De qué son las pestañas. Lo oye quien usa lector de pantalla. */
  etiqueta: string;
  pestanas: readonly { id: string; texto: ReactNode; contenido: ReactNode }[];
  /** Sin esto, el componente recuerda solo cuál está abierta. */
  actual?: string;
  alCambiar?: (id: string) => void;
}

export function Pestanas({ etiqueta, pestanas, actual, alCambiar }: PropsPestanas) {
  const [propia, setPropia] = useState(pestanas[0]?.id);
  const botones = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();
  const abierta = actual ?? propia;

  const ir = (i: number) => {
    const p = pestanas[i]!;
    setPropia(p.id);
    alCambiar?.(p.id);
    botones.current[i]?.focus();
  };
  const tecla = (e: KeyboardEvent, i: number) => {
    const n = pestanas.length;
    const a = e.key === 'ArrowRight' ? vuelta(i, 1, n) : e.key === 'ArrowLeft' ? vuelta(i, -1, n) : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (a < 0) return;
    e.preventDefault();
    ir(a);
  };

  return (
    <div className="pz-pestanas">
      <div role="tablist" aria-label={etiqueta} className="pz-pestanas__tira">
        {pestanas.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => { botones.current[i] = el; }}
            id={`${base}-${p.id}`}
            type="button"
            role="tab"
            aria-selected={p.id === abierta}
            aria-controls={`${base}-${p.id}-p`}
            tabIndex={p.id === abierta ? 0 : -1}
            onClick={() => ir(i)}
            onKeyDown={(e) => tecla(e, i)}
          >
            {p.texto}
          </button>
        ))}
      </div>
      {pestanas.map((p) => (
        <div key={p.id} id={`${base}-${p.id}-p`} role="tabpanel" aria-labelledby={`${base}-${p.id}`} tabIndex={0} hidden={p.id !== abierta} className="pz-pestanas__panel">
          {p.contenido}
        </div>
      ))}
    </div>
  );
}

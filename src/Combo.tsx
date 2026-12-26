'use client';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Notas } from './Campo.tsx';
import { filtrar, ids, plano, vuelta } from './util.ts';

export interface PropsCombo {
  etiqueta: ReactNode;
  opciones: readonly string[];
  /** La opción elegida, o una cadena vacía. */
  valor: string;
  alCambiar: (valor: string) => void;
  ayuda?: ReactNode;
  error?: ReactNode;
  required?: boolean;
}

export function Combo({ etiqueta, opciones, valor, alCambiar, ayuda, error, required }: PropsCombo) {
  const [texto, setTexto] = useState<string | null>(null); // Lo que se está escribiendo; nada si no se ha tocado.
  const [abierto, setAbierto] = useState(false);
  const [actual, setActual] = useState(-1);
  const [arriba, setArriba] = useState(false);
  const lista = useRef<HTMLUListElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const id = useId();

  const busca = plano(texto ?? '');
  const visibles = filtrar(opciones, busca);

  useEffect(() => { if (abierto) lista.current?.children[actual]?.scrollIntoView({ block: 'nearest' }); }, [abierto, actual]);

  const abrir = (i: number) => {
    const c = entrada.current!.getBoundingClientRect();
    setArriba(innerHeight - c.bottom < 280 && c.top > innerHeight - c.bottom);
    setActual(i);
    setAbierto(true);
  };
  const cerrar = () => { setAbierto(false); setActual(-1); };
  const elegir = (o: string) => { alCambiar(o); setTexto(null); cerrar(); };

  const alSalir = () => {
    cerrar();
    if (texto === null) return;
    // Lo escrito a mano vale si es una opción completa, aunque le falten acentos. Si no, vuelve lo que había.
    const igual = opciones.find((o) => plano(o) === busca);
    if (igual) alCambiar(igual);
    else if (!busca) alCambiar('');
    setTexto(null);
  };

  const tecla = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    const n = visibles.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const paso = e.key === 'ArrowDown' ? 1 : -1;
      if (e.altKey) { if (paso > 0) abrir(-1); else cerrar(); }
      else if (!abierto) { const elegida = visibles.indexOf(valor); abrir(elegida >= 0 ? elegida : paso > 0 ? 0 : n - 1); }
      else if (n) setActual(actual < 0 ? (paso > 0 ? 0 : n - 1) : vuelta(actual, paso, n));
    } else if (e.key === 'Enter' && abierto && actual >= 0) elegir(visibles[actual]!);
    else if (e.key === 'Escape' && abierto) { e.stopPropagation(); cerrar(); }
    else if (e.key === 'Escape' && (texto ?? valor)) { alCambiar(''); setTexto(null); }
    else return;
    e.preventDefault();
  };

  return (
    <div className="pz-campo">
      <label htmlFor={id} className="pz-etiqueta">{etiqueta}</label>
      <div className="pz-combo">
        <input
          ref={entrada}
          id={id}
          className="pz-entrada"
          type="text"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          aria-required={required}
          aria-autocomplete="list"
          aria-expanded={abierto && visibles.length > 0}
          aria-controls={abierto && visibles.length ? `${id}-l` : undefined}
          aria-activedescendant={abierto && actual >= 0 ? `${id}-${actual}` : undefined}
          aria-invalid={!!error}
          aria-describedby={ids(!!ayuda && `${id}-a`, !!error && `${id}-e`)}
          value={texto ?? valor}
          onChange={(e) => { setTexto(e.target.value); abrir(-1); }}
          onClick={() => { if (!abierto) abrir(visibles.indexOf(valor)); }}
          onKeyDown={tecla}
          onBlur={alSalir}
        />
        {abierto && visibles.length > 0 && (
          <ul ref={lista} id={`${id}-l`} role="listbox" aria-label={typeof etiqueta === 'string' ? etiqueta : 'Opciones'} className="pz-lista" data-arriba={arriba || undefined}>
            {visibles.map((o, i) => (
              <li
                key={o}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === actual}
                data-elegida={o === valor || undefined}
                data-actual={i === actual || undefined}
                className="pz-fila"
                onPointerDown={(e) => e.preventDefault()} // El foco se queda en el campo.
                onClick={() => elegir(o)}
              >
                {o}
              </li>
            ))}
          </ul>
        )}
        {abierto && !visibles.length && <p className="pz-lista pz-nada" data-arriba={arriba || undefined}>Ninguna opción coincide</p>}
      </div>
      <span role="status" className="pz-oculto">{abierto && texto !== null ? (visibles.length === 1 ? '1 opción' : visibles.length ? `${visibles.length} opciones` : 'Ninguna opción coincide') : ''}</span>
      <Notas id={id} ayuda={ayuda} error={error} />
    </div>
  );
}

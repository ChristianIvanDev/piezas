'use client';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { porLetras, vuelta } from './util.ts';

export interface AccionMenu { texto: string; alElegir: () => void; peligro?: boolean; disabled?: boolean }
export interface PropsMenu { children: ReactNode; acciones: readonly AccionMenu[] }

export function Menu({ children, acciones }: PropsMenu) {
  const [abierto, setAbierto] = useState(false);
  const [actual, setActual] = useState(0);
  const caja = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const partes = useRef<(HTMLButtonElement | null)[]>([]);
  const escrito = useRef({ texto: '', hora: 0 });
  const id = useId();

  useEffect(() => { if (abierto) partes.current[actual]?.focus(); }, [abierto, actual]);
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => { if (!caja.current?.contains(e.target as Node)) setAbierto(false); };
    document.addEventListener('pointerdown', fuera);
    return () => document.removeEventListener('pointerdown', fuera);
  }, [abierto]);

  const abrir = (i: number) => { setActual(i); setAbierto(true); };
  const cerrar = () => { setAbierto(false); boton.current?.focus(); };
  const elegir = (a: AccionMenu) => {
    if (a.disabled) return;
    // Primero el foco vuelve al botón: si la acción abre un diálogo, al cerrarlo habrá a dónde regresar.
    cerrar();
    a.alElegir();
  };

  const tecla = (e: KeyboardEvent) => {
    const n = acciones.length;
    if (e.key === 'ArrowDown') setActual(vuelta(actual, 1, n));
    else if (e.key === 'ArrowUp') setActual(vuelta(actual, -1, n));
    else if (e.key === 'Home') setActual(0);
    else if (e.key === 'End') setActual(n - 1);
    else if (e.key === 'Escape') {
      e.stopPropagation();
      // Firefox avisa del foco antes que del estado, y NVDA leería «expandido». Primero cambia el estado y un instante después, el foco.
      boton.current?.setAttribute('aria-expanded', 'false');
      setTimeout(cerrar, 80);
    }
    else if (e.key === 'Tab') { cerrar(); return; } // El foco vuelve al botón y de ahí el navegador sigue.
    else if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const s = escrito.current;
      s.texto = e.timeStamp - s.hora < 600 ? s.texto + e.key : e.key;
      s.hora = e.timeStamp;
      const i = porLetras(acciones.map((a) => a.texto), s.texto, actual);
      if (i >= 0) setActual(i);
    } else return;
    e.preventDefault();
  };

  return (
    <div ref={caja} className="pz-menu">
      <button
        ref={boton}
        id={id}
        type="button"
        className="pz-boton pz-boton--normal pz-menu__boton"
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-controls={abierto ? `${id}-m` : undefined}
        onClick={() => (abierto ? setAbierto(false) : abrir(0))}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
          e.preventDefault();
          abrir(e.key === 'ArrowDown' ? 0 : acciones.length - 1);
        }}
      >
        {children}
      </button>
      {abierto && (
        <div id={`${id}-m`} role="menu" aria-labelledby={id} className="pz-lista" onKeyDown={tecla}>
          {acciones.map((a, i) => (
            <button
              key={a.texto}
              ref={(el) => { partes.current[i] = el; }}
              type="button"
              role="menuitem"
              tabIndex={-1}
              aria-disabled={a.disabled}
              className={a.peligro ? 'pz-fila pz-fila--peligro' : 'pz-fila'}
              onClick={() => elegir(a)}
              onPointerMove={() => { if (i !== actual) setActual(i); }}
            >
              {a.texto}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

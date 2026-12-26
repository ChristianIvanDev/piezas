'use client';
import type { ComponentProps, MouseEvent } from 'react';
import { clases } from './util.ts';

export interface PropsBoton extends ComponentProps<'button'> {
  tipo?: 'principal' | 'normal' | 'peligro';
  /** Mientras trabaja no hace nada, pero conserva el foco. */
  cargando?: boolean;
}

export function Boton({ tipo = 'normal', cargando, className, children, onClick, ...resto }: PropsBoton) {
  const clic = (e: MouseEvent<HTMLButtonElement>) => {
    // Con `disabled` el foco se perdería a media operación, y un formulario también se enviaría dos veces.
    if (cargando) { e.preventDefault(); e.stopPropagation(); return; }
    onClick?.(e);
  };
  return (
    <>
      <button type="button" {...resto} aria-disabled={cargando || resto['aria-disabled']} onClick={clic} className={clases('pz-boton', `pz-boton--${tipo}`, className)}>
        {cargando && <span className="pz-gira" aria-hidden="true" />}
        {children}
      </button>
      {/* Afuera del botón: adentro, los lectores no lo anuncian. */}
      {cargando !== undefined && <span role="status" className="pz-oculto">{cargando ? 'Trabajando' : ''}</span>}
    </>
  );
}

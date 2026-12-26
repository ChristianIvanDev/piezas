'use client';
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';

export interface PropsDialogo {
  abierto: boolean;
  alCerrar: () => void;
  titulo: ReactNode;
  children: ReactNode;
  /** Botones del pie. */
  acciones?: ReactNode;
}

/** Usa `<dialog>`: el navegador encierra el foco, apaga lo de atrás y devuelve el foco al cerrar. */
export function Dialogo({ abierto, alCerrar, titulo, children, acciones }: PropsDialogo) {
  const ref = useRef<HTMLDialogElement>(null);
  const afuera = useRef(false);
  const id = useId();

  useLayoutEffect(() => {
    const d = ref.current!;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      className="pz-dialogo"
      aria-labelledby={id}
      onCancel={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); alCerrar(); } }}
      onClose={(e) => { if (e.target === e.currentTarget && abierto) alCerrar(); }}
      onPointerDown={(e) => { afuera.current = e.target === e.currentTarget; }}
      // Seleccionar texto y soltar fuera no debe cerrar: el clic tiene que empezar y acabar en el fondo.
      onClick={(e) => { if (afuera.current && e.target === e.currentTarget) alCerrar(); }}
    >
      <div className="pz-dialogo__caja">
        <h2 id={id}>{titulo}</h2>
        <div>{children}</div>
        {acciones && <div className="pz-dialogo__pie">{acciones}</div>}
        <button type="button" className="pz-cerrar" aria-label="Cerrar" onClick={alCerrar} />
      </div>
    </dialog>
  );
}

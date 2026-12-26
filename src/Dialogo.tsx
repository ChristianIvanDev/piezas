'use client';
import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react';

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
  const id = useId();

  useLayoutEffect(() => {
    const d = ref.current!;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  // Se escucha desde el documento: con un `onClick` en el diálogo, NVDA lo anuncia como «cliqueable».
  const cerrar = useRef(alCerrar);
  useLayoutEffect(() => { cerrar.current = alCerrar; });
  useEffect(() => {
    if (!abierto) return;
    let afuera = false;
    const baja = (e: PointerEvent) => { afuera = e.target === ref.current; };
    // Seleccionar texto y soltar fuera no debe cerrar: el clic tiene que empezar y acabar en el fondo.
    const sube = (e: PointerEvent) => { afuera &&= e.target === ref.current; };
    const clic = () => { if (afuera) cerrar.current(); afuera = false; };
    document.addEventListener('pointerdown', baja);
    document.addEventListener('pointerup', sube);
    document.addEventListener('click', clic);
    return () => { document.removeEventListener('pointerdown', baja); document.removeEventListener('pointerup', sube); document.removeEventListener('click', clic); };
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      className="pz-dialogo"
      aria-labelledby={id}
      onCancel={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); alCerrar(); } }}
      onClose={(e) => { if (e.target === e.currentTarget && abierto) alCerrar(); }}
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

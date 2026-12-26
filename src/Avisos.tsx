'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export interface OpcionesAviso {
  tipo?: 'normal' | 'error';
  accion?: { texto: string; alElegir: () => void };
}
interface Uno extends OpcionesAviso { id: number; texto: string }
export type Avisar = (texto: string, opciones?: OpcionesAviso) => void;

const Contexto = createContext<Avisar | null>(null);

export function useAvisar(): Avisar {
  const avisar = useContext(Contexto);
  if (!avisar) throw new Error('useAvisar necesita que <Avisos> envuelva la aplicación.');
  return avisar;
}

/** Tiempo para leerlo con calma: seis segundos más lo que tarda el texto. */
export const duracion = (texto: string): number => 6000 + texto.length * 60;

function Tarjeta({ aviso, quitar }: { aviso: Uno; quitar: (id: number) => void }) {
  const [quieto, setQuieto] = useState(false);
  const fijo = aviso.tipo === 'error' || !!aviso.accion;
  useEffect(() => {
    if (fijo || quieto) return;
    const t = setTimeout(() => quitar(aviso.id), duracion(aviso.texto));
    return () => clearTimeout(t);
  }, [aviso, fijo, quieto, quitar]);
  return (
    <li className="pz-aviso" data-tipo={aviso.tipo} onPointerEnter={() => setQuieto(true)} onPointerLeave={() => setQuieto(false)} onFocus={() => setQuieto(true)} onBlur={() => setQuieto(false)}>
      <span>{aviso.texto}</span>
      {aviso.accion && <button type="button" className="pz-aviso__accion" onClick={() => { quitar(aviso.id); aviso.accion!.alElegir(); }}>{aviso.accion.texto}</button>}
      <button type="button" className="pz-cerrar" aria-label="Cerrar aviso" onClick={() => quitar(aviso.id)} />
    </li>
  );
}

export function Avisos({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Uno[]>([]);
  const [dicho, setDicho] = useState({ status: '', alert: '' });
  const cuenta = useRef(0);
  const antes = useRef<HTMLElement | null>(null);
  const region = useRef<HTMLElement>(null);

  const avisar = useCallback<Avisar>((texto, opciones) => {
    const id = ++cuenta.current;
    setAvisos((a) => [...a.slice(-3), { ...opciones, id, texto }]);
    // Un espacio invisible distingue dos avisos iguales seguidos; sin él, el segundo no se lee.
    const voz = texto + (id % 2 ? '' : '\u00a0');
    // Con una pausa: si el aviso llega junto con el cierre de un diálogo, NVDA lee el cambio de foco y se lo salta.
    setTimeout(() => setDicho((d) => (opciones?.tipo === 'error' ? { ...d, alert: voz } : { ...d, status: voz })), 400);
  }, []);

  const quitar = useCallback((id: number) => {
    if (region.current?.contains(document.activeElement)) antes.current?.focus();
    setAvisos((a) => a.filter((x) => x.id !== id));
  }, []);

  return (
    <Contexto value={avisar}>
      {children}
      {/* Las regiones existen antes que el texto: así los lectores notan el cambio. */}
      <span role="status" className="pz-oculto">{dicho.status}</span>
      <span role="alert" className="pz-oculto">{dicho.alert}</span>
      {avisos.length > 0 && (
        <section
          ref={region}
          aria-label="Avisos"
          className="pz-avisos"
          onFocus={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) antes.current = e.relatedTarget as HTMLElement | null; }}
        >
          <ul>{avisos.map((a) => <Tarjeta key={a.id} aviso={a} quitar={quitar} />)}</ul>
        </section>
      )}
    </Contexto>
  );
}

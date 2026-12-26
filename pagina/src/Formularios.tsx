import { useState } from 'react';
import { Avisos, Boton, Campo, Combo, Dialogo, Interruptor, Opciones, useAvisar } from '../../src/index.ts';

export const CIUDADES = ['Ciudad de México', 'Colima', 'Guadalajara', 'León', 'Manzanillo', 'Mérida', 'Monterrey', 'Morelia', 'Oaxaca', 'Puebla', 'Querétaro', 'Tepic', 'Veracruz', 'Zapopan'];
export const HORAS = ['Mañana', 'Tarde', 'Noche'];
export interface Pedido { nombre: string; ciudad: string; hora: string; vela: boolean; listo: boolean }
export const VACIO: Pedido = { nombre: '', ciudad: '', hora: '', vela: false, listo: false };
interface Props { pedido: Pedido; cambiar: (p: Partial<Pedido>) => void }

/**
 * Los descuidos más comunes, juntos y a propósito: un <div> con onClick en lugar de un botón,
 * el texto de ejemplo en lugar de etiqueta y una ventana que solo se ve encima.
 */
export function DeSiempre({ pedido: p, cambiar }: Props) {
  const [lista, setLista] = useState(false);
  const [ventana, setVentana] = useState(false);
  return (
    <div className="viejo">
      <input className="viejo__caja" placeholder="Nombre" value={p.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} />
      <div className="viejo__lista">
        <div className="viejo__caja" onClick={() => setLista(!lista)}>{p.ciudad || 'Ciudad'}<span>▾</span></div>
        {lista && <div className="viejo__opciones">{CIUDADES.map((c) => <div key={c} onClick={() => { cambiar({ ciudad: c }); setLista(false); }}>{c}</div>)}</div>}
      </div>
      <div className="viejo__fila">{HORAS.map((h) => <div key={h} className={h === p.hora ? 'viejo__hora si' : 'viejo__hora'} onClick={() => cambiar({ hora: h })}>{h}</div>)}</div>
      <div className="viejo__vela" onClick={() => cambiar({ vela: !p.vela })}><span className={p.vela ? 'viejo__riel si' : 'viejo__riel'} />Con vela</div>
      <div className="viejo__boton" onClick={() => setVentana(true)}>Revisar pedido</div>
      {ventana && (
        <div className="viejo__velo">
          <div className="viejo__ventana">
            <b>¿Confirmas tu pedido?</b>
            <Resumen p={p} />
            <div className="viejo__boton" onClick={() => { cambiar({ listo: true }); setVentana(false); }}>Confirmar</div>
          </div>
        </div>
      )}
    </div>
  );
}

const Resumen = ({ p }: { p: Pedido }) => <p>Pastel a nombre de {p.nombre || '…'}, para {p.ciudad || '…'}, {p.hora ? `por la ${p.hora.toLowerCase()}` : 'sin horario'}, {p.vela ? 'con vela' : 'sin vela'}.</p>;

function Nuevo({ pedido: p, cambiar }: Props) {
  const [ventana, setVentana] = useState(false);
  const [reviso, setReviso] = useState(false);
  const avisar = useAvisar();
  const falta = { nombre: !p.nombre.trim(), ciudad: !p.ciudad, hora: !p.hora };
  const revisar = (f: HTMLFormElement) => {
    setReviso(true);
    const primero = falta.nombre ? 0 : falta.ciudad ? 1 : falta.hora ? 2 : -1;
    if (primero < 0) setVentana(true);
    else [...f.querySelectorAll<HTMLInputElement>('input')][primero]!.focus();
  };
  return (
    <form className="nuevo" noValidate onSubmit={(e) => { e.preventDefault(); revisar(e.currentTarget); }}>
      <Campo etiqueta="Nombre" value={p.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} required error={reviso && falta.nombre && 'Escribe a nombre de quién va.'} />
      <Combo etiqueta="Ciudad" opciones={CIUDADES} valor={p.ciudad} alCambiar={(ciudad) => cambiar({ ciudad })} required error={reviso && falta.ciudad && 'Elige una ciudad de la lista.'} />
      <Opciones etiqueta="Horario" opciones={HORAS.map((h) => ({ valor: h, texto: h }))} valor={p.hora} alCambiar={(hora) => cambiar({ hora })} required error={reviso && falta.hora && 'Elige un horario.'} />
      <Interruptor activo={p.vela} alCambiar={(vela) => cambiar({ vela })}>Con vela</Interruptor>
      <Boton type="submit" tipo="principal">Revisar pedido</Boton>
      <Dialogo
        abierto={ventana}
        alCerrar={() => setVentana(false)}
        titulo="¿Confirmas tu pedido?"
        acciones={<><Boton tipo="principal" onClick={() => { setVentana(false); cambiar({ listo: true }); avisar('Pedido confirmado'); }}>Confirmar</Boton><Boton onClick={() => setVentana(false)}>Seguir editando</Boton></>}
      >
        <Resumen p={p} />
      </Dialogo>
    </form>
  );
}
export const ConPiezas = (p: Props) => <Avisos><Nuevo {...p} /></Avisos>;

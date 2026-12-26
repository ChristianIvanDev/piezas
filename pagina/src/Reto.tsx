import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { Boton, Interruptor } from '../../src/index.ts';
import { ConPiezas, DeSiempre, VACIO, type Pedido } from './Formularios.tsx';
import { escuchar } from './lector.ts';
import { pulsar } from './teclas.ts';

const PASOS: [string, (p: Pedido) => boolean][] = [
  ['A nombre de Ana', (p) => p.nombre.trim().toLowerCase() === 'ana'],
  ['Para Colima', (p) => p.ciudad === 'Colima'],
  ['Por la tarde', (p) => p.hora === 'Tarde'],
  ['Con vela', (p) => p.vela],
  ['Confirmado', (p) => p.listo],
];
const TECLAS = [['Tab', 'Tab'], ['Atrás', 'Atrás'], ['ArrowUp', '↑'], ['ArrowDown', '↓'], ['Enter', 'Enter'], [' ', 'Espacio'], ['Escape', 'Esc']] as const;
const NOMBRE: Record<string, string> = { ArrowUp: 'Flecha arriba', ArrowDown: 'Flecha abajo' };
type Cual = 'siempre' | 'piezas';

export function Reto() {
  const [cual, setCual] = useState<Cual>('siempre');
  const [pedidos, setPedidos] = useState<Record<Cual, Pedido>>({ siempre: VACIO, piezas: VACIO });
  const [vez, setVez] = useState(0);
  const [oscuro, setOscuro] = useState(false);
  const [frases, setFrases] = useState<{ n: number; texto: string; nota?: boolean }[]>([]);
  const [aviso, setAviso] = useState('');
  const area = useRef<HTMLDivElement>(null);
  const n = useRef(0);

  const pedido = pedidos[cual];
  const hechos = PASOS.filter(([, f]) => f(pedido)).length;
  const completo = hechos === PASOS.length;

  useEffect(() => {
    const anotar = (texto: string, nota = false) => setFrases((f) => [...f.slice(-40), { n: ++n.current, texto, nota }]);
    return escuchar(area.current!, anotar, () => anotar('El foco salió del formulario.', true));
  }, [cual, vez]);

  const empezar = (c: Cual) => {
    setCual(c);
    setPedidos((p) => ({ ...p, [c]: VACIO }));
    setFrases([]);
    setAviso('');
    setVez((v) => v + 1);
  };
  useEffect(() => { if (vez) area.current!.focus(); }, [vez]);

  // Solo cuenta como ratón lo que empieza con un puntero de verdad. NVDA convierte Enter y Espacio en clics, y esos sí se valen.
  const puntero = useRef(false);
  const [libre, setLibre] = useState(false);
  const sinRaton = (e: SyntheticEvent<HTMLElement, MouseEvent>) => {
    if (libre) return;
    if (e.nativeEvent instanceof PointerEvent && e.type === 'pointerdown' && e.nativeEvent.pointerId >= 0 && e.nativeEvent.pointerType) {
      puntero.current = true;
      const soltar = () => setTimeout(() => { puntero.current = false; }, 500);
      addEventListener('pointerup', soltar, { once: true });
      addEventListener('pointercancel', soltar, { once: true });
    }
    if (!puntero.current) return;
    if ((e.target as Element).closest('dialog') && matchMedia('(pointer: coarse)').matches) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'click') setAviso('Aquí no se vale tocar ni hacer clic. Usa Tab, las flechas, Enter y Espacio.');
  };

  return (
    <section id="reto" className="reto" aria-labelledby="reto-t">
      <div className="reto__cabeza">
        <h2 id="reto-t">Pide un pastel sin usar el ratón</h2>
        <div className="reto__cual" role="group" aria-label="Formulario">
          {([['siempre', 'El de siempre'], ['piezas', 'Con Piezas']] as const).map(([c, t]) => <button key={c} type="button" aria-pressed={c === cual} onClick={() => empezar(c)}>{t}</button>)}
        </div>
      </div>
      <div className="reto__cuerpo">
        <div className="reto__izq">
          <ol className="pasos" aria-label="Lo que hay que lograr">
            {PASOS.map(([t, f]) => <li key={t} data-hecho={f(pedido) || undefined}>{t}{f(pedido) && <span className="pz-oculto">, hecho</span>}</li>)}
          </ol>
          <div
            ref={area}
            className="area"
            data-oscuro={oscuro || undefined}
            data-cual={cual}
            role="group"
            aria-label={cual === 'siempre' ? 'Formulario de siempre' : 'Formulario con Piezas'}
            tabIndex={-1}
            onPointerDownCapture={sinRaton}
            onMouseDownCapture={sinRaton}
            onClickCapture={sinRaton}
          >
            {cual === 'siempre'
              ? <DeSiempre key={vez} pedido={pedido} cambiar={(c) => setPedidos((p) => ({ ...p, siempre: { ...p.siempre, ...c } }))} />
              : <ConPiezas key={vez} pedido={pedido} cambiar={(c) => setPedidos((p) => ({ ...p, piezas: { ...p.piezas, ...c } }))} />}
            {oscuro && <p className="area__telon" aria-hidden="true">Pantalla apagada.<br />Guíate por lo que dice el lector.</p>}
          </div>
          <p className="reto__estado" role="status" data-completo={completo || undefined}>
            {completo ? libre ? '¡Pedido hecho! Cinco de cinco.' : '¡Pedido hecho! Cinco de cinco, sin tocar el ratón.' : aviso || `Llevas ${hechos} de ${PASOS.length}.`}
          </p>
          {aviso && !libre && <p className="reto__libre">¿Usas un lector de pantalla y no te deja? <button type="button" onClick={() => { setLibre(true); setAviso(''); area.current!.focus(); }}>Permitir clics</button></p>}
          <div className="reto__teclas">
            <div role="group" aria-label="Teclas en pantalla">
              {/* Sin robar el foco: lo tiene el formulario. */}
              {TECLAS.map(([k, t]) => <button key={k} type="button" aria-label={NOMBRE[k]} tabIndex={-1} onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()} onClick={() => pulsar(k, area.current!)}>{t}</button>)}
            </div>
            <Interruptor activo={oscuro} alCambiar={setOscuro}>Apagar la pantalla</Interruptor>
          </div>
          <div className="reto__sigue">
            {cual === 'siempre'
              ? <><p>{pedido.nombre ? 'El nombre se puede escribir. Lo demás son dibujos de botones: el teclado no los encuentra.' : 'Empieza con Tab. Cuando ya no puedas avanzar, cambia de formulario.'}</p><Boton tipo="principal" data-salida onClick={() => empezar('piezas')}>Ahora con Piezas</Boton></>
              : <><p>{completo ? 'Se ven casi iguales. La diferencia está en cómo se construyeron.' : 'Es el mismo pedido. En Ciudad escribe unas letras y elige con las flechas.'}</p><Boton data-salida onClick={() => empezar('piezas')}>Empezar de nuevo</Boton></>}
          </div>
        </div>
        <aside className="oido" aria-labelledby="oido-t">
          <h3 id="oido-t">Lo que diría un lector de pantalla</h3>
          <ol ref={(el) => { if (el) el.scrollTop = el.scrollHeight; }} tabIndex={0} aria-label="Frases">
            {frases.map((f) => <li key={f.n} data-nota={f.nota || undefined}>{f.texto}</li>)}
          </ol>
          {!frases.length && <p className="oido__nada">Entra al formulario con Tab y aquí aparecerá cada frase.</p>}
          <p className="oido__pie">Es una aproximación. Cada lector usa sus propias palabras.</p>
        </aside>
      </div>
    </section>
  );
}

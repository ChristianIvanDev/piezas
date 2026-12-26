import { useState, type ReactNode } from 'react';
import { Avisos, Boton, Campo, Combo, Dialogo, Interruptor, Menu, Opciones, Pestanas, useAvisar } from '../../src/index.ts';
import { CIUDADES } from './Formularios.tsx';

function DemoBoton() {
  const avisar = useAvisar();
  const [cargando, setCargando] = useState(false);
  return <div className="junto"><Boton tipo="principal" cargando={cargando} onClick={() => { setCargando(true); setTimeout(() => { setCargando(false); avisar('Cambios guardados'); }, 2500); }}>Guardar</Boton><Boton>Cancelar</Boton><Boton tipo="peligro">Borrar</Boton></div>;
}
function DemoCampo() {
  const [v, setV] = useState('ana@');
  return <Campo etiqueta="Correo" type="email" ayuda="Solo para avisarte de tu pedido." value={v} onChange={(e) => setV(e.target.value)} error={!/^\S+@\S+\.\S+$/.test(v) && 'Falta lo que va después de la arroba.'} />;
}
function DemoInterruptor() {
  const [a, setA] = useState(true);
  return <Interruptor activo={a} alCambiar={setA} ayuda="Llegan una vez al día.">Recibir avisos</Interruptor>;
}
function DemoOpciones() {
  const [v, setV] = useState('tienda');
  return <Opciones etiqueta="Entrega" valor={v} alCambiar={setV} opciones={[{ valor: 'tienda', texto: 'En tienda' }, { valor: 'casa', texto: 'A domicilio' }, { valor: 'punto', texto: 'Punto de entrega', disabled: true }]} />;
}
function DemoCombo() {
  const [v, setV] = useState('');
  return <Combo etiqueta="Ciudad" opciones={CIUDADES} valor={v} alCambiar={setV} ayuda="Puedes escribir sin acentos." />;
}
function DemoMenu() {
  const avisar = useAvisar();
  return <Menu acciones={[{ texto: 'Duplicar', alElegir: () => avisar('Pedido duplicado') }, { texto: 'Descargar', alElegir: () => avisar('Descarga lista') }, { texto: 'Compartir', disabled: true, alElegir: () => avisar('No debería pasar') }, { texto: 'Eliminar', peligro: true, alElegir: () => avisar('Pedido eliminado') }]}>Acciones</Menu>;
}
function DemoDialogo() {
  const [a, setA] = useState(false);
  return <><Boton onClick={() => setA(true)}>Eliminar pedido</Boton><Dialogo abierto={a} alCerrar={() => setA(false)} titulo="¿Eliminar el pedido 482?" acciones={<><Boton onClick={() => setA(false)}>Conservar</Boton><Boton tipo="peligro" onClick={() => setA(false)}>Eliminar</Boton></>}>No se puede deshacer.</Dialogo></>;
}
const DemoPestanas = () => <Pestanas etiqueta="Pedido 482" pestanas={[{ id: 'que', texto: 'Contenido', contenido: 'Un pastel de tres leches para doce personas.' }, { id: 'envio', texto: 'Envío', contenido: 'Sale por la tarde, de Colima.' }, { id: 'pago', texto: 'Pago', contenido: 'Pagado en tienda.' }]} />;
function DemoAvisos() {
  const avisar = useAvisar();
  return <div className="junto"><Boton onClick={() => avisar('Cambios guardados')}>Avisar</Boton><Boton onClick={() => avisar('No se pudo guardar', { tipo: 'error', accion: { texto: 'Reintentar', alElegir: () => avisar('Cambios guardados') } })}>Avisar un error</Boton></div>;
}

const PIEZAS: [string, () => ReactNode, string, [string, string][], string][] = [
  ['Combo', DemoCombo, 'Escribe y filtra. Dice cuántas opciones quedan mientras el foco sigue en el campo.', [['↓ ↑', 'recorre la lista'], ['Enter', 'elige'], ['Esc', 'cierra; otra vez, borra'], ['Alt ↓', 'abre sin elegir']], `<Combo etiqueta="Ciudad" opciones={ciudades}
  valor={ciudad} alCambiar={setCiudad} />`],
  ['Menu', DemoMenu, 'Un botón con acciones. Al cerrarlo, el foco vuelve al botón.', [['↓ ↑', 'abre y recorre'], ['Inicio Fin', 'primera y última'], ['letras', 'salta a la que empieza así'], ['Esc', 'cierra']], `<Menu acciones={[{ texto: 'Duplicar', alElegir: duplicar }]}>
  Acciones
</Menu>`],
  ['Dialogo', DemoDialogo, 'El foco no se escapa a lo de atrás y, al cerrar, regresa a donde estabas.', [['Tab', 'recorre solo el diálogo'], ['Esc', 'cierra']], `<Dialogo abierto={abierto} alCerrar={cerrar}
  titulo="¿Eliminar el pedido?" acciones={botones}>
  No se puede deshacer.
</Dialogo>`],
  ['Pestanas', DemoPestanas, 'Todas cuentan como una sola parada de Tab; las flechas cambian entre ellas.', [['← →', 'cambia de pestaña'], ['Inicio Fin', 'primera y última'], ['Tab', 'entra al contenido']], `<Pestanas etiqueta="Pedido" pestanas={[
  { id: 'envio', texto: 'Envío', contenido: <Envio /> },
]} />`],
  ['Avisos', DemoAvisos, 'Se leen en voz alta sin mover el foco. Los errores no se van solos.', [['Tab', 'llega al aviso y lo detiene'], ['Enter', 'lo cierra o usa su acción']], `const avisar = useAvisar();

avisar('Cambios guardados');`],
  ['Opciones', DemoOpciones, 'Una pregunta con sus respuestas, unidas para que se lean juntas.', [['Tab', 'entra al grupo'], ['← → ↓ ↑', 'cambia de opción']], `<Opciones etiqueta="Entrega" opciones={entregas}
  valor={entrega} alCambiar={setEntrega} />`],
  ['Campo', DemoCampo, 'La etiqueta, la ayuda y el error quedan ligados al campo, no solo cerca.', [['Tab', 'entra y se lee todo junto']], `<Campo etiqueta="Correo" type="email"
  ayuda="Solo para avisarte." error={error} />`],
  ['Interruptor', DemoInterruptor, 'Dice si está activado, no solo lo pinta.', [['Espacio Enter', 'cambia']], `<Interruptor activo={avisos} alCambiar={setAvisos}>
  Recibir avisos
</Interruptor>`],
  ['Boton', DemoBoton, 'Mientras trabaja ignora los clics, pero no pierde el foco.', [['Espacio Enter', 'lo activa']], `<Boton tipo="principal" cargando={guardando}
  onClick={guardar}>Guardar</Boton>`],
];

export function Catalogo() {
  return (
    <Avisos>
      <section className="catalogo" aria-labelledby="catalogo-t">
        <h2 id="catalogo-t">Las nueve piezas</h2>
        <p>Pruébalas aquí, con lo que prefieras: teclado, ratón, dedo o lector de pantalla.</p>
        {PIEZAS.map(([nombre, Demo, que, teclas, codigo]) => (
          <article key={nombre} id={nombre.toLowerCase()} className="pieza" aria-labelledby={`p-${nombre}`}>
            <div><h3 id={`p-${nombre}`}>{nombre}</h3><p>{que}</p><dl>{teclas.map(([k, v]) => <div key={k}><dt>{k.split(' ').map((x) => <kbd key={x}>{x}</kbd>)}</dt><dd>{v}</dd></div>)}</dl></div>
            <div className="pieza__demo"><Demo /></div>
            <details><summary>Código<span className="pz-oculto"> de {nombre}</span></summary><pre tabIndex={0}><code>{codigo}</code></pre></details>
          </article>
        ))}
      </section>
    </Avisos>
  );
}

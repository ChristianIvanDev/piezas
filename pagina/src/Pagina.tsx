import { Aviso, abrirDescargo } from './Aviso.tsx';
import { Catalogo } from './Catalogo.tsx';
import { Reto } from './Reto.tsx';

const REPO = 'https://github.com/ChristianIvanDev/piezas';

export function Pagina() {
  return (
    <>
      <a className="salta" href="#reto">Ir al reto</a>
      <header className="portada">
        <div className="ancho">
          <p className="marca"><img src="./favicon.svg" alt="" width="36" height="36" /> Piezas</p>
          <h1>Dos formularios iguales. Solo uno funciona con teclado.</h1>
          <p className="entrada">Piezas son nueve componentes para React que también sirven a quien no usa ratón o no ve la pantalla. Compruébalo con un pedido.</p>
        </div>
      </header>
      <main className="ancho">
        <Reto />
        <Catalogo />
        <section className="usar">
          <h2>Úsalas en tu proyecto</h2>
          <pre tabIndex={0}><code>{`npm install github:ChristianIvanDev/piezas

import { Avisos, Combo } from 'piezas';
import 'piezas/estilo.css';`}</code></pre>
          <p>No tienen dependencias y necesitan React 19. Los colores se cambian con variables de CSS. En el <a href={REPO}>código en GitHub</a> están las pruebas y las decisiones.</p>
          <p><strong>Lo que falta:</strong> se prueban con teclado y con NVDA, un lector de pantalla para Windows, en Chrome y Firefox. Todavía no con VoiceOver ni TalkBack, ni con personas que los usan todos los días, y eso no lo sustituye ninguna prueba.</p>
        </section>
      </main>
      <footer className="ancho"><p>Hecho por <a href="https://christianivandev.github.io/">Christian Espinoza</a>. El pastel y los pedidos son inventados; nada de lo que escribes sale de tu navegador. <button type="button" className="enlace" onClick={abrirDescargo}>Descargo de responsabilidad</button></p></footer>
      <Aviso
        clave="piezas:descargo:v1"
        nombre="Piezas"
        fuenteOficial="las pautas WCAG del W3C"
        especificos={[
          <><strong>No es una certificación.</strong> Usar estas piezas no garantiza que tu sitio cumpla WCAG ni ninguna ley.</>,
          <><strong>El lector es una aproximación.</strong> NVDA, JAWS, VoiceOver y TalkBack pueden decir otras palabras.</>,
        ]}
      />
    </>
  );
}

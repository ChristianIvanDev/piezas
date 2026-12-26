# Piezas

Nueve componentes para React que también sirven a quien usa teclado o lector de pantalla. En español, sin dependencias: 4.3 KB comprimidos, más 2.5 KB de estilos.

[Haz el reto en la página](https://christianivandev.github.io/piezas/): pides un pastel dos veces sin tocar el ratón, en un formulario de los de siempre y en uno hecho con Piezas. Al lado aparece lo que diría un lector de pantalla.

![El mismo pedido con teclado y lo que diría un lector de pantalla](docs/demo.png)

## Úsalas

Necesitan React 19.

```sh
npm install github:ChristianIvanDev/piezas
```

```jsx
import { useState } from 'react';
import { Avisos, Boton, Combo, useAvisar } from 'piezas';
import 'piezas/estilo.css';

function Pedido() {
  const [ciudad, setCiudad] = useState('');
  const avisar = useAvisar();
  return (
    <>
      <Combo etiqueta="Ciudad" opciones={['Colima', 'León', 'Mérida']} valor={ciudad} alCambiar={setCiudad} />
      <Boton tipo="principal" onClick={() => avisar('Pedido guardado')}>Guardar</Boton>
    </>
  );
}

export const App = () => <Avisos><Pedido /></Avisos>;
```

| Pieza | Qué resuelve |
|---|---|
| `Combo` | Escribir y elegir de una lista, sin acentos. Dice cuántas opciones quedan |
| `Menu` | Un botón con acciones: flechas, salto por letras y foco de regreso |
| `Dialogo` | El foco no se va a lo de atrás y al cerrar vuelve a su lugar |
| `Pestanas` | Una sola parada de Tab y flechas entre pestañas |
| `Avisos` | Mensajes que se leen sin mover el foco. Los errores no se van solos |
| `Opciones` | Una pregunta con sus respuestas, unidas |
| `Campo` | Etiqueta, ayuda y error ligados al campo |
| `Interruptor` | Dice si está activado |
| `Boton` | Mientras trabaja ignora los clics, pero conserva el foco |

Los colores son variables de CSS que empiezan con `--pz-`. Trae modo oscuro, respeta a quien pide menos movimiento y tiene reglas para el alto contraste de Windows. Las teclas de cada pieza están en la página y las razones, en [DECISIONES.md](DECISIONES.md).

## Límites

- No se han probado con personas ni con NVDA, JAWS, VoiceOver o TalkBack. Las pruebas usan teclado, revisan los datos que leen esos programas y pasan axe, que solo encuentra una parte de los problemas.
- Usarlas no garantiza que tu sitio cumpla WCAG.
- El alto contraste no tiene prueba automática.
- Los textos internos («Cerrar», «3 opciones») solo están en español, y las listas no están hechas para miles de opciones.
- Con un diálogo abierto, los avisos no se pueden tocar hasta cerrarlo.
- El lector de la página es una aproximación. No forma parte del paquete.

## Pruebas

```sh
npm ci --ignore-scripts
npm test
npm run pagina
npx playwright install && npm run navegador
```

Corren en Chrome, Firefox, Safari (WebKit) y un iPhone simulado.

Licencia MIT.

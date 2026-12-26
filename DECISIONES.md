# Decisiones

## Primero lo que ya hace el navegador

`Dialogo` usa `<dialog>` y `Opciones`, botones de radio de verdad. El navegador ya sabe encerrar el foco, apagar lo de atrás y mover las flechas. Solo se escribe a mano lo que HTML no tiene: el combo, el menú, las pestañas y los avisos. Esos siguen los patrones de la guía ARIA del W3C.

## El foco del combo no sale del campo

Las flechas marcan la opción con `aria-activedescendant`. Si el foco saltara a la lista, no se podría seguir escribiendo.

Al abrir no se marca nada mientras se escribe. Así Enter no elige algo que nadie pidió.

Al salir, lo escrito vale si es una opción completa, aunque le falten acentos. Si no existe, vuelve el valor anterior.

## Un botón que trabaja no se desactiva

Con `disabled`, el navegador le quita el foco y quien usa teclado vuelve al principio de la página. `cargando` usa `aria-disabled` e ignora los clics.

## Lo no disponible del menú se puede leer

Se llega con las flechas y se oye «no disponible». Si se saltara, nadie sabría que existe.

## El menú devuelve el foco antes de actuar

Si una acción abre un diálogo, al cerrarlo el foco debe regresar a algún lado. El elemento del menú ya no existe; el botón sí.

## Avisos con dos regiones fijas

Muchos lectores no leen una región que aparece junto con su texto. Las dos existen desde el principio, vacías. Los mensajes normales esperan su turno y los errores interrumpen.

Un aviso dura seis segundos más lo que toma leerlo, y se detiene con el ratón o el foco encima. Los errores y los que tienen una acción se quedan.

## El reto

El formulario «de siempre» junta descuidos comunes a propósito: `<div>` con `onClick`, texto de ejemplo en lugar de etiqueta y una ventana que solo se ve encima. No copia el de nadie.

En un teléfono no hay Tab. Las teclas en pantalla mueven el foco y mandan los mismos eventos a los componentes.

## Un lector aproximado

Un navegador no deja oír lo que dice NVDA o VoiceOver. La página arma cada frase con los mismos datos que ellos reciben: papel, nombre, estado y descripción. El nombre lo calcula `dom-accessibility-api`, que sigue la especificación del W3C. Las palabras son las de NVDA en español.

## Lo que encontró NVDA

Todo esto pasaba las pruebas con teclado y las de axe:

- **El reto no se podía terminar.** NVDA convierte Enter y Espacio en clics; en Chrome mueve el ratón de verdad. La página bloqueaba los clics para obligar a usar el teclado, así que bloqueaba también a NVDA. Ahora se permiten y solo se recuerda la regla.
- **Campos inválidos antes de tiempo.** Con `required`, Firefox los da por inválidos aunque nadie los haya tocado. Se usa `aria-required`.
- **«Colima, sin seleccionar».** Se oía justo al pararse en la opción. `aria-selected` marcaba la elegida antes; ahora marca la actual, como pide la guía ARIA.
- **Un botón que solo decía «no disponible».** Ahora dice «Trabajando», desde una región fuera del botón.
- **Un aviso que se perdía.** Si llegaba junto con el cierre de un diálogo, NVDA leía el cambio de foco y se lo saltaba. Ahora espera 0.4 segundos.
- **Un menú cerrado que se oía «expandido».** Pasaba a veces en Firefox, que avisa del foco antes que del estado. Al pulsar Esc, primero cambia el estado y 80 milisegundos después vuelve el foco.
- **Un diálogo «cliqueable».** Era por escuchar los clics del fondo en el propio diálogo. Ahora se escuchan en el documento.

En Firefox, NVDA a veces se queda con el primer Esc para salir de su modo foco. La tecla no llega a la página, así que hay que pulsarla otra vez.

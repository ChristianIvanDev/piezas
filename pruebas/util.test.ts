import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, test } from 'vitest';
import { duracion } from '../src/Avisos.tsx';
import * as P from '../src/index.ts';
import { filtrar, ids, plano, porLetras, vuelta } from '../src/util.ts';

test('compara sin acentos ni mayúsculas', () => {
  expect(plano('  MÉRIDA ')).toBe('merida');
  expect(filtrar(['Ciudad de México', 'Colima', 'León'], 'CO')).toEqual(['Colima', 'Ciudad de México']);
  expect(filtrar(['Colima', 'León'], 'leon')).toEqual(['León']);
  expect(filtrar(['Colima'], ' ')).toEqual(['Colima']);
  expect(filtrar(['Colima'], '.*')).toEqual([]);
});
test('las listas dan la vuelta', () => {
  expect([vuelta(0, -1, 4), vuelta(3, 1, 4), vuelta(1, 1, 4)]).toEqual([3, 0, 2]);
});
test('salta por letras, y repetir una pasa a la siguiente', () => {
  const m = ['Duplicar', 'Descargar', 'Compartir', 'Eliminar'];
  expect(porLetras(m, 'd', 0)).toBe(1);
  expect(porLetras(m, 'dd', 1)).toBe(0);
  expect(porLetras(m, 'du', 0)).toBe(0);
  expect(porLetras(m, 'e', 3)).toBe(3);
  expect(porLetras(m, 'z', 0)).toBe(-1);
  expect(porLetras(m, ' ', 0)).toBe(-1);
  expect(porLetras(['Editar', 'Óvalo'], 'o', 0)).toBe(1);
});
test('une los identificadores que existan', () => {
  expect(ids(false, 'a', undefined, 'b')).toBe('a b');
  expect(ids(false, undefined)).toBeUndefined();
});
test('un aviso largo dura más', () => {
  expect(duracion('')).toBe(6000);
  expect(duracion('x'.repeat(100))).toBe(12000);
});
test('todas se pueden dibujar en el servidor', () => {
  const nada = () => {};
  const html = renderToString(h(P.Avisos, null,
    h(P.Boton, null, 'a'), h(P.Campo, { etiqueta: 'a', error: 'b' }), h(P.Interruptor, { activo: true, alCambiar: nada, children: 'a' }),
    h(P.Opciones, { etiqueta: 'a', opciones: [{ valor: 'x', texto: 'X' }], valor: 'x', alCambiar: nada }), h(P.Combo, { etiqueta: 'a', opciones: ['a'], valor: '', alCambiar: nada }),
    h(P.Menu, { acciones: [], children: 'a' }), h(P.Dialogo, { abierto: true, alCerrar: nada, titulo: 'a', children: 'b' }), h(P.Pestanas, { etiqueta: 'a', pestanas: [] })));
  expect(html).toContain('role="switch"');
  expect(html).not.toContain('<dialog open');
});
test('useAvisar explica qué falta', () => {
  const Suelto = () => { P.useAvisar(); return null; };
  expect(() => renderToString(h(Suelto))).toThrow('<Avisos>');
});

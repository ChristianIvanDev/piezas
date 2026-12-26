import { nvdaTest as test, type NVDAPlaywright } from '@guidepup/playwright';
import { expect, type Locator, type Page } from '@playwright/test';
import { abrir } from './comun.ts';

test.use({ nvdaStartOptions: { capture: true, settings: { general: { language: 'es' } } } });

/** Hace algo y devuelve todo lo que dijo NVDA. */
const oido = (page: Page, nvda: NVDAPlaywright) => {
  const oir = async (que: string, hacer: () => Promise<unknown>) => {
    await nvda.clearSpokenPhraseLog();
    await hacer();
    await page.waitForTimeout(900);
    const dicho = (await nvda.spokenPhraseLog()).join('. ').replaceAll('Spanish (no soportado), ', '');
    console.log(`  ${que}: ${dicho}`);
    return dicho;
  };
  return {
    teclas: (...t: string[]) => oir(t.join(' '), async () => { for (const x of t) await nvda.press(x); }),
    escribir: (t: string) => oir(`«${t}»`, () => nvda.type(t)),
    // Se entra con Tab desde justo antes, como llegaría una persona.
    llegar: async (l: Locator) => {
      await l.evaluate((e) => {
        document.getElementById('antes')?.remove();
        const s = document.createElement('span');
        s.id = 'antes';
        s.tabIndex = 0;
        e.before(s);
        s.focus();
      });
      await page.waitForTimeout(600);
      return oir('Tab', () => nvda.press('Tab'));
    },
  };
};
/** La máquina de GitHub a veces no alcanza a poner el navegador al frente. */
const entrar = (nvda: NVDAPlaywright) => nvda.navigateToWebContent().catch(() => nvda.navigateToWebContent());
const pieza = (page: Page, n: string) => page.getByRole('article', { name: n, exact: true });

test.skip('el pedido se termina con NVDA', async ({ page, nvda }) => {
  await abrir(page);
  await entrar(nvda);
  const { teclas, escribir } = oido(page, nvda);
  await page.getByRole('button', { name: 'Con Piezas', exact: true }).click();
  const nombre = await teclas('Tab');
  expect(nombre).toMatch(/Nombre, edición, requerido/);
  expect(nombre).not.toMatch(/inválida/);
  await escribir('Ana');
  const ciudad = await teclas('Tab');
  expect(ciudad).toMatch(/Ciudad, cuadro combinado, contraído, requerido/);
  expect(ciudad).not.toMatch(/inválida/);
  expect(await escribir('co')).toMatch(/2 opciones/);
  const colima = await teclas('ArrowDown');
  expect(colima).toMatch(/Colima.*1 de 2/);
  expect(colima).not.toMatch(/sin seleccionar/);
  expect(await teclas('Enter')).toMatch(/contraído.*Colima/);
  expect(await teclas('Tab')).toMatch(/Horario, agrupación, requerido.*Mañana, botón de opción, sin marcar, 1 de 3/);
  expect(await teclas('ArrowDown')).toMatch(/Tarde, botón de opción, marcado, 2 de 3/);
  expect(await teclas('Tab')).toMatch(/Con vela, conmutador, desactivado/);
  expect(await teclas('Space')).toMatch(/(?<!des)activado/);
  expect(await teclas('Tab')).toMatch(/Revisar pedido, botón/);
  expect(await teclas('Enter')).toMatch(/Confirmas tu pedido\?, diálogo, .*Ana ?, para Colima ?, por la tarde ?, con vela.*Confirmar/);
  expect(await teclas('Enter')).toMatch(/Pedido confirmado/);
  await expect(page.getByText('¡Pedido hecho!')).toBeVisible();
});

test('menú, diálogo y pestañas', async ({ page, nvda }) => {
  await abrir(page);
  await entrar(nvda);
  const { teclas, llegar } = oido(page, nvda);
  expect(await llegar(pieza(page, 'Menu').locator('.pz-menu'))).toMatch(/Acciones, botón.*contraído/);
  expect(await teclas('Enter')).toMatch(/Duplicar, 1 de 4/);
  expect(await teclas('ArrowDown')).toMatch(/Descargar, 2 de 4/);
  expect(await teclas('ArrowDown')).toMatch(/Compartir, no disponible, 3 de 4/);
  expect(await teclas('Escape')).toMatch(/Acciones, botón.*contraído/);
  // En Firefox a veces se oía «expandido»: una sola vez no basta para saberlo.
  await page.evaluate(() => { for (const t of ['keydown', 'focusin', 'focusout', 'click']) addEventListener(t, (e) => { const l = ((window as any).ev ??= []); l.push([Math.round(e.timeStamp), t, (e as KeyboardEvent).key, (e.target as Element).textContent?.slice(0, 9), document.querySelector('.pz-menu__boton')!.ariaExpanded].join(' ')); }, true); });
  for (let i = 0; i < 9; i++) {
    for (const t of ['Enter', 'Escape']) {
      await teclas(t);
      console.log('   ', await page.evaluate(() => { const w = window as any; const l = w.ev; w.ev = []; return [...(l ?? []), 'menu ' + document.querySelectorAll('[role=menu]').length, 'foco ' + document.activeElement?.textContent?.slice(0, 9)].join(' | '); }));
    }
  }
  await llegar(pieza(page, 'Dialogo').getByRole('button'));
  expect(await teclas('Enter')).toMatch(/Eliminar el pedido 482\?, diálogo, No se puede deshacer.*Conservar/);
  expect(await teclas('Escape')).toMatch(/Eliminar pedido, botón/);
  expect(await llegar(pieza(page, 'Pestanas').getByRole('tablist'))).toMatch(/Contenido, pestaña, seleccionado, 1 de 3/);
  expect(await teclas('ArrowRight')).toMatch(/Envío, pestaña, seleccionado, 2 de 3/);
  expect(await teclas('Tab')).toMatch(/Envío, página de propiedades, Sale por la tarde/);
});

test.skip('avisos, campo, interruptor y botón', async ({ page, nvda }) => {
  await abrir(page);
  await entrar(nvda);
  const { teclas, llegar } = oido(page, nvda);
  await llegar(pieza(page, 'Avisos').getByRole('button').first());
  expect(await teclas('Enter')).toMatch(/Cambios guardados/);
  await llegar(pieza(page, 'Avisos').getByRole('button', { name: 'Avisar un error' }));
  expect(await teclas('Enter')).toMatch(/No se pudo guardar/);
  expect(await llegar(pieza(page, 'Campo').getByRole('textbox'))).toMatch(/Correo, edición, .*inválida.*Solo para avisarte de tu pedido\. Falta lo que va después de la arroba/);
  expect(await llegar(pieza(page, 'Interruptor').getByRole('switch'))).toMatch(/Recibir avisos, conmutador, activado.*Llegan una vez al día/);
  expect(await teclas('Space')).toMatch(/desactivado/);
  expect(await llegar(pieza(page, 'Boton').getByRole('button', { name: /Guardar/ }))).toMatch(/Guardar, botón/);
  expect(await teclas('Enter')).toMatch(/Trabajando/);
});

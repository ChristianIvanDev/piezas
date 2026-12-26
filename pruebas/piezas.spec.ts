import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { abrir } from './comun.ts';

const pieza = (page: Page, nombre: string) => page.getByRole('article', { name: nombre, exact: true });
const teclas = async (page: Page, ...k: string[]) => { for (const x of k) await page.keyboard.press(x); };
// Safari en Mac salta los botones con Tab si no se activa en sus ajustes; Alt+Tab siempre los recorre.
const tab = (browserName: string) => (browserName === 'webkit' ? 'Alt+Tab' : 'Tab');

test.beforeEach(({ page }) => abrir(page));

test.describe('Combo', () => {
  test('filtra sin acentos, dice cuántas quedan y elige con el teclado', async ({ page }) => {
    const c = pieza(page, 'Combo').getByRole('combobox', { name: 'Ciudad' });
    await expect(c).toHaveAccessibleDescription('Puedes escribir sin acentos.');
    await c.focus();
    await expect(c).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.type('mer');
    await expect(c).toHaveAttribute('aria-expanded', 'true');
    await expect(pieza(page, 'Combo').getByRole('status')).toHaveText('1 opción');
    await expect(c).not.toHaveAttribute('aria-activedescendant');
    await page.keyboard.press('ArrowDown');
    const activa = await c.getAttribute('aria-activedescendant');
    await expect(page.locator(`[id="${activa}"]`)).toHaveText('Mérida');
    await expect(c).toBeFocused();
    await expect(page.getByRole('option', { selected: true })).toHaveText('Mérida');
    await page.keyboard.press('Enter');
    await expect(c).toHaveValue('Mérida');
    await expect(c).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('option', { selected: true })).toHaveText('Mérida');
    await expect(page.locator('[data-elegida]')).toHaveText('Mérida');
  });
  test('las flechas dan la vuelta y Alt abre sin elegir', async ({ page }) => {
    const c = pieza(page, 'Combo').getByRole('combobox');
    await c.focus();
    await page.keyboard.press('Alt+ArrowDown');
    await expect(page.getByRole('listbox')).toBeVisible();
    await expect(page.locator('[data-actual]')).toHaveCount(0);
    await page.keyboard.press('ArrowUp');
    await expect(page.locator('[data-actual]')).toHaveText('Zapopan');
    await expect(page.locator('[data-actual]')).toBeInViewport();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('[data-actual]')).toHaveText('Ciudad de México');
    await page.keyboard.press('Alt+ArrowUp');
    await expect(page.getByRole('listbox')).toHaveCount(0);
  });
  test('Esc cierra primero y borra después', async ({ page }) => {
    const c = pieza(page, 'Combo').getByRole('combobox');
    await c.click();
    await page.getByRole('option', { name: 'Tepic' }).click();
    await expect(c).toBeFocused();
    await expect(c).toHaveValue('Tepic');
    await teclas(page, 'ArrowDown', 'Escape');
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(c).toHaveValue('Tepic');
    await page.keyboard.press('Escape');
    await expect(c).toHaveValue('');
  });
  test('al salir acepta lo completo, borra lo vacío y regresa lo inventado', async ({ page }) => {
    const c = pieza(page, 'Combo').getByRole('combobox');
    await c.fill('leon');
    await c.blur();
    await expect(c).toHaveValue('León');
    await c.fill('Atlántida');
    await expect(pieza(page, 'Combo').getByRole('status')).toHaveText('Ninguna opción coincide');
    await expect(c).toHaveAttribute('aria-expanded', 'false');
    await c.blur();
    await expect(c).toHaveValue('León');
    await c.fill('');
    await c.blur();
    await expect(c).toHaveValue('');
  });
});

test.describe('Menu', () => {
  test('abre, recorre, salta por letras y devuelve el foco', async ({ page }) => {
    const b = pieza(page, 'Menu').getByRole('button', { name: 'Acciones' });
    const m = (n: string) => page.getByRole('menuitem', { name: n });
    await b.focus();
    await page.keyboard.press('Enter');
    await expect(b).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('menu', { name: 'Acciones' })).toBeVisible();
    await expect(m('Duplicar')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(m('Eliminar')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(m('Duplicar')).toBeFocused();
    await page.keyboard.press('End');
    await expect(m('Eliminar')).toBeFocused();
    await page.keyboard.press('Home');
    await page.keyboard.press('c');
    await expect(m('Compartir')).toBeFocused();
    await b.evaluate((e) => e.addEventListener('focus', () => { e.dataset.alEnfocar = e.ariaExpanded!; }, { once: true }));
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(b).toBeFocused();
    await expect(b).toHaveAttribute('data-al-enfocar', 'false');
    await page.keyboard.press('ArrowUp');
    await expect(m('Eliminar')).toBeFocused();
  });
  test('lo no disponible se puede leer, pero no hace nada', async ({ page }) => {
    await pieza(page, 'Menu').getByRole('button').click();
    const c = page.getByRole('menuitem', { name: 'Compartir' });
    await expect(c).toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('c');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menu')).toBeVisible();
    await expect(page.locator('.pz-aviso')).toHaveCount(0);
    await page.keyboard.press('Home');
    await page.keyboard.press('Enter');
    await expect(page.locator('.pz-aviso')).toHaveText('Pedido duplicado');
    await expect(pieza(page, 'Menu').getByRole('button')).toBeFocused();
  });
  test('Tab y el clic afuera lo cierran', async ({ page, browserName }) => {
    const b = pieza(page, 'Menu').getByRole('button');
    await b.click();
    await page.keyboard.press(tab(browserName));
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(pieza(page, 'Menu').locator('summary')).toBeFocused();
    await b.click();
    await page.getByRole('heading', { name: 'Las nueve piezas' }).click();
    await expect(page.getByRole('menu')).toHaveCount(0);
  });
});

test('Dialogo: encierra el foco, cierra con Esc y lo regresa', async ({ page, browserName }) => {
  const b = pieza(page, 'Dialogo').getByRole('button', { name: 'Eliminar pedido' });
  await b.focus();
  await page.keyboard.press('Enter');
  const d = page.getByRole('dialog', { name: '¿Eliminar el pedido 482?' });
  await expect(d).toBeVisible();
  await expect(d.getByRole('button', { name: 'Conservar' })).toBeFocused();
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press(tab(browserName));
    expect(await page.evaluate(() => { const a = document.activeElement!; return a === document.body || !!a.closest('dialog'); })).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(d).toBeHidden();
  await expect(b).toBeFocused();
  await b.click();
  await d.getByRole('button', { name: 'Cerrar' }).click();
  await expect(d).toBeHidden();
  await b.click();
  // Empezar o soltar adentro no cierra; un clic completo afuera, sí.
  await d.getByRole('heading').hover();
  await page.mouse.down();
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await expect(d).toBeVisible();
  await page.mouse.down();
  await d.getByRole('heading').hover();
  await page.mouse.up();
  await expect(d).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(d).toBeHidden();
});

test('Pestanas: una sola parada de Tab y flechas entre ellas', async ({ page, browserName }) => {
  const p = pieza(page, 'Pestanas');
  const t = (n: string) => p.getByRole('tab', { name: n });
  await t('Contenido').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(t('Pago')).toBeFocused();
  await expect(t('Pago')).toHaveAttribute('aria-selected', 'true');
  await expect(p.getByRole('tabpanel', { name: 'Pago' })).toHaveText('Pagado en tienda.');
  await expect(p.getByRole('tabpanel')).toHaveCount(1);
  await page.keyboard.press('ArrowRight');
  await expect(t('Contenido')).toBeFocused();
  await page.keyboard.press('End');
  await expect(t('Pago')).toBeFocused();
  await page.keyboard.press('Home');
  await page.keyboard.press(tab(browserName));
  await expect(p.getByRole('tabpanel')).toBeFocused();
  await expect(p.locator('[role=tab][tabindex="0"]')).toHaveCount(1);
});

test('Avisos: se anuncian sin mover el foco; los errores esperan', async ({ page }) => {
  await page.clock.install();
  await page.reload();
  const b = pieza(page, 'Avisos').getByRole('button', { name: 'Avisar', exact: true });
  const aviso = page.locator('.pz-aviso');
  await b.focus();
  await page.keyboard.press('Enter');
  await expect(b).toBeFocused();
  await expect(page.getByRole('status').filter({ hasText: 'Cambios guardados' })).toBeAttached();
  await expect(aviso).toHaveCount(1);
  await page.clock.runFor(5000);
  await expect(aviso).toHaveCount(1);
  await aviso.getByRole('button').focus();
  await page.clock.runFor(60_000);
  await expect(aviso).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(aviso).toHaveCount(0);
  await expect(b).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(aviso).toHaveCount(1);
  await page.clock.runFor(8000);
  await expect(aviso).toHaveCount(0);
  await pieza(page, 'Avisos').getByRole('button', { name: 'Avisar un error' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'No se pudo guardar' })).toBeAttached();
  await page.clock.runFor(120_000);
  await expect(aviso).toHaveText('No se pudo guardarReintentar');
  await aviso.getByRole('button', { name: 'Reintentar' }).click();
  await expect(aviso).toHaveText('Cambios guardados');
});

test('Opciones, Campo e Interruptor dicen su estado', async ({ page }) => {
  const o = pieza(page, 'Opciones').getByRole('radiogroup', { name: 'Entrega' });
  await o.getByRole('radio', { name: 'En tienda' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(o.getByRole('radio', { name: 'A domicilio' })).toBeChecked();
  await expect(o.getByRole('radio', { name: 'Punto de entrega' })).toBeDisabled();
  const c = pieza(page, 'Campo').getByRole('textbox', { name: 'Correo' });
  await expect(c).toHaveAttribute('aria-invalid', 'true');
  await expect(c).toHaveAccessibleDescription('Solo para avisarte de tu pedido. Falta lo que va después de la arroba.');
  await c.fill('ana@example.com');
  await expect(c).toHaveAttribute('aria-invalid', 'false');
  await expect(c).toHaveAccessibleDescription('Solo para avisarte de tu pedido.');
  const i = pieza(page, 'Interruptor').getByRole('switch', { name: 'Recibir avisos' });
  await expect(i).toBeChecked();
  await i.focus();
  await page.keyboard.press('Space');
  await expect(i).not.toBeChecked();
  await expect(i).toHaveAccessibleDescription('Llegan una vez al día.');
});

test('Boton: mientras trabaja conserva el foco y no repite', async ({ page }) => {
  await page.clock.install();
  await page.reload();
  const b = pieza(page, 'Boton').getByRole('button', { name: /Guardar/ });
  await b.focus();
  await page.keyboard.press('Enter');
  await expect(b).toHaveAttribute('aria-disabled', 'true');
  await expect(b).toHaveAccessibleName('Guardar');
  await expect(b).toBeFocused();
  await page.clock.runFor(2000);
  await page.keyboard.press('Enter');
  const estado = pieza(page, 'Boton').getByRole('status');
  await expect(estado).toHaveText('Trabajando');
  await page.clock.runFor(600);
  await expect(estado).toHaveText('');
  await expect(b).not.toHaveAttribute('aria-disabled', 'true');
  await expect(b).toBeFocused();
  await page.clock.runFor(2500);
  await page.waitForTimeout(300); // Tiempo real para que un segundo aviso alcance a dibujarse.
  expect(await page.locator('.pz-aviso').count()).toBe(1); // Si el segundo Enter contara, habría dos.
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`sin fallas de axe, con todo abierto (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const revisar = async (que: string) => expect((await new AxeBuilder({ page }).exclude('.viejo').analyze()).violations.map((v) => `${que}: ${v.id} ${v.nodes[0]?.html.slice(0, 160)}`)).toEqual([]);
    await page.getByRole('button', { name: 'Con Piezas', exact: true }).click();
    await revisar('cerrado');
    await pieza(page, 'Combo').getByRole('combobox').focus();
    await page.keyboard.press('ArrowDown');
    await revisar('combo');
    await pieza(page, 'Menu').getByRole('button').click();
    await revisar('menú');
    await page.keyboard.press('Escape');
    await pieza(page, 'Avisos').getByRole('button', { name: 'Avisar un error' }).click();
    await revisar('avisos');
    await pieza(page, 'Boton').getByRole('button', { name: 'Guardar' }).click();
    await pieza(page, 'Dialogo').getByRole('button', { name: 'Eliminar pedido' }).click();
    await revisar('diálogo');
  });
}

test('lo que se toca mide al menos 44 píxeles', async ({ page }) => {
  await pieza(page, 'Menu').getByRole('button').click();
  const chicos = await page.evaluate(() => [...document.querySelectorAll('.catalogo button, .catalogo .pz-opcion, .catalogo .pz-entrada, .catalogo .pz-fila')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.height < 43.9 || r.width < 43.9); }).map((e) => e.textContent));
  expect(chicos).toEqual([]);
});

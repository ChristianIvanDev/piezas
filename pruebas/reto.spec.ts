import { expect, test, type Page } from '@playwright/test';
import { abrir } from './comun.ts';

const area = (page: Page) => page.locator('.area');
const frases = (page: Page) => page.locator('.oido li');

test('pide aceptar el descargo antes de usarse', async ({ page }) => {
  await page.goto('./');
  const aviso = page.getByRole('dialog');
  await expect(aviso).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(aviso).toBeVisible();
  await aviso.getByRole('checkbox').check();
  await aviso.getByRole('button', { name: 'Acepto y continúo' }).click();
  await expect(aviso).toBeHidden();
  await page.reload();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('con teclado de verdad: el de siempre se atora y el de Piezas se termina', async ({ page, browserName, isMobile }) => {
  test.skip(isMobile);
  const fallas = await abrir(page);
  const k = page.keyboard;
  const Tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.getByRole('button', { name: 'El de siempre' }).click();
  await k.press(Tab);
  await k.type('Ana');
  await expect(page.getByText('Llevas 1 de 5.')).toBeVisible();
  await k.press(Tab);
  await expect(frases(page).last()).toHaveText('El foco salió del formulario.');
  await expect(area(page).locator(':focus')).toHaveCount(0);

  await page.getByRole('button', { name: 'Con Piezas', exact: true }).click();
  await k.press(Tab);
  await k.type('Ana');
  await k.press(Tab);
  await k.type('col');
  await k.press('ArrowDown');
  await expect(frases(page).last()).toHaveText('Colima, 1 de 1');
  await k.press('Enter');
  await k.press(Tab);
  await expect(frases(page).last()).toHaveText('Mañana, botón de opción, sin marcar, 1 de 3');
  await k.press('ArrowDown');
  await k.press(Tab);
  await k.press('Space');
  await expect(frases(page).last()).toHaveText('activado');
  await k.press(Tab);
  await k.press('Enter');
  await expect(page.getByRole('dialog', { name: '¿Confirmas tu pedido?' })).toContainText('Ana, para Colima, por la tarde, con vela');
  await k.press('Enter');
  await expect(page.getByText('¡Pedido hecho!')).toBeVisible();
  await expect(frases(page).filter({ hasText: 'Pedido confirmado' })).toHaveCount(1);
  await expect(area(page).getByRole('button', { name: 'Revisar pedido' })).toBeFocused();
  expect(fallas).toEqual([]);
});

test('con las teclas en pantalla se llega igual', async ({ page }) => {
  await abrir(page);
  const t = (n: string) => page.getByRole('group', { name: 'Teclas en pantalla' }).getByRole('button', { name: n, exact: true }).click();
  await t('Tab');
  await expect(area(page).getByPlaceholder('Nombre')).toBeFocused();
  await page.keyboard.type('Ana');
  await t('Tab');
  await expect(page.getByRole('button', { name: 'Ahora con Piezas' })).toBeFocused();
  await page.getByRole('button', { name: 'Ahora con Piezas' }).click();
  await t('Tab');
  await page.keyboard.type('Ana');
  await t('Tab');
  await t('Flecha abajo');
  await t('Flecha abajo');
  await t('Enter');
  await expect(area(page).getByRole('combobox')).toHaveValue('Colima');
  await t('Tab');
  await t('Flecha abajo');
  await expect(area(page).getByRole('radio', { name: 'Tarde' })).toBeChecked();
  await t('Tab');
  await t('Espacio');
  await t('Tab');
  await t('Atrás');
  await expect(area(page).getByRole('switch')).toBeFocused();
  await expect(page.getByText('Llevas 4 de 5.')).toBeVisible();
});

test('no deja usar el ratón ni el dedo', async ({ page }) => {
  await abrir(page);
  await area(page).getByText('Ciudad').click();
  await expect(page.locator('.viejo__opciones')).toHaveCount(0);
  await expect(page.getByText('Aquí no se vale tocar ni hacer clic.')).toBeVisible();
  await page.getByRole('button', { name: 'Con Piezas', exact: true }).click();
  const vela = area(page).getByRole('switch');
  await vela.click();
  await expect(vela).not.toBeChecked();
  await page.waitForTimeout(700);
  // Así llega Espacio desde NVDA en Chrome: un toque completo, pero sin aparato.
  await vela.dispatchEvent('pointerdown', { pointerId: -1, pointerType: '' });
  await vela.dispatchEvent('mousedown', { detail: 1 });
  await vela.dispatchEvent('click', { detail: 1 });
  await expect(vela).toBeChecked();
  await vela.click();
  await page.getByRole('button', { name: 'Permitir clics' }).click();
  await vela.click();
  await expect(vela).not.toBeChecked();
});

test('los errores se explican y el foco va al primero', async ({ page }) => {
  await abrir(page);
  await page.getByRole('button', { name: 'Con Piezas', exact: true }).click();
  await area(page).getByRole('button', { name: 'Revisar pedido' }).focus();
  await page.keyboard.press('Enter');
  const nombre = area(page).getByRole('textbox', { name: 'Nombre' });
  await expect(nombre).toBeFocused();
  await expect(nombre).toHaveAccessibleDescription('Escribe a nombre de quién va.');
  await expect(area(page).getByRole('radiogroup')).toHaveAccessibleDescription('Elige un horario.');
  await nombre.fill('Ana');
  await area(page).getByRole('button', { name: 'Revisar pedido' }).focus();
  await page.keyboard.press('Enter');
  await expect(area(page).getByRole('combobox')).toBeFocused();
});

test('apagar la pantalla esconde el formulario, no el foco', async ({ page }) => {
  await abrir(page);
  await page.getByRole('switch', { name: 'Apagar la pantalla' }).click();
  await expect(page.getByText('Pantalla apagada.')).toBeVisible();
  expect(await page.locator('.viejo').evaluate((e) => getComputedStyle(e).opacity)).toBe('0');
});

test('no se desborda ni manda nada a otros sitios', async ({ page }) => {
  const fuera: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith(new URL(page.url() === 'about:blank' ? r.url() : page.url()).origin)) fuera.push(r.url()); });
  await abrir(page);
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  expect(fuera).toEqual([]);
});

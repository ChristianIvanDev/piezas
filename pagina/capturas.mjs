// Uso: node pagina/capturas.mjs   Con la página servida en el puerto 4365. Escribe la foto del README y la vista previa.
import { chromium } from '@playwright/test';

const n = await chromium.launch({ channel: 'chrome' });
const abrir = async (width, height) => {
  const p = await (await n.newContext({ viewport: { width, height }, colorScheme: 'light', reducedMotion: 'reduce' })).newPage();
  await p.addInitScript(() => localStorage.setItem('piezas:descargo:v1', '2026-01-01'));
  await p.goto('http://127.0.0.1:4365/');
  await p.getByRole('button', { name: 'Con Piezas', exact: true }).click();
  await p.keyboard.press('Tab');
  await p.keyboard.type('Ana');
  await p.keyboard.press('Tab');
  await p.keyboard.type('co');
  await p.keyboard.press('ArrowDown');
  return p;
};
await Promise.all([
  abrir(1280, 846).then(async (p) => {
    await p.locator('#reto').evaluate((e) => scrollTo(0, e.offsetTop));
    await p.screenshot({ path: 'docs/demo.png' });
  }),
  abrir(1200, 630).then(async (p) => {
    await p.evaluate(() => {
      document.querySelectorAll('main, footer').forEach((e) => { e.style.display = 'none'; });
      document.querySelector('.portada').style.cssText = 'min-height:630px;padding:56px 44px';
      document.querySelector('h1').style.cssText = 'font-size:92px;margin:56px 0 28px';
      const e = document.querySelector('.entrada');
      e.style.cssText = 'font-size:34px';
      e.textContent = 'Haz el mismo pedido sin tocar el ratón y lee lo que diría un lector de pantalla.';
      scrollTo(0, 0);
    });
    await p.screenshot({ path: 'pagina/public/og.png' });
  }),
]);
await n.close();

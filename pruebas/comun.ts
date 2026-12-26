import { expect, type Page } from '@playwright/test';

export const abrir = async (page: Page) => {
  const fallas: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') fallas.push(m.text()); });
  page.on('pageerror', (e) => fallas.push(String(e)));
  await page.addInitScript(() => localStorage.setItem('piezas:descargo:v1', '2026-01-01'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  return fallas;
};

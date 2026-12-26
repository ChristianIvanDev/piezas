import { withGuidepup } from '@guidepup/playwright';
import { defineConfig, devices } from '@playwright/test';

// NVDA toma el teclado y la voz de la computadora: estas pruebas están hechas para correr en GitHub.
export default withGuidepup(defineConfig({
  testDir: 'pruebas',
  testMatch: '*.nvda.ts',
  timeout: 240_000,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4365/' },
  webServer: { command: 'npx http-server pagina/dist -a 127.0.0.1 -p 4365 -c-1 -s', url: 'http://127.0.0.1:4365/' },
  projects: [
    { name: 'chrome', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  ],
}));

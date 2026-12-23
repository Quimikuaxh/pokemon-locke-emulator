import { defineConfig, devices } from '@playwright/test';

// E2E sobre la web tal cual está en docs/, siempre en modo prueba (e2e/apoyo.js) y con un juego propio.
const PUERTO = Number(process.env.E2E_PORT ?? 4491);
const movil = /movil\.spec\.js/;

export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: `http://127.0.0.1:${PUERTO}`, locale: 'es-ES', timezoneId: 'Europe/Madrid', trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: movil },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: movil },
    { name: 'movil', use: { ...devices['Pixel 5'], viewport: { width: 360, height: 740 } }, testMatch: movil }
  ],
  webServer: { command: `python3 -m http.server ${PUERTO} --bind 127.0.0.1 -d docs`, url: `http://127.0.0.1:${PUERTO}/`, reuseExistingServer: false, stdout: 'ignore', stderr: 'ignore' }
});

import { defineConfig, devices } from '@playwright/test'

const PORTA = 4181

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORTA}`,
    trace: 'retain-on-failure',
    // Sem isto, o Linux recebe as notificações dos testes e às vezes as fecha antes da conferência
    launchOptions: { env: { ...process.env, DBUS_SESSION_BUS_ADDRESS: 'disabled:' } },
  },
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORTA} --strictPort`,
    url: `http://localhost:${PORTA}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chromium' }, testIgnore: /toque\.spec\.js/ },
    { name: 'android', use: { ...devices['Pixel 7'] }, testMatch: /toque\.spec\.js/ },
    { name: 'iphone', use: { ...devices['iPhone 14'] }, testMatch: /toque\.spec\.js/ },
  ],
})

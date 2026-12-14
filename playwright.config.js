import { defineConfig } from '@playwright/test'

const port = Number(process.env.PORT ?? 19327)
const baseURL = 'http://127.0.0.1:' + port + '/site-carro-app/'

export default defineConfig({
  testDir: './tests/e2e',
  workers: process.env.CI ? 2 : 3,
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL,
    launchOptions: { args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node tests/serve.js',
    url: baseURL,
    reuseExistingServer: false,
    env: { PORT: String(port) },
  },
})

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({ testDir: './e2e', use: { baseURL: 'http://localhost:4173', ...devices['iPhone 13'] }, webServer: { command: 'npm run preview -- --host 0.0.0.0 --port 4173', port: 4173, reuseExistingServer: true } });

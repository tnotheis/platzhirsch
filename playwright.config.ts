import { randomUUID } from 'node:crypto';
import { defineConfig } from '@playwright/test';

const origin = 'http://127.0.0.1:3100';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.e2e.ts',
  workers: 1,
  use: { baseURL: origin },
  webServer: {
    command: 'npm run dev -- --hostname 127.0.0.1 --port 3100',
    url: origin,
    env: {
      OFFICE_TEST_ACCOUNTS: '1',
      OFFICE_SESSION_SECRET: randomUUID(),
      OFFICE_ANNA_PASSWORD: 'anna-test',
      OFFICE_BEN_PASSWORD: 'ben-test',
    },
  },
});

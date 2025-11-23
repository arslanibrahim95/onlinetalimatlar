import { test as base } from '@playwright/test';

export interface TestFixtures {
  baseAppUrl: string;
}

export const test = base.extend<TestFixtures>({
  baseAppUrl: async ({ baseURL }, use) => {
    const url = baseURL || process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000';
    await use(url);
  },
});

export const expect = test.expect;

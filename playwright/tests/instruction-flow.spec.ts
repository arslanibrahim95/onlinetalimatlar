import { v4 as uuid } from 'uuid';
import { expect, test } from '../fixtures';

const STEP_TIMEOUT = { timeout: 20000 };

test.describe.configure({ mode: 'serial' });

test.describe('Instruction end-to-end flow', () => {
  test('create, view reader, verify navigation', async ({ page, baseAppUrl }) => {
    const uniqueCode = `AUTO-${uuid().slice(0, 6)}`.toUpperCase();
    await page.goto(`${baseAppUrl}/dashboard/instructions/new`, STEP_TIMEOUT);

    await page.fill('input[name="code"]', uniqueCode);
    await page.fill('input[name="title"]', 'Playwright Talimatı');
    await page.fill('textarea[name="rawContent"]', 'GENEL BİLGİ\n\nBASAMAKLAR:\n\n1. Adım\n2. Adım');

    await page.getByRole('button', { name: /Talimatı Kaydet/i }).click();
    await page.waitForTimeout(2000);
    await page.goto(`${baseAppUrl}/dashboard/instructions`, STEP_TIMEOUT);
    await expect(page.getByText(uniqueCode).first()).toBeVisible();
    await page.getByText(uniqueCode).first().click();

    await expect(page.getByText('Okudum ve Anladım', { exact: false })).toBeVisible();
    await expect(page.getByText('1. Adım', { exact: false })).toBeVisible();

    await page.getByRole('button', { name: /Önceki Bölüm/ }).isDisabled();
    await expect(page.getByRole('button', { name: /Sonraki Bölüm/ })).toBeVisible();
  });
});

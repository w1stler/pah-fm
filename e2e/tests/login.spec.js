const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/login-page');

test.describe('driver login contract', () => {
  test('logs in and lands on add-drive form', async ({ page }) => {
    await new LoginPage(page).login();

    await expect(page).toHaveURL(/\/drive$/);
    await expect(page.getByRole('heading', { name: 'Add new drive' })).toBeVisible();
  });
});

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/login-page');
const { blockUnexpectedDriveWrites } = require('../support/drive-api');

test.describe('driver login contract', () => {
  test.beforeEach(async ({ page }) => {
    await blockUnexpectedDriveWrites(page);
  });

  test('shows the login form for guests', async ({ page }) => {
    const login = new LoginPage(page);

    await login.goto();

    await expect(login.username).toBeVisible();
    await expect(login.password).toBeVisible();
    await expect(login.submitButton).toBeVisible();
  });

  test('logs in and lands on add-drive form', async ({ page }) => {
    await new LoginPage(page).login();

    await expect(page).toHaveURL(/\/drive$/);
    await expect(page.getByRole('heading', { name: 'Add new drive' })).toBeVisible();
  });
});

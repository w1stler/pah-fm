const { test, expect } = require('@playwright/test');
const { DriveFormPage } = require('../pages/drive-form-page');
const { LoginPage } = require('../pages/login-page');
const { blockUnexpectedDriveWrites } = require('../support/drive-api');

test.describe('add-drive mileage validation contract', () => {
  test.beforeEach(async ({ page }) => {
    await blockUnexpectedDriveWrites(page);
    await new LoginPage(page).login();
  });

  test('shows current Vue mileage validation copy for lower ending mileage', async ({ page }) => {
    const form = new DriveFormPage(page);
    await form.goto();

    await form.fillMileage(150, 100);
    await form.submitButton.click();

    await expect(page.getByText('Start mileage is incorrect')).toBeVisible();
    await expect(page.getByText('End mileage is incorrect')).toBeVisible();
  });

  test('shows current Vue mileage validation copy for equal mileage', async ({ page }) => {
    const form = new DriveFormPage(page);
    await form.goto();

    await form.fillMileage(100, 100);
    await form.submitButton.click();

    await expect(page.getByText('Start mileage is incorrect')).toBeVisible();
    await expect(page.getByText('End mileage is incorrect')).toBeVisible();
  });
});

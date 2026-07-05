const { test } = require('@playwright/test');
const { DriveFormPage } = require('../pages/drive-form-page');
const { LoginPage } = require('../pages/login-page');
const { blockUnexpectedDriveWrites } = require('../support/drive-api');

test.describe('add-drive distance contract', () => {
  test.beforeEach(async ({ page }) => {
    await blockUnexpectedDriveWrites(page);
    await new LoginPage(page).login();
  });

  test('updates distance from ending mileage minus starting mileage', async ({ page }) => {
    const form = new DriveFormPage(page);
    await form.goto();

    await form.expectDistance(0);

    await form.fillMileage(100, 150);
    await form.expectDistance(50);

    await form.fillMileage(150, 100);
    await form.expectDistance(0);

    await form.fillMileage(100, 100);
    await form.expectDistance(0);
  });

  test('keeps distance controls reachable in the active viewport', async ({ page }) => {
    const form = new DriveFormPage(page);
    await form.goto();

    await form.fillMileage(100, 150);
    await form.expectDistance(50);
    await form.expectMileageFieldsReachable();
  });
});

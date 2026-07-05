const { test } = require('@playwright/test');
const { DrivesListPage } = require('../pages/drives-list-page');
const { LoginPage } = require('../pages/login-page');
const { blockUnexpectedDriveWrites } = require('../support/drive-api');

test.describe('previous drives contract', () => {
  test.beforeEach(async ({ page }) => {
    await blockUnexpectedDriveWrites(page);
    await new LoginPage(page).login();
  });

  test('opens previous drives list or empty state', async ({ page }) => {
    const drives = new DrivesListPage(page);

    await drives.goto();
    await drives.expectCurrentStateVisible();
    await drives.expectFirstCardExpandableWhenPresent();
  });
});

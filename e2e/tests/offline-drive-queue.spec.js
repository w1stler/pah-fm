const { test } = require('@playwright/test');
const { DriveFormPage } = require('../pages/drive-form-page');
const { DrivesListPage } = require('../pages/drives-list-page');
const { LoginPage } = require('../pages/login-page');

const setBrowserOffline = async (page, context, isOffline) => {
  await context.setOffline(isOffline);
  await page.evaluate((offline) => {
    window.dispatchEvent(new Event(offline ? 'offline' : 'online'));
  }, isOffline);
};

test.describe('offline drive queue contract', () => {
  test.beforeEach(async ({ page, context }) => {
    await setBrowserOffline(page, context, false);
    await new LoginPage(page).login();
  });

  test.afterEach(async ({ page, context }) => {
    await setBrowserOffline(page, context, false).catch(() => {});
  });

  test('queues an unverified drive when connection is lost before confirmation', async ({ page, context }) => {
    const suffix = Date.now().toString(36);
    const form = new DriveFormPage(page);
    const drives = new DrivesListPage(page);

    await drives.goto();
    await form.goto();
    const drive = await form.fillRequiredFields({
      startLocation: `Offline E2E start ${suffix}`,
      startMileage: 2000,
      endLocation: `Offline E2E end ${suffix}`,
      endMileage: 2033,
      description: `Offline E2E queued drive ${suffix}`,
    });
    await form.expectDistance(33);

    await setBrowserOffline(page, context, true);
    await form.submitForVerification();
    await form.skipVerification();
    await form.expectOfflineSubmissionSuccess();

    await drives.gotoClientSide();
    await drives.expectUnsyncedDrive(drive);
  });
});

const { test, expect } = require('@playwright/test');
const { DriveFormPage } = require('../pages/drive-form-page');
const { DrivesListPage } = require('../pages/drives-list-page');
const { LoginPage } = require('../pages/login-page');
const {
  expectDrivePayload,
  isDriveSubmissionRequest,
  normalizePayloadValue,
  stubDriveSubmissionSuccess,
} = require('../support/drive-api');
const { setBrowserOffline } = require('../support/network');

test.describe('offline drive reconnect contract', () => {
  test.beforeEach(async ({ page, context }) => {
    await setBrowserOffline(page, context, false);
    await stubDriveSubmissionSuccess(page);
    await new LoginPage(page).login();
  });

  test.afterEach(async ({ page, context }) => {
    await setBrowserOffline(page, context, false).catch(() => {});
  });

  test('syncs a queued unverified drive after connection is restored', async ({ page, context }) => {
    const suffix = Date.now().toString(36);
    const form = new DriveFormPage(page);
    const drives = new DrivesListPage(page);

    await drives.goto();
    await form.goto();
    const drive = await form.fillRequiredFields({
      startLocation: `Reconnect E2E start ${suffix}`,
      startMileage: 3000,
      endLocation: `Reconnect E2E end ${suffix}`,
      endMileage: 3042,
      description: `Reconnect E2E queued drive ${suffix}`,
    });
    await form.expectDistance(42);

    await setBrowserOffline(page, context, true);
    await form.submitForVerification();
    await form.skipVerification();
    await form.expectOfflineSubmissionSuccess();

    await drives.gotoClientSide();
    await drives.expectUnsyncedDrive(drive);

    const driveSubmission = page.waitForRequest(isDriveSubmissionRequest);
    await setBrowserOffline(page, context, false);

    const request = await driveSubmission;
    const payload = request.postDataJSON();

    expectDrivePayload(payload, drive);
    expect(normalizePayloadValue(payload, 'isVerified', 'is_verified')).toBe(false);
    await drives.expectUnsyncedDriveGone(drive);
  });
});

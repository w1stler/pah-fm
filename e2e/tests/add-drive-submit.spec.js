const { test, expect } = require('@playwright/test');
const { DriveFormPage } = require('../pages/drive-form-page');
const { LoginPage } = require('../pages/login-page');
const {
  expectDrivePayload,
  isDriveSubmissionRequest,
  normalizePayloadValue,
  stubDriveSubmissionSuccess,
} = require('../support/drive-api');

test.describe('add-drive submit contract', () => {
  test.beforeEach(async ({ page }) => {
    await stubDriveSubmissionSuccess(page);
    await new LoginPage(page).login();
  });

  test('submits a complete unverified drive through confirmation', async ({ page }) => {
    const form = new DriveFormPage(page);
    await form.goto();

    const drive = await form.fillRequiredFields();
    await form.expectDistance(25);
    await form.submitForVerification();

    const driveSubmission = page.waitForRequest(isDriveSubmissionRequest);
    await form.skipVerification();
    await form.expectUnverifiedSubmissionSuccess();

    const request = await driveSubmission;
    const payload = request.postDataJSON();

    expectDrivePayload(payload, drive);
    expect(normalizePayloadValue(payload, 'isVerified', 'is_verified')).toBe(false);
  });
});

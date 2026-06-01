const { test, expect } = require('@playwright/test');
const { DriveFormPage } = require('../pages/drive-form-page');
const { LoginPage } = require('../pages/login-page');

const driveEndpointPattern = /\/drives\/?$/;

const normalizePayloadValue = (payload, camelCaseKey, snakeCaseKey) => (
  payload[camelCaseKey] ?? payload[snakeCaseKey]
);

const isDriveSubmissionRequest = request => (
  request.method() === 'POST' && driveEndpointPattern.test(new URL(request.url()).pathname)
);

const stubDriveSubmissionSuccess = async (page) => {
  await page.route(driveEndpointPattern, async (route) => {
    if (route.request().method() !== 'POST') {
      await route.continue();
      return;
    }

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, content-type',
      },
      body: '{}',
    });
  });
};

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

    expect(normalizePayloadValue(payload, 'startLocation', 'start_location'))
      .toBe(drive.startLocation);
    expect(normalizePayloadValue(payload, 'endLocation', 'end_location'))
      .toBe(drive.endLocation);
    expect(Number(normalizePayloadValue(payload, 'startMileage', 'start_mileage')))
      .toBe(drive.startMileage);
    expect(Number(normalizePayloadValue(payload, 'endMileage', 'end_mileage')))
      .toBe(drive.endMileage);
    expect(normalizePayloadValue(payload, 'isVerified', 'is_verified')).toBe(false);
  });
});

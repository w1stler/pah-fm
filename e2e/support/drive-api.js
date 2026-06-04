const { expect } = require('@playwright/test');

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

const expectDrivePayload = (payload, drive) => {
  expect(normalizePayloadValue(payload, 'startLocation', 'start_location'))
    .toBe(drive.startLocation);
  expect(normalizePayloadValue(payload, 'endLocation', 'end_location'))
    .toBe(drive.endLocation);
  expect(Number(normalizePayloadValue(payload, 'startMileage', 'start_mileage')))
    .toBe(drive.startMileage);
  expect(Number(normalizePayloadValue(payload, 'endMileage', 'end_mileage')))
    .toBe(drive.endMileage);
};

module.exports = {
  expectDrivePayload,
  isDriveSubmissionRequest,
  normalizePayloadValue,
  stubDriveSubmissionSuccess,
};

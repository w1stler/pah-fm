const { expect } = require('@playwright/test');
const { allowRealDriveWrites } = require('./config');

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

    if (allowRealDriveWrites()) {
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

const stubDriveSubmissionRetry = async (page) => {
  await page.route(driveEndpointPattern, async (route) => {
    if (route.request().method() !== 'POST') {
      await route.continue();
      return;
    }

    await route.fulfill({
      status: 503,
      contentType: 'application/json',
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, content-type',
      },
      body: '{}',
    });
  });
};

const blockUnexpectedDriveWrites = async (page) => {
  await page.route(driveEndpointPattern, async (route) => {
    if (route.request().method() !== 'POST' || allowRealDriveWrites()) {
      await route.continue();
      return;
    }

    throw new Error(
      'Unexpected real drive write blocked. Use stubDriveSubmissionSuccess() or set E2E_ALLOW_REAL_WRITES=true.'
    );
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
  blockUnexpectedDriveWrites,
  isDriveSubmissionRequest,
  normalizePayloadValue,
  stubDriveSubmissionRetry,
  stubDriveSubmissionSuccess,
};

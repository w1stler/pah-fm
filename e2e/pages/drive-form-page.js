const { expect } = require('@playwright/test');

class DriveFormPage {
  constructor(page) {
    this.page = page;
    this.date = this.field('drive-date', 'input[name="date"]');
    this.startLocation = this.field('drive-start-location', 'input[name="startLocation"]');
    this.startMileage = this.field('drive-start-mileage', 'input[name="startMileage"]');
    this.project = this.field('drive-project', '[name="project"]');
    this.car = this.field('drive-car', '[name="car"]');
    this.passenger = this.field('drive-passenger', '[name="passenger"]');
    this.description = this.field('drive-description', 'input[name="description"]');
    this.endLocation = this.field('drive-end-location', 'input[name="endLocation"]');
    this.endMileage = this.field('drive-end-mileage', 'input[name="endMileage"]');
    this.distance = page.getByTestId('drive-distance')
      .or(page.getByText(/^\d+ km traveled$/))
      .first();
    this.submitButton = page.getByTestId('form-submit')
      .or(page.getByRole('button', { name: /^submit$/i }))
      .first();
    this.verificationChecksum = page.getByTestId('verify-checksum')
      .or(page.locator('#driveHash'))
      .first();
    this.verificationSignature = page.getByTestId('verify-signature')
      .or(page.locator('input[name="signature"]'))
      .first();
    this.verifySkipButton = page.getByTestId('verify-skip')
      .or(page.getByTestId('form-skip'))
      .or(page.getByRole('button', { name: /^skip$/i }))
      .first();
  }

  field(testId, selector) {
    return this.page.getByTestId(testId)
      .or(this.page.locator(selector))
      .first();
  }

  async goto() {
    await this.page.goto('/drive');
    await expect(this.page.getByRole('heading', { name: 'Add new drive' })).toBeVisible();
  }

  async fillMileage(start, end) {
    await this.startMileage.fill(String(start));
    await this.endMileage.fill(String(end));
  }

  async fillRequiredFields({
    date,
    startLocation = 'E2E start location',
    startMileage = 1000,
    endLocation = 'E2E end location',
    endMileage = 1025,
    description = 'E2E contract drive',
  } = {}) {
    if (date) {
      await this.date.fill(date);
    }

    await this.startLocation.fill(startLocation);
    await this.fillMileage(startMileage, endMileage);
    await this.selectFirstOption(this.project);
    await this.selectFirstOption(this.car);
    await this.selectFirstOption(this.passenger);
    await this.description.fill(description);
    await this.endLocation.fill(endLocation);

    return {
      startLocation,
      startMileage,
      endLocation,
      endMileage,
      description,
    };
  }

  async selectFirstOption(control) {
    await control.scrollIntoViewIfNeeded();
    await expect(control).toBeVisible();
    await control.click();

    const option = this.page.locator('[role="option"], .vs__dropdown-option').first();
    await expect(option).toBeVisible();
    await option.click();
  }

  async expectDistance(distance) {
    await expect(this.distance).toHaveText(`${distance} km traveled`);
  }

  async submitForVerification() {
    await this.submitButton.click();
    await this.expectVerificationStep();
  }

  async expectVerificationStep() {
    await expect(this.page.getByText('Confirm drive')).toBeVisible();
    await expect(this.verificationChecksum).toBeVisible();
    await expect(this.verificationSignature).toBeVisible();
    await expect(this.verifySkipButton).toBeVisible();
  }

  async skipVerification() {
    await this.verifySkipButton.click();
  }

  async expectUnverifiedSubmissionSuccess() {
    await expect(this.page.getByText(/Drive was successfully added to database\.?/)).toBeVisible();
    await expect(this.page.getByText(
      'This drive was not verified, contact with a person from PAH responsible for drives to solve it.'
    )).toBeVisible();
  }

  async expectOfflineSubmissionSuccess() {
    await expect(this.page.getByText(
      'Drive will be added to database after restoring connection to the internet'
    )).toBeVisible();
    await expect(this.page.getByText(
      'This drive was not verified, contact with a person from PAH responsible for drives to solve it.'
    )).toBeVisible();
  }

  async expectMileageFieldsReachable() {
    await this.startMileage.scrollIntoViewIfNeeded();
    await expect(this.startMileage).toBeVisible();
    await this.endMileage.scrollIntoViewIfNeeded();
    await expect(this.endMileage).toBeVisible();
    await expect(this.distance).toBeVisible();
    await this.submitButton.scrollIntoViewIfNeeded();
    await expect(this.submitButton).toBeVisible();
  }
}

module.exports = { DriveFormPage };

const { expect } = require('@playwright/test');

class DriveFormPage {
  constructor(page) {
    this.page = page;
    this.date = page.getByTestId('drive-date');
    this.startLocation = page.getByTestId('drive-start-location');
    this.startMileage = page.getByTestId('drive-start-mileage');
    this.project = page.getByTestId('drive-project');
    this.car = page.getByTestId('drive-car');
    this.passenger = page.getByTestId('drive-passenger');
    this.description = page.getByTestId('drive-description');
    this.endLocation = page.getByTestId('drive-end-location');
    this.endMileage = page.getByTestId('drive-end-mileage');
    this.distance = page.getByTestId('drive-distance');
    this.submitButton = page.getByTestId('form-submit');
    this.verificationChecksum = page.getByTestId('verify-checksum');
    this.verificationSignature = page.getByTestId('verify-signature');
    this.verifySkipButton = page.getByTestId('verify-skip')
      .or(page.getByTestId('form-skip'))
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

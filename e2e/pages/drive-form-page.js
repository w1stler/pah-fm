const { expect } = require('@playwright/test');

class DriveFormPage {
  constructor(page) {
    this.page = page;
    this.startMileage = page.getByTestId('drive-start-mileage');
    this.endMileage = page.getByTestId('drive-end-mileage');
    this.distance = page.getByTestId('drive-distance');
    this.submitButton = page.getByTestId('form-submit');
  }

  async goto() {
    await this.page.goto('/drive');
    await expect(this.page.getByRole('heading', { name: 'Add new drive' })).toBeVisible();
  }

  async fillMileage(start, end) {
    await this.startMileage.fill(String(start));
    await this.endMileage.fill(String(end));
  }

  async expectDistance(distance) {
    await expect(this.distance).toHaveText(`${distance} km traveled`);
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

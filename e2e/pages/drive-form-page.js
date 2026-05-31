const { expect } = require('@playwright/test');

class DriveFormPage {
  constructor(page) {
    this.page = page;
    this.startMileage = page.locator('input[name="startMileage"]');
    this.endMileage = page.locator('input[name="endMileage"]');
    this.submitButton = page.getByRole('button', { name: 'Submit' });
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
    await expect(this.page.getByText(`${distance} km traveled`)).toBeVisible();
  }

  async expectMileageFieldsReachable() {
    await this.startMileage.scrollIntoViewIfNeeded();
    await expect(this.startMileage).toBeVisible();
    await this.endMileage.scrollIntoViewIfNeeded();
    await expect(this.endMileage).toBeVisible();
    await expect(this.page.getByText(/km traveled/)).toBeVisible();
    await this.submitButton.scrollIntoViewIfNeeded();
    await expect(this.submitButton).toBeVisible();
  }
}

module.exports = { DriveFormPage };

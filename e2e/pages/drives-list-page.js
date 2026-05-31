const { expect } = require('@playwright/test');

class DrivesListPage {
  constructor(page) {
    this.page = page;
    this.list = page.getByTestId('drives-list');
    this.emptyMessage = page.getByText('You have no drives stored in database');
    this.cards = page.getByTestId('drive-card');
    this.cardToggles = page.getByTestId('drive-card-toggle');
    this.cardDetails = page.getByTestId('drive-card-details');
  }

  async goto() {
    await this.page.goto('/drives');
    await expect(this.list).toBeVisible();
  }

  async expectCurrentStateVisible() {
    const cardCount = await this.cards.count();

    if (cardCount === 0) {
      await expect(this.emptyMessage).toBeVisible();

      return;
    }

    await expect(this.cards.first()).toBeVisible();
  }

  async expectFirstCardExpandableWhenPresent() {
    const cardCount = await this.cards.count();

    if (cardCount === 0) {
      return;
    }

    await this.cardToggles.first().scrollIntoViewIfNeeded();
    await expect(this.cardToggles.first()).toBeVisible();
    await this.cardToggles.first().click();
    await expect(this.cardDetails.first()).toBeVisible();
  }
}

module.exports = { DrivesListPage };

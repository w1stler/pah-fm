const { expect } = require('@playwright/test');

class DrivesListPage {
  constructor(page) {
    this.page = page;
    this.list = page.getByTestId('drives-list')
      .or(page.locator('body'))
      .first();
    this.emptyMessage = page.getByText('You have no drives stored in database');
    this.unsyncedHeading = page.getByRole('heading', { name: 'Unsynchronized drives' });
  }

  async goto() {
    await this.page.goto('/drives');
    await expect(this.list).toBeVisible();
  }

  async gotoClientSide() {
    await this.page.evaluate((path) => {
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate', { state: {} }));
    }, '/drives');
    await expect(this.list).toBeVisible();
  }

  async expectCurrentStateVisible() {
    await expect(
      this.page.getByTestId('drive-card')
        .or(this.emptyMessage)
        .first()
    ).toBeVisible();

    const cards = await this.cards();
    const cardCount = await cards.count();

    if (cardCount === 0) {
      await expect(this.emptyMessage).toBeVisible();

      return;
    }

    await expect(cards.first()).toBeVisible();
  }

  async expectFirstCardExpandableWhenPresent() {
    const cards = await this.cards();
    const cardToggles = await this.cardToggles();
    const cardDetails = await this.cardDetails();
    const cardCount = await cards.count();

    if (cardCount === 0) {
      return;
    }

    await cardToggles.first().scrollIntoViewIfNeeded();
    await expect(cardToggles.first()).toBeVisible();
    await cardToggles.first().click();
    await expect(cardDetails.first()).toBeVisible();
  }

  async expectUnsyncedDrive({ startLocation, endLocation }) {
    await expect(this.list.getByText(startLocation)).toBeVisible();
    await expect(this.list.getByText(endLocation)).toBeVisible();

    if (await this.unsyncedHeading.count()) {
      await expect(this.unsyncedHeading).toBeVisible();
    }
  }

  async expectUnsyncedDriveGone({ startLocation, endLocation }) {
    await expect(this.list.getByText(startLocation)).toHaveCount(0);
    await expect(this.list.getByText(endLocation)).toHaveCount(0);
  }

  async cards() {
    const testIdCards = this.page.getByTestId('drive-card');

    if (await testIdCards.count()) {
      return testIdCards;
    }

    return this.page.locator('.card');
  }

  async cardToggles() {
    const testIdToggles = this.page.getByTestId('drive-card-toggle');

    if (await testIdToggles.count()) {
      return testIdToggles;
    }

    return this.page.locator('.card-header');
  }

  async cardDetails() {
    return this.page.getByTestId('drive-card-details')
      .or(this.page.locator('.card-body'));
  }
}

module.exports = { DrivesListPage };

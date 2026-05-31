const { expect } = require('@playwright/test');

const defaultUsername = process.env.E2E_DRIVER_USERNAME || 'driver@codeforpoznan.pl';
const defaultPassword = process.env.E2E_DRIVER_PASSWORD || 'pass123';

class LoginPage {
  constructor(page) {
    this.page = page;
    this.username = page.locator('input[name="username"]');
    this.password = page.locator('input[name="password"]');
    this.submitButton = page.getByRole('button', { name: 'Login' });
  }

  async goto() {
    await this.page.goto('/login');
    await expect(this.page.getByRole('heading', { name: 'Login' })).toBeVisible();
  }

  async login({
    username = defaultUsername,
    password = defaultPassword,
  } = {}) {
    await this.goto();
    await this.username.fill(username);
    await this.password.fill(password);
    await Promise.all([
      this.page.waitForURL('**/drive'),
      this.submitButton.click(),
    ]);
  }
}

module.exports = { LoginPage };

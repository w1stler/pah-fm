const { expect } = require('@playwright/test');
const { getDriverCredentials } = require('../support/config');

class LoginPage {
  constructor(page) {
    this.page = page;
    this.username = page.getByTestId('login-username')
      .or(page.locator('input[name="username"]'))
      .first();
    this.password = page.getByTestId('login-password')
      .or(page.locator('input[name="password"]'))
      .first();
    this.submitButton = page.getByTestId('login-submit')
      .or(page.getByRole('button', { name: /^login$/i }))
      .first();
  }

  async goto() {
    await this.page.goto('/login');
    await expect(this.page.getByRole('heading', { name: 'Login' })).toBeVisible();
  }

  async login({
    username = getDriverCredentials().username,
    password = getDriverCredentials().password,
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

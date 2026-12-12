import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Página "My account" del cliente (/#/account). */
export class AccountPage extends BasePage {
  readonly titulo: Locator;

  constructor(page: Page) {
    super(page);
    this.titulo = page.getByRole('heading', { name: 'My account' });
  }

  async goto() {
    await this.page.goto('/#/account');
  }
}

import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { AccountPage } from './AccountPage';

/** Página de inicio de sesión de Toolshop with-bugs (rutas con #: /#/auth/login). */
export class LoginPage extends BasePage {
  readonly email: Locator;
  readonly password: Locator;
  readonly botonIngresar: Locator;

  constructor(page: Page) {
    super(page);
    this.email = page.getByTestId('email');
    this.password = page.getByTestId('password');
    this.botonIngresar = page.getByTestId('login-submit');
  }

  async goto() {
    await this.page.goto('/#/auth/login');
  }

  /**
   * Inicia sesión por el formulario y espera a llegar a "My account".
   * No se verifica el nombre en el menú: en with-bugs muestra "User Data not found" (bug).
   */
  async login(email: string, password: string) {
    await this.goto();
    await this.email.fill(email);
    await this.password.fill(password);
    await this.botonIngresar.click();
    await expect(this.page).toHaveURL(/#\/account/);
    await expect(new AccountPage(this.page).titulo).toBeVisible();
  }
}

import { expect, type Locator, type Page } from '@playwright/test';

/** Página de inicio de sesión de Toolshop (/auth/login). */
export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly botonIngresar: Locator;
  readonly menuUsuario: Locator;

  constructor(readonly page: Page) {
    this.email = page.getByTestId('email');
    this.password = page.getByTestId('password');
    this.botonIngresar = page.getByTestId('login-submit');
    this.menuUsuario = page.getByTestId('nav-menu');
  }

  async goto() {
    await this.page.goto('/auth/login');
  }

  /** Inicia sesión por el formulario y espera a que el menú muestre al usuario. */
  async login(email: string, password: string, nombreCompleto: string) {
    await this.goto();
    await this.email.fill(email);
    await this.password.fill(password);
    await this.botonIngresar.click();
    await expect(this.menuUsuario).toHaveText(nombreCompleto);
  }
}

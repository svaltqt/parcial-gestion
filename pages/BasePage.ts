import type { Locator, Page } from '@playwright/test';

/** Elementos comunes a todas las páginas de Toolshop (menú de navegación y mensajes). */
export abstract class BasePage {
  readonly linkIniciarSesion: Locator;
  readonly linkCarrito: Locator;
  /** Ícono del carrito: muestra la suma de unidades. No existe con el carrito vacío. */
  readonly iconoCarrito: Locator;
  /** Mensaje emergente (toast) de confirmación o error. */
  readonly mensaje: Locator;

  constructor(readonly page: Page) {
    this.linkIniciarSesion = page.getByTestId('nav-sign-in');
    this.linkCarrito = page.getByTestId('nav-cart');
    this.iconoCarrito = page.getByTestId('cart-quantity');
    this.mensaje = page.getByRole('alert');
  }

  async abrirCarrito() {
    await this.linkCarrito.click();
  }
}

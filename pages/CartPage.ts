import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Carrito (/#/checkout, paso 1 "Cart"). */
export class CartPage extends BasePage {
  readonly filas: Locator;
  readonly total: Locator;

  constructor(page: Page) {
    super(page);
    this.filas = page.locator('table tbody tr');
    this.total = page.getByTestId('cart-total');
  }

  async goto() {
    await this.page.goto('/#/checkout');
  }

  /** Celdas de la línea de un producto del carrito. */
  linea(nombreProducto: string) {
    const fila = this.filas.filter({
      has: this.page.getByTestId('product-title').getByText(nombreProducto, { exact: true }),
    });
    return {
      fila,
      cantidad: fila.getByTestId('product-quantity'),
      precioUnitario: fila.getByTestId('product-price'),
      subtotal: fila.getByTestId('line-price'),
    };
  }
}

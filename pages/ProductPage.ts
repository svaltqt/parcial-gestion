import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Página de detalle de un producto (/#/product/{id}). */
export class ProductPage extends BasePage {
  readonly nombre: Locator;
  readonly precioUnitario: Locator;
  readonly cantidad: Locator;
  readonly botonAgregar: Locator;

  constructor(page: Page) {
    super(page);
    this.nombre = page.getByTestId('product-name');
    this.precioUnitario = page.getByTestId('unit-price');
    this.cantidad = page.getByTestId('quantity');
    this.botonAgregar = page.getByTestId('add-to-cart');
  }

  /** Escribe la cantidad en el campo y pulsa "Add to cart". */
  async agregarAlCarrito(cantidad: number) {
    await this.cantidad.fill(String(cantidad));
    await this.botonAgregar.click();
  }
}

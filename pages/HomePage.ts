import { BasePage } from './BasePage';

/** Página de inicio de Toolshop with-bugs (/#/): listado de productos. */
export class HomePage extends BasePage {
  readonly nombresProductos = this.page.getByTestId('product-name');

  async goto() {
    await this.page.goto('/#/');
  }

  /**
   * Abre la página de un producto desde el listado, como lo haría un usuario.
   * Ir directo a /#/product/{id} desde otro producto deja la página anterior (solo cambia el #).
   */
  async abrirProducto(nombre: string) {
    await this.goto();
    const exacto = new RegExp(`^\\s*${nombre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
    await this.nombresProductos.filter({ hasText: exacto }).click();
  }
}

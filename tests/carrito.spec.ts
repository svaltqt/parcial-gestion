import { test, expect } from '../fixtures';
import { MENSAJE_AGREGADO, PRODUCTO_A, PRODUCTO_B } from '../data/productos';

// HU-07 (bloque2.md). Cada test empieza con un cliente nuevo, autenticado y con
// el carrito vacío (fixtures `user` y `sesion`).
// Los resultados esperados se verifican con expect.soft: si uno falla, el test
// sigue y el reporte muestra todos los defectos encontrados en una ejecución.

test.describe('HU-07: gestionar el carrito', () => {
  test('CP-03: agregar un producto con cantidad válida', async ({ homePage, productPage, cartPage }) => {
    await test.step('1. Abrir la página del producto "Combination Pliers"', async () => {
      await homePage.abrirProducto(PRODUCTO_A.nombre);
      await expect(productPage.nombre).toHaveText(PRODUCTO_A.nombre);
    });

    await test.step('2 y 3. Cambiar la cantidad a 3 y pulsar "Agregar al carrito"', async () => {
      await productPage.agregarAlCarrito(3);
    });

    await test.step('CA3: aparece un mensaje que confirma que se agregó', async () => {
      await expect.soft(productPage.mensaje).toHaveText(MENSAJE_AGREGADO);
    });

    await test.step('CA4: el ícono del carrito muestra 3 sin recargar la página', async () => {
      await expect.soft(productPage.iconoCarrito).toHaveText('3');
    });

    await test.step('CA2: en el carrito aparece "Combination Pliers" con cantidad 3', async () => {
      await productPage.abrirCarrito();
      const linea = cartPage.linea(PRODUCTO_A.nombre);
      await expect.soft(linea.fila).toHaveCount(1);
      await expect.soft(linea.cantidad).toHaveValue('3');
    });
  });

  test('CP-06: el carrito muestra el precio de cada producto y el total correcto', async ({
    homePage,
    productPage,
    cartPage,
  }) => {
    await test.step('1. Agregar 2 unidades del producto A', async () => {
      await homePage.abrirProducto(PRODUCTO_A.nombre);
      await productPage.agregarAlCarrito(2);
      await expect(productPage.iconoCarrito).toHaveText('2');
    });

    await test.step('2. Agregar 1 unidad del producto B', async () => {
      await homePage.abrirProducto(PRODUCTO_B.nombre);
      await productPage.agregarAlCarrito(1);
      await expect(productPage.iconoCarrito).toHaveText('3');
    });

    await test.step('3. Abrir el carrito', async () => {
      await productPage.abrirCarrito();
      await expect(cartPage.filas).toHaveCount(2);
    });

    const a = cartPage.linea(PRODUCTO_A.nombre);
    const b = cartPage.linea(PRODUCTO_B.nombre);

    await test.step('CA5: cada línea muestra su precio unitario', async () => {
      await expect.soft(a.precioUnitario).toHaveText(PRODUCTO_A.precio);
      await expect.soft(b.precioUnitario).toHaveText(PRODUCTO_B.precio);
    });

    await test.step('CA5: cada línea muestra su subtotal (A = $28.30, B = $9.17)', async () => {
      await expect.soft(a.subtotal).toHaveText('$28.30');
      await expect.soft(b.subtotal).toHaveText('$9.17');
    });

    await test.step('CA5: el total es $37.47, con 2 decimales', async () => {
      await expect.soft(cartPage.total).toHaveText('$37.47');
    });
  });
});

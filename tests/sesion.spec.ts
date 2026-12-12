import { test, expect } from '../fixtures';

test.describe('Sesión del cliente', () => {
  test('el test empieza con el cliente ya autenticado', async ({ accountPage }) => {
    await accountPage.goto();

    await expect(accountPage.titulo).toBeVisible();
    await expect(accountPage.linkIniciarSesion).toBeHidden();
  });

  test.describe('sin sesión', () => {
    test.use({ autenticado: false });

    test('con autenticado: false el test empieza como visitante', async ({ homePage }) => {
      await homePage.goto();

      await expect(homePage.linkIniciarSesion).toBeVisible();
    });
  });
});

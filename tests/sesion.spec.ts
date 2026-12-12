import { test, expect } from '../fixtures';

test.describe('Sesión del cliente', () => {
  test('el test empieza con el cliente ya autenticado', async ({ page }) => {
    await page.goto('/#/account');

    await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();
    await expect(page.getByTestId('nav-sign-in')).toBeHidden();
  });

  test.describe('sin sesión', () => {
    test.use({ autenticado: false });

    test('con autenticado: false el test empieza como visitante', async ({ page }) => {
      await page.goto('/');

      await expect(page.getByTestId('nav-sign-in')).toBeVisible();
    });
  });
});

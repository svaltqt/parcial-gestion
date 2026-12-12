import { test as usuarioTest } from './usuario.fixture';
import { AccountPage } from '../pages/AccountPage';
import { CartPage } from '../pages/CartPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { ProductPage } from '../pages/ProductPage';

type SesionFixtures = {
  /** Opción: pon `test.use({ autenticado: false })` para empezar sin sesión. */
  autenticado: boolean;
  // Clases de página que reciben los tests.
  homePage: HomePage;
  loginPage: LoginPage;
  accountPage: AccountPage;
  productPage: ProductPage;
  cartPage: CartPage;
  /** Fixture automático: inicia sesión con `user` antes de cada test. */
  sesion: void;
};

/** Fixture de inicio de sesión (auto): cada test empieza con el cliente autenticado. */
export const test = usuarioTest.extend<SesionFixtures>({
  autenticado: [true, { option: true }],

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  accountPage: async ({ page }, use) => {
    await use(new AccountPage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  sesion: [
    async ({ autenticado, user, loginPage }, use) => {
      if (autenticado) {
        await loginPage.login(user.email, user.password);
      }
      await use();
    },
    { auto: true },
  ],
});

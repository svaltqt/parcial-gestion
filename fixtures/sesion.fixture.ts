import { test as usuarioTest } from './usuario.fixture';
import { LoginPage } from '../pages/LoginPage';

type SesionFixtures = {
  /** Opción: pon `test.use({ autenticado: false })` para empezar sin sesión. */
  autenticado: boolean;
  loginPage: LoginPage;
  /** Fixture automático: inicia sesión con `user` antes de cada test. */
  sesion: void;
};

/** Fixture de inicio de sesión (auto): cada test empieza con el cliente autenticado. */
export const test = usuarioTest.extend<SesionFixtures>({
  autenticado: [true, { option: true }],

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  sesion: [
    async ({ autenticado, user, loginPage }, use) => {
      if (autenticado) {
        await loginPage.login(user.email, user.password, `${user.nombre} ${user.apellido}`);
      }
      await use();
    },
    { auto: true },
  ],
});

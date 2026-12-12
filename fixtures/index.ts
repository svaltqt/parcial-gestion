// Punto de entrada de los fixtures: los specs importan `test` y `expect` desde aquí.
// - usuario.fixture.ts: `user`, un cliente nuevo por test.
// - sesion.fixture.ts: `sesion` (auto), inicia sesión con ese cliente antes de cada test.
export { test } from './sesion.fixture';
export type { Usuario } from './usuario.fixture';
export { expect } from '@playwright/test';

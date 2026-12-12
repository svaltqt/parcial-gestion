import { randomUUID } from 'node:crypto';
import { test as base, expect } from '@playwright/test';

const API_URL = process.env.API_URL ?? 'https://api.practicesoftwaretesting.com';

export type Usuario = {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  password: string;
};

/** Fixture de usuario: un cliente nuevo y único para cada test, registrado por la API. */
export const test = base.extend<{ user: Usuario }>({
  user: async ({ request }, use, testInfo) => {
    // Correo único (worker + hora + aleatorio): los tests en paralelo no comparten cuenta.
    const unico = `${testInfo.workerIndex}.${Date.now()}.${randomUUID().slice(0, 6)}`;
    const datos = {
      first_name: 'Cliente',
      last_name: `QA${testInfo.workerIndex}`,
      dob: '1990-01-01',
      phone: '0987654321',
      email: `qa.${unico}@example.com`,
      password: process.env.QA_PASSWORD ?? `Qa!${randomUUID().slice(0, 8)}#9`,
      address: {
        street: 'Calle 1',
        city: 'Quito',
        state: 'Pichincha',
        country: 'EC',
        postal_code: '170101',
      },
    };

    // ANTES de use(): crear el usuario por API (más rápido que el formulario).
    const res = await request.post(`${API_URL}/users/register`, { data: datos });
    expect(res.ok(), `No se pudo registrar el usuario: ${await res.text()}`).toBeTruthy();
    const { id } = await res.json();

    await use({
      id,
      nombre: datos.first_name,
      apellido: datos.last_name,
      email: datos.email,
      password: datos.password,
    });

    // DESPUÉS de use(): la API solo deja borrar usuarios a un admin, así que el
    // usuario se queda. No molesta: su correo es único y no lo reutiliza nadie.
  },
});

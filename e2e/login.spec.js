import { test, expect } from '@playwright/test';

// Requiere backend (puerto 8000) y frontend (puerto 9000) encendidos.
// La contraseña llega por la variable CLAVE: nunca se escribe aquí.
test.use({ channel: 'msedge', baseURL: 'http://localhost:9000' });

async function ingresar(page, clave) {
  await page.goto('/login');
  await page.getByLabel('Correo electrónico').fill('ana@correo.com');
  await page.getByLabel('Contraseña', { exact: true }).fill(clave);
  await page.getByRole('button', { name: 'Ingresar' }).click();
}

test('un cliente inicia sesión', async ({ page }) => {
  expect(process.env.CLAVE, 'Define la variable CLAVE').toBeTruthy();
  await ingresar(page, process.env.CLAVE);
  await expect(page).not.toHaveURL(/login/);
});

test('una contraseña incorrecta no permite entrar', async ({ page }) => {
  await ingresar(page, 'clave-incorrecta');
  await expect(page.getByText('Credenciales incorrectas')).toBeVisible();
  await expect(page).toHaveURL(/login/);
});

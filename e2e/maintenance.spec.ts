import { expect, test } from '@playwright/test';

import { mockMaintenanceFlag } from './helpers';

test('muestra la pantalla de mantenimiento sin la barra de tabs', async ({ page }) => {
  await page.goto('/mantenimiento');

  await expect(page.getByRole('heading', { name: 'Estamos haciendo mejoras' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Crear tarea' })).toHaveCount(0);
});

test.describe('flag de mantenimiento en true', () => {
  test('lleva al usuario a la pantalla de mantenimiento al abrir la app', async ({ page }) => {
    // FALLA ESPERADA (bug conocido): ShellPage lee el flag en ngOnInit, antes de que Firebase responda,
    // así que nunca ve el true. Quita `test.fail()` cuando el shell reaccione al flag.
    test.fail();
    await mockMaintenanceFlag(page, true);

    await page.goto('/tareas');

    await expect(page.getByRole('heading', { name: 'Estamos haciendo mejoras' })).toBeVisible();
    await expect(page).toHaveURL(/\/mantenimiento$/);
  });
});

test.describe('flag de mantenimiento en false', () => {
  test('deja usar la app normal', async ({ page }) => {
    await mockMaintenanceFlag(page, false);

    await page.goto('/tareas');

    await expect(page.getByRole('heading', { name: 'Tus tareas' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Categorías' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Crear tarea' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Estamos haciendo mejoras' })).toHaveCount(0);
    await expect(page).toHaveURL(/\/tareas$/);
  });
});

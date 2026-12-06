import { expect, test } from '@playwright/test';

import { createTask, row } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/tareas');
  await createTask(page, 'Pagar arriendo', 'Casa');
  await createTask(page, 'Informe', 'Trabajo');
});

test('muestra solo las tareas de la categoría elegida (caso 7)', async ({ page }) => {
  await page.getByRole('button', { name: 'Casa', exact: true }).click();

  await expect(row(page, 'Pagar arriendo')).toBeVisible();
  await expect(row(page, 'Informe')).toHaveCount(0);

  await page.getByRole('button', { name: 'Todas' }).click();

  await expect(row(page, 'Informe')).toBeVisible();
});

test('busca por texto sin distinguir tildes', async ({ page }) => {
  await page.getByLabel('Busca').fill('INFÓRME');

  await expect(row(page, 'Informe')).toBeVisible();
  await expect(row(page, 'Pagar arriendo')).toHaveCount(0);
});

test('avisa cuando ningún filtro coincide', async ({ page }) => {
  await page.getByLabel('Busca').fill('zzz');

  await expect(page.getByText('No se ha encontrado ninguna tarea')).toBeVisible();
});

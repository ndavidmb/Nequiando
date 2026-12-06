import { expect, test } from '@playwright/test';

import { createTask, goToTab, longPress, row, swipeLeft } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/tareas');
  await createTask(page, 'Pagar arriendo', 'Casa');
  await createTask(page, 'Lavar loza', 'Casa');
  await createTask(page, 'Informe', 'Trabajo');
  await goToTab(page, 'Categorías');
});

test('crea la categoría al guardar una tarea (caso 4)', async ({ page }) => {
  await expect(row(page, 'Casa')).toContainText('2 tareas');
  await expect(row(page, 'Trabajo')).toContainText('1 tarea');
});

test('elimina una categoría pasando sus tareas a otra (caso 5)', async ({ page }) => {
  await swipeLeft(page, row(page, 'Casa'));
  await page.getByRole('button', { name: 'Eliminar' }).click();

  await expect(page.getByText('«Casa» tiene 2 tareas')).toBeVisible();
  await page.getByRole('radio', { name: 'Pasarlas a otra categoría' }).check();
  await page.getByRole('radio', { name: 'Trabajo' }).check();
  await page.getByRole('button', { name: 'Eliminar categoría' }).click();

  await expect(page.getByText('Categoría eliminada')).toBeVisible();
  await expect(row(page, 'Casa')).toHaveCount(0);
  await expect(row(page, 'Trabajo')).toContainText('3 tareas');
});

test('elimina una categoría junto con sus tareas (caso 6)', async ({ page }) => {
  await swipeLeft(page, row(page, 'Casa'));
  await page.getByRole('button', { name: 'Eliminar' }).click();
  await page.getByRole('radio', { name: 'Eliminarlas también' }).check();
  await page.getByRole('button', { name: 'Eliminar categoría' }).click();

  await expect(page.getByText('Categoría eliminada')).toBeVisible();
  await goToTab(page, 'Tareas');
  await expect(row(page, 'Pagar arriendo')).toHaveCount(0);
  await expect(row(page, 'Lavar loza')).toHaveCount(0);
  await expect(row(page, 'Informe')).toBeVisible();
});

test('renombra una categoría al mantenerla presionada', async ({ page }) => {
  await longPress(page, row(page, 'Casa'));
  const field = page.getByLabel('¿Cómo se va a llamar?');
  await expect(field).toHaveValue('Casa');

  await field.fill('Hogar');
  await page.getByRole('button', { name: 'Guardar' }).click();

  await expect(row(page, 'Hogar')).toContainText('2 tareas');
  await expect(row(page, 'Casa')).toHaveCount(0);
});

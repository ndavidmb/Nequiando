import { expect, test } from '@playwright/test';

import { createTask, row, swipeLeft } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/tareas');
  await expect(page.getByText('Debes agregar una tarea para comenzar')).toBeVisible();
});

test('crea una tarea y la muestra en Hoy (caso 1)', async ({ page }) => {
  await createTask(page, 'Comprar pan');

  await expect(page.getByText('¡Listo! Tu tarea quedó guardada')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Hoy' })).toBeVisible();
  await expect(row(page, 'Comprar pan')).toBeVisible();
});

test('crea varias seguidas con "Crear otra después de esta"', async ({ page }) => {
  await page.getByRole('button', { name: 'Crear tarea' }).click();
  const title = page.getByLabel('¿Qué tienes pendiente?');
  await expect(title).toBeFocused(); // la pantalla terminó de entrar
  await page.getByRole('switch', { name: 'Crear otra después de esta' }).click();
  await expect(page.getByRole('switch', { name: 'Crear otra después de esta' })).toBeChecked();

  await title.fill('Comprar pan');
  await title.press('Enter');
  await expect(title).toHaveValue('');
  await title.fill('Comprar leche');
  await title.press('Enter');
  await page.getByRole('button', { name: 'Volver' }).click();

  await expect(row(page, 'Comprar pan')).toBeVisible();
  await expect(row(page, 'Comprar leche')).toBeVisible();
});

test('elimina una tarea al deslizarla hacia la izquierda (caso 2)', async ({ page }) => {
  await createTask(page, 'Comprar pan');

  await swipeLeft(page, row(page, 'Comprar pan'));
  await page.getByRole('button', { name: 'Eliminar' }).click();

  await expect(page.getByText('Tarea eliminada')).toBeVisible();
  await expect(row(page, 'Comprar pan')).toHaveCount(0);
});

test('marca y desmarca una tarea como completada (caso 3)', async ({ page }) => {
  await createTask(page, 'Comprar pan');

  await page.getByRole('checkbox', { name: 'Completar «Comprar pan»' }).click();
  await expect(page.getByRole('checkbox', { name: 'Marcar «Comprar pan» como pendiente' })).toBeChecked();

  await page.getByRole('checkbox', { name: 'Marcar «Comprar pan» como pendiente' }).click();
  await expect(page.getByRole('checkbox', { name: 'Completar «Comprar pan»' })).not.toBeChecked();
});

test('suena al completar una tarea y no al desmarcarla', async ({ page }) => {
  // Registra cada reproducción sin depender de que el navegador de pruebas tenga salida de audio.
  await page.addInitScript(() => {
    const played: string[] = [];
    (window as unknown as { played: string[] }).played = played;
    HTMLMediaElement.prototype.play = function () {
      played.push(this.src);
      return Promise.resolve();
    };
  });
  await page.reload();
  await createTask(page, 'Comprar pan');
  const played = () => page.evaluate(() => (window as unknown as { played: string[] }).played);

  await page.getByRole('checkbox', { name: 'Completar «Comprar pan»' }).click();
  await expect.poll(played).toEqual([expect.stringContaining('assets/sounds/awo.mp3')]);

  await page.getByRole('checkbox', { name: 'Marcar «Comprar pan» como pendiente' }).click();
  await expect(page.getByRole('checkbox', { name: 'Completar «Comprar pan»' })).toBeVisible();
  expect(await played()).toHaveLength(1);
});

test('conserva las tareas al recargar', async ({ page }) => {
  await createTask(page, 'Comprar pan');

  await page.reload();

  await expect(row(page, 'Comprar pan')).toBeVisible();
});

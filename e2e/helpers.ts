import { expect, type Locator, type Page } from '@playwright/test';

/** Crea una tarea por la UI desde la lista. La fecha queda en Hoy. */
export async function createTask(page: Page, title: string, category?: string): Promise<void> {
  await page.getByRole('button', { name: 'Crear tarea' }).click();
  await page.getByLabel('¿Qué tienes pendiente?').fill(title);
  const field = page.getByLabel('Categoría (opcional)');
  await field.fill(category ?? '');
  await page.getByRole('button', { name: 'Guardar' }).click();
  // El toast se verifica en tasks.spec; aquí basta con volver a la lista.
  await expect(page.getByRole('heading', { name: 'Crea una tarea' })).toBeHidden();
}

/** Fila de una tarea o categoría por su texto visible. */
export function row(page: Page, text: string): Locator {
  // Ionic deja en el DOM las páginas de las otras tabs (con .ion-page-hidden): solo cuenta la página activa.
  return page
    .locator('.ion-page:not(.ion-page-hidden) > ion-content ion-item-sliding')
    .filter({ has: page.getByText(text, { exact: true }) });
}

/**
 * Desliza una fila de derecha a izquierda con toques reales (CDP): en un dispositivo táctil Ionic ignora el mouse.
 * La distancia por defecto revela "Eliminar" sin llegar al deslizamiento completo.
 */
export async function swipeLeft(page: Page, target: Locator, distance = 100): Promise<void> {
  const box = await target.boundingBox();
  if (!box) throw new Error('La fila no está visible');
  const cdp = await page.context().newCDPSession(page);
  const x = box.x + box.width * 0.7;
  const y = box.y + box.height / 2;
  const steps = 10;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x - (distance * i) / steps, y }],
    });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

/** Mantiene presionado un elemento (para renombrar una categoría). */
export async function longPress(page: Page, target: Locator, ms = 700): Promise<void> {
  const box = await target.boundingBox();
  if (!box) throw new Error('El elemento no está visible');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

/** Cambia de tab y espera a que termine la transición (una sola página activa). */
export async function goToTab(page: Page, name: 'Tareas' | 'Categorías'): Promise<void> {
  await page.getByRole('tab', { name }).click();
  await expect(page.locator('.ion-page:not(.ion-page-hidden) > ion-content')).toHaveCount(1);
}

/**
 * Responde las llamadas de Firebase Remote Config sin red, con el flag de mantenimiento en el valor dado.
 * Se llama antes de `page.goto`.
 * `latencyMs` simula la red real: Firebase responde después de que la app ya abrió.
 */
export async function mockMaintenanceFlag(page: Page, enabled: boolean, latencyMs = 1000): Promise<void> {
  await page.route('https://firebaseinstallations.googleapis.com/**', (route) =>
    route.fulfill({
      json: {
        name: 'projects/test/installations/fid-e2e',
        fid: 'fid-e2e',
        refreshToken: 'refresh-e2e',
        authToken: { token: 'token-e2e', expiresIn: '604800s' },
      },
    }),
  );
  await page.route('https://firebaseremoteconfig.googleapis.com/**', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, latencyMs));
    await route.fulfill({
      // Sin ETag, Firebase descarga la configuración pero no la activa (fetchAndActivate devuelve false)
      headers: { ETag: 'etag-e2e', 'Access-Control-Allow-Origin': '*', 'Access-Control-Expose-Headers': 'ETag' },
      json: {
        entries: { maintenance_mode: String(enabled) },
        state: 'UPDATE',
        templateVersion: '1',
      },
    });
  });
}

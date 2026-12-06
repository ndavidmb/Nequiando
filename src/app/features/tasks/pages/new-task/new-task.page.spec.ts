import { provideRouter } from '@angular/router';
import { NavController, ToastController } from '@ionic/angular';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { MemoryStorage, flush } from '../../../../../testing/memory-storage';
import { StorageService } from '../../../../core/storage/storage.service';

import { NewTaskPage } from './new-task.page';

describe('NewTaskPage', () => {
  const navigateBack = vi.fn();
  const create = vi.fn().mockResolvedValue({ present: vi.fn() });
  let storage: MemoryStorage;

  async function setup(seed: { categories?: string[]; last?: string } = {}) {
    storage = new MemoryStorage();
    if (seed.categories) storage.data.set('nequiando.categories', seed.categories);
    if (seed.last) storage.data.set('nequiando.lastCategory', seed.last);
    await render(NewTaskPage, {
      providers: [
        provideRouter([]),
        { provide: StorageService, useValue: storage },
        { provide: NavController, useValue: { navigateBack } },
        { provide: ToastController, useValue: { create } },
      ],
    });
    await flush();
    return { user: userEvent.setup() };
  }

  beforeEach(() => {
    navigateBack.mockClear();
    create.mockClear();
  });

  it('no deja guardar sin nombre', async () => {
    await setup();

    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled();
  });

  it('muestra "Hoy" como fecha por defecto', async () => {
    await setup();

    expect(screen.getByRole('button', { name: '¿Para cuándo? Hoy' })).toBeInTheDocument();
  });

  it('precarga la última categoría usada', async () => {
    await setup({ categories: ['Casa'], last: 'Casa' });

    expect(screen.getByLabelText('Categoría (opcional)')).toHaveValue('Casa');
  });

  it('no mezcla la última categoría con lo que el usuario escribe', async () => {
    const { user } = await setup({ categories: ['Casa'], last: 'Casa' });
    const field = screen.getByLabelText('Categoría (opcional)');

    await user.clear(field);
    await user.type(field, 'Trabajo');
    await user.type(screen.getByLabelText('¿Qué tienes pendiente?'), 'Informe{Enter}');
    await flush();

    expect(storage.data.get('nequiando.tasks')).toEqual([expect.objectContaining({ category: 'Trabajo' })]);
  });

  it('guarda con Enter, avisa y vuelve a la lista', async () => {
    const { user } = await setup();

    await user.type(screen.getByLabelText('¿Qué tienes pendiente?'), 'Comprar pan{Enter}');
    await flush();

    expect(storage.data.get('nequiando.tasks')).toEqual([expect.objectContaining({ title: 'Comprar pan' })]);
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ message: '¡Listo! Tu tarea quedó guardada' }));
    expect(navigateBack).toHaveBeenCalledWith('/tareas');
  });
});

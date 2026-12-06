import { provideRouter } from '@angular/router';
import { ModalController, ToastController } from '@ionic/angular';
import { render, screen } from '@testing-library/angular';

import { MemoryStorage } from '../../../../../testing/memory-storage';
import { aTask } from '../../../../../testing/task-builders';
import { StorageService } from '../../../../core/storage/storage.service';

import { CategoriesPage } from './categories.page';

describe('CategoriesPage', () => {
  async function setup(categories: string[], tasks = [aTask({ category: 'Casa' }), aTask({ category: 'Casa' })]) {
    const storage = new MemoryStorage();
    storage.data.set('nequiando.categories', categories);
    storage.data.set('nequiando.tasks', tasks);
    await render(CategoriesPage, {
      providers: [
        provideRouter([]),
        { provide: StorageService, useValue: storage },
        { provide: ModalController, useValue: { create: vi.fn() } },
        { provide: ToastController, useValue: { create: vi.fn() } },
      ],
    });
  }

  it('muestra el vacío cuando no hay categorías', async () => {
    await setup([], []);

    expect(
      await screen.findByText('Aquí van a aparecer tus categorías. Las creas al guardar una tarea.'),
    ).toBeInTheDocument();
  });

  it('muestra cada categoría con cuántas tareas tiene, incluso las que no tienen', async () => {
    await setup(['Casa', 'Viajes']);

    expect(await screen.findByText('2 tareas')).toBeInTheDocument();
    expect(screen.getByText('Viajes')).toBeInTheDocument();
    expect(screen.getByText('Sin tareas')).toBeInTheDocument();
  });
});

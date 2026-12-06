import { provideRouter } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { MemoryStorage } from '../../../../../testing/memory-storage';
import { aTask } from '../../../../../testing/task-builders';
import { SoundService } from '../../../../core/feedback/sound.service';
import { StorageService } from '../../../../core/storage/storage.service';
import type { Task } from '../../data-access/task.model';

import { TasksPage } from './tasks.page';

describe('TasksPage', () => {
  const present = vi.fn();
  const create = vi.fn().mockResolvedValue({ present });
  const play = vi.fn();

  async function setup(
    tasks: Task[] = [
      aTask({ title: 'Pagar arriendo', category: 'Casa' }),
      aTask({ title: 'Informe', category: 'Trabajo' }),
    ],
  ) {
    const storage = new MemoryStorage();
    storage.data.set('nequiando.tasks', tasks);
    storage.data.set('nequiando.categories', ['Casa', 'Trabajo']);
    await render(TasksPage, {
      providers: [
        provideRouter([]),
        { provide: StorageService, useValue: storage },
        { provide: ToastController, useValue: { create } },
        { provide: SoundService, useValue: { play } },
      ],
    });
    return { user: userEvent.setup() };
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 5, 9, 0));
    create.mockClear();
    play.mockClear();
  });

  afterEach(() => vi.useRealTimers());

  it('muestra el vacío cuando no hay tareas', async () => {
    await setup([]);

    expect(await screen.findByText('Debes agregar una tarea para comenzar')).toBeInTheDocument();
  });

  it('agrupa las tareas de hoy bajo "Hoy"', async () => {
    await setup();

    expect(await screen.findByRole('heading', { name: 'Hoy' })).toBeInTheDocument();
  });

  it('muestra solo las tareas de la categoría elegida (caso 7)', async () => {
    const { user } = await setup();
    await screen.findByText('Pagar arriendo');

    await user.click(screen.getByRole('button', { name: 'Casa' }));

    expect(screen.getByText('Pagar arriendo')).toBeInTheDocument();
    expect(screen.queryByText('Informe')).not.toBeInTheDocument();
  });

  it('celebra cuando el usuario completa una tarea', async () => {
    const { user } = await setup();

    await user.click(await screen.findByRole('checkbox', { name: 'Completar «Informe»' }));

    expect(screen.getByRole('checkbox', { name: 'Marcar «Informe» como pendiente' })).toBeChecked();
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ message: '¡Eso! Una menos 💜' }));
  });

  it('suena cuando el usuario completa una tarea', async () => {
    const { user } = await setup();

    await user.click(await screen.findByRole('checkbox', { name: 'Completar «Informe»' }));

    expect(play).toHaveBeenCalledExactlyOnceWith('taskCompleted');
  });

  it('no suena cuando la marca como pendiente', async () => {
    const { user } = await setup([aTask({ title: 'Informe', completed: true })]);

    await user.click(await screen.findByRole('checkbox', { name: 'Marcar «Informe» como pendiente' }));

    expect(play).not.toHaveBeenCalled();
  });
});

import { render, screen } from '@testing-library/angular';

import { CategoryListComponent } from './category-list.component';

describe('CategoryListComponent', () => {
  it('muestra cada categoría con su número de tareas', async () => {
    await render(CategoryListComponent, {
      inputs: {
        items: [
          { name: 'Casa', count: 2 },
          { name: 'Gym', count: 1 },
          { name: 'Viajes', count: 0 },
        ],
      },
    });

    expect(screen.getByText('2 tareas')).toBeInTheDocument();
    expect(screen.getByText('1 tarea')).toBeInTheDocument();
    expect(screen.getByText('Sin tareas')).toBeInTheDocument();
  });
});

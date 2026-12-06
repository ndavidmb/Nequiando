import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { AppListItemComponent } from './app-list-item.component';

describe('AppListItemComponent', () => {
  it('proyecta el título y el subtítulo', async () => {
    await render(`<app-list-item>Casa<span slot="subtitle">2 tareas</span></app-list-item>`, {
      imports: [AppListItemComponent],
    });

    expect(screen.getByText('Casa')).toBeInTheDocument();
    expect(screen.getByText('2 tareas')).toBeInTheDocument();
  });

  it('se comporta como botón cuando es interactivo', async () => {
    const pressed = vi.fn();
    await render(`<app-list-item [interactive]="true" (pressed)="pressed()">Casa</app-list-item>`, {
      imports: [AppListItemComponent],
      componentProperties: { pressed },
    });

    await userEvent.setup().click(screen.getByRole('button', { name: 'Casa' }));

    expect(pressed).toHaveBeenCalledTimes(1);
  });
});

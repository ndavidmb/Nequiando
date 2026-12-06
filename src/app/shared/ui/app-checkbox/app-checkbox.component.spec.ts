import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { AppCheckboxComponent } from './app-checkbox.component';

describe('AppCheckboxComponent', () => {
  it('expone su estado con rol de checkbox', async () => {
    await render(AppCheckboxComponent, { inputs: { label: 'Completar «Pan»', checked: true } });

    expect(screen.getByRole('checkbox', { name: 'Completar «Pan»' })).toBeChecked();
  });

  it('avisa el nuevo estado al tocarlo', async () => {
    const checkedChange = vi.fn();
    await render(`<app-checkbox label="Completar «Pan»" (checkedChange)="checkedChange($event)" />`, {
      imports: [AppCheckboxComponent],
      componentProperties: { checkedChange },
    });

    await userEvent.setup().click(screen.getByRole('checkbox', { name: 'Completar «Pan»' }));

    expect(checkedChange).toHaveBeenCalledWith(true);
  });
});

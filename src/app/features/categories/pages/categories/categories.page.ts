import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { IonContent, IonHeader, IonSpinner, IonToolbar, ModalController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { pricetagsOutline } from 'ionicons/icons';

import { ToastService } from '../../../../core/feedback/toast.service';
import { AppEmptyStateComponent } from '../../../../shared/ui/app-empty-state/app-empty-state.component';
import { TaskStore } from '../../../tasks/data-access/task.store';
import { CategoryStore } from '../../data-access/category.store';
import type { CategoryDeleteResult } from '../../ui/category-delete-modal/category-delete-modal.component';
import { CategoryDeleteModalComponent } from '../../ui/category-delete-modal/category-delete-modal.component';
import type { CategoryRow } from '../../ui/category-list/category-list.component';
import { CategoryListComponent } from '../../ui/category-list/category-list.component';
import { CategoryRenameModalComponent } from '../../ui/category-rename-modal/category-rename-modal.component';

const SHEET = { cssClass: ['app-sheet', 'app-bottom-sheet'] };

@Component({
  selector: 'app-categories',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonHeader, IonToolbar, IonContent, IonSpinner, CategoryListComponent, AppEmptyStateComponent],
  templateUrl: 'categories.page.html',
})
export class CategoriesPage {
  protected readonly tasks = inject(TaskStore);
  private readonly categories = inject(CategoryStore);
  private readonly modals = inject(ModalController);
  private readonly toast = inject(ToastService);

  protected readonly items = computed<CategoryRow[]>(() => {
    const counts = this.tasks.countByCategory();
    return this.categories.categories().map((name) => ({ name, count: counts.get(name) ?? 0 }));
  });

  constructor() {
    addIcons({ pricetagsOutline });
    void this.tasks.load();
  }

  protected async remove(name: string): Promise<void> {
    const modal = await this.modals.create({
      ...SHEET,
      component: CategoryDeleteModalComponent,
      componentProps: {
        name,
        count: this.tasks.countByCategory().get(name) ?? 0,
        destinations: this.categories.categories().filter((n) => n !== name),
      },
    });
    await modal.present();
    const { data, role } = await modal.onWillDismiss<CategoryDeleteResult>();
    if (role !== 'confirm' || !data) return;

    this.tasks.deleteCategory(name, data.action === 'delete' ? undefined : data.to);
    void this.toast.show('Categoría eliminada');
  }

  protected async rename(name: string): Promise<void> {
    const modal = await this.modals.create({
      ...SHEET,
      component: CategoryRenameModalComponent,
      componentProps: { name, validate: (to: string) => this.categories.renameError(name, to) },
    });
    await modal.present();
    const { data, role } = await modal.onWillDismiss<string>();
    if (role === 'confirm' && data) this.tasks.renameCategory(name, data);
  }
}

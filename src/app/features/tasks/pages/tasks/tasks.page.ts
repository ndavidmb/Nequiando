import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import type { ViewWillEnter } from '@ionic/angular';
import { IonContent, IonHeader, IonSpinner, IonToolbar } from '@ionic/angular';

import { SoundService } from '../../../../core/feedback/sound.service';
import { ToastService } from '../../../../core/feedback/toast.service';
import { CategoryStore } from '../../../categories/data-access/category.store';
import { TaskStore } from '../../data-access/task.store';
import { TaskFiltersComponent } from '../../ui/task-filters/task-filters.component';
import { TaskListComponent } from '../../ui/task-list/task-list.component';

@Component({
  selector: 'app-tasks',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonHeader, IonToolbar, IonContent, IonSpinner, TaskFiltersComponent, TaskListComponent],
  templateUrl: 'tasks.page.html',
})
export class TasksPage implements ViewWillEnter {
  protected readonly tasks = inject(TaskStore);
  protected readonly categories = inject(CategoryStore);
  private readonly toast = inject(ToastService);
  private readonly sounds = inject(SoundService);

  constructor() {
    void this.tasks.load();
  }

  ionViewWillEnter(): void {
    this.tasks.refreshToday();
  }

  protected toggle(id: string): void {
    this.tasks.toggle(id);
    if (!this.tasks.tasks().find((t) => t.id === id)?.completed) return;
    this.sounds.play('taskCompleted');
    void this.toast.show('¡Eso! Una menos 💜');
  }

  protected remove(id: string): void {
    this.tasks.remove(id);
    void this.toast.show('Tarea eliminada');
  }
}

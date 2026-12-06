import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal, viewChild } from '@angular/core';
import type { ViewDidEnter } from '@ionic/angular';
import { IonContent, IonFooter, IonHeader, IonIcon, IonToolbar, NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';

import { ToastService } from '../../../../core/feedback/toast.service';
import { AppButtonComponent } from '../../../../shared/ui/app-button/app-button.component';
import { AppCalendarComponent } from '../../../../shared/ui/app-calendar/app-calendar.component';
import { AppInputComponent } from '../../../../shared/ui/app-input/app-input.component';
import { AppInputAutocompleteComponent } from '../../../../shared/ui/app-input-autocomplete/app-input-autocomplete.component';
import { AppListItemComponent } from '../../../../shared/ui/app-list-item/app-list-item.component';
import { AppToggleComponent } from '../../../../shared/ui/app-toggle/app-toggle.component';
import { today } from '../../../../shared/utils/date';
import { CategoryStore } from '../../../categories/data-access/category.store';
import { TaskStore } from '../../data-access/task.store';

/** Pantalla completa "Crea una tarea", como "Envía plata". */
@Component({
  selector: 'app-new-task',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonHeader,
    IonToolbar,
    IonContent,
    IonFooter,
    IonIcon,
    AppInputComponent,
    AppCalendarComponent,
    AppInputAutocompleteComponent,
    AppListItemComponent,
    AppToggleComponent,
    AppButtonComponent,
  ],
  templateUrl: 'new-task.page.html',
})
export class NewTaskPage implements ViewDidEnter {
  protected readonly categories = inject(CategoryStore);
  private readonly tasks = inject(TaskStore);
  private readonly nav = inject(NavController);
  private readonly toast = inject(ToastService);

  protected readonly title = signal('');
  protected readonly date = signal<string | null>(today());
  /** Arranca con la última categoría usada; si cambia (al guardar o al terminar de cargar), se reinicia. */
  protected readonly category = linkedSignal(() => this.categories.lastUsed() ?? '');
  protected readonly createAnother = signal(false);
  protected readonly canSave = computed(() => this.title().trim().length > 0);

  private readonly titleInput = viewChild.required(AppInputComponent);

  constructor() {
    addIcons({ arrowBackOutline });
    void this.tasks.load();
  }

  ionViewDidEnter(): void {
    this.titleInput().focus();
  }

  protected back(): void {
    void this.nav.navigateBack('/tareas');
  }

  protected async save(): Promise<void> {
    if (!this.canSave()) return;
    await this.tasks.load();
    const created = this.tasks.add({
      title: this.title(),
      date: this.date() ?? today(),
      category: this.category().trim() || null,
    });
    if (!created) return;

    void this.toast.show('¡Listo! Tu tarea quedó guardada');
    if (this.createAnother()) {
      // Se limpia desde el campo: si el padre solo hiciera title.set(''), el binding podría no
      // notar el cambio cuando aún no ha corrido un ciclo con el texto escrito.
      this.titleInput().value.set('');
      this.titleInput().focus();
    } else {
      this.back();
    }
  }
}

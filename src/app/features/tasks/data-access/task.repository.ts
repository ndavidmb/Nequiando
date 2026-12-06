import { Injectable, inject } from '@angular/core';

import { StorageService } from '../../../core/storage/storage.service';

import type { Task } from './task.model';

const KEY = 'nequiando.tasks';

@Injectable({ providedIn: 'root' })
export class TaskRepository {
  private readonly storage = inject(StorageService);

  load(): Promise<Task[]> {
    return this.storage.get<Task[]>(KEY, []);
  }

  save(tasks: readonly Task[]): Promise<void> {
    return this.storage.set(KEY, tasks);
  }
}

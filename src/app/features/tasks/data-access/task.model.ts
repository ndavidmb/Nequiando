export interface Task {
  readonly id: string;
  readonly title: string;
  readonly date: string; // YYYY-MM-DD, hora local
  readonly category: string | null; // nombre de la categoría (es su clave única)
  readonly completed: boolean;
  readonly createdAt: number; // epoch ms, para ordenar dentro del día
}

export interface NewTask {
  readonly title: string;
  readonly date: string;
  readonly category: string | null;
}

export interface TaskFilters {
  readonly text: string;
  readonly category: string | null;
  readonly date: string | null;
}

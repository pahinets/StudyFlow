import type { StateCreator } from 'zustand';
import type { Task, TaskInput, TaskStatus } from '../types';

export interface TasksSlice {
  tasks: Task[];
  addTask: (input: TaskInput) => Task;
  updateTask: (id: string, input: TaskInput) => void;
  setTaskStatus: (id: string, status: TaskStatus) => void;
  deleteTask: (id: string) => void;
}

function normalizeOptionalText(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

function normalizeOptionalNumber(value?: number): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

export const createTasksSlice: StateCreator<TasksSlice, [], [], TasksSlice> = (set) => ({
  tasks: [],
  addTask: (input) => {
    const now = new Date().toISOString();
    const description = normalizeOptionalText(input.description);
    const repoUrl = normalizeOptionalText(input.repoUrl);
    const points = normalizeOptionalNumber(input.points);
    const maxPoints = normalizeOptionalNumber(input.maxPoints);

    const task: Task = {
      id: crypto.randomUUID(),
      subjectId: input.subjectId,
      title: input.title.trim(),
      ...(description !== undefined ? { description } : {}),
      deadline: input.deadline.trim(),
      status: input.status,
      ...(points !== undefined ? { points } : {}),
      ...(maxPoints !== undefined ? { maxPoints } : {}),
      ...(repoUrl !== undefined ? { repoUrl } : {}),
      createdAt: now,
      updatedAt: now,
    };

    set((state) => ({
      tasks: [...state.tasks, task],
    }));

    return task;
  },
  updateTask: (id, input) => {
    const now = new Date().toISOString();
    const description = normalizeOptionalText(input.description);
    const repoUrl = normalizeOptionalText(input.repoUrl);
    const points = normalizeOptionalNumber(input.points);
    const maxPoints = normalizeOptionalNumber(input.maxPoints);

    set((state) => ({
      tasks: state.tasks.map((task) => {
        if (task.id !== id) {
          return task;
        }
        const updated: Task = {
          id: task.id,
          subjectId: input.subjectId,
          title: input.title.trim(),
          ...(description !== undefined ? { description } : {}),
          deadline: input.deadline.trim(),
          status: input.status,
          ...(points !== undefined ? { points } : {}),
          ...(maxPoints !== undefined ? { maxPoints } : {}),
          ...(repoUrl !== undefined ? { repoUrl } : {}),
          createdAt: task.createdAt,
          updatedAt: now,
        };
        return updated;
      }),
    }));
  },
  setTaskStatus: (id, status) => {
    const now = new Date().toISOString();
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id
          ? {
              ...task,
              status,
              updatedAt: now,
            }
          : task,
      ),
    }));
  },
  deleteTask: (id) => {
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== id),
    }));
  },
});

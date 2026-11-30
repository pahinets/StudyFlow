import type { StateCreator } from 'zustand';
import type { Subject, SubjectInput, SubjectTarget, Task } from '../types';

export interface SubjectsSlice {
  subjects: Subject[];
  addSubject: (input: SubjectInput) => Subject;
  updateSubject: (id: string, input: SubjectInput) => void;
  setSubjectTarget: (id: string, target: SubjectTarget) => void;
  deleteSubject: (id: string) => void;
}

interface SubjectsStoreDeps {
  tasks: Task[];
}

function normalizeTeacher(teacher?: string): string | undefined {
  const trimmed = teacher?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

export const createSubjectsSlice: StateCreator<
  SubjectsSlice & SubjectsStoreDeps,
  [],
  [],
  SubjectsSlice
> = (set) => ({
  subjects: [],
  addSubject: (input) => {
    const now = new Date().toISOString();
    const teacher = normalizeTeacher(input.teacher);
    const subject: Subject = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      color: input.color,
      ...(teacher !== undefined ? { teacher } : {}),
      maxPoints: input.maxPoints,
      ...(input.target !== undefined ? { target: input.target } : {}),
      createdAt: now,
      updatedAt: now,
    };

    set((state) => ({
      subjects: [...state.subjects, subject],
    }));

    return subject;
  },
  updateSubject: (id, input) => {
    const now = new Date().toISOString();
    const teacher = normalizeTeacher(input.teacher);

    set((state) => ({
      subjects: state.subjects.map((subject) => {
        if (subject.id !== id) {
          return subject;
        }
        const nextTarget = input.target ?? subject.target;
        const updated: Subject = {
          id: subject.id,
          name: input.name.trim(),
          color: input.color,
          ...(teacher !== undefined ? { teacher } : {}),
          maxPoints: input.maxPoints,
          ...(nextTarget !== undefined ? { target: nextTarget } : {}),
          createdAt: subject.createdAt,
          updatedAt: now,
        };
        return updated;
      }),
    }));
  },
  setSubjectTarget: (id, target) => {
    const now = new Date().toISOString();
    set((state) => ({
      subjects: state.subjects.map((subject) =>
        subject.id === id
          ? {
              ...subject,
              target,
              updatedAt: now,
            }
          : subject,
      ),
    }));
  },
  deleteSubject: (id) => {
    set((state) => ({
      subjects: state.subjects.filter((subject) => subject.id !== id),
      tasks: state.tasks.filter((task) => task.subjectId !== id),
    }));
  },
});

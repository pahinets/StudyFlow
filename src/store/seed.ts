import { addDays, format } from 'date-fns';
import type { Subject, Task } from './types';

function deadlineOffset(base: Date, daysOffset: number, time = '23:59'): string {
  const shifted = addDays(base, daysOffset);
  return `${format(shifted, 'yyyy-MM-dd')}T${time}`;
}

/**
 * Create realistic Ukrainian student demo data (4 subjects, 12 tasks across all urgencies & statuses).
 */
export function createSeedData(now: Date = new Date()): { subjects: Subject[]; tasks: Task[] } {
  const timestamp = now.toISOString();

  const subjects: Subject[] = [
    {
      id: 'seed-sub-algo',
      name: 'Алгоритми та структури даних',
      color: 'blue',
      teacher: 'проф. Мельник В. І.',
      maxPoints: 100,
      target: { kind: 'grade', grade: 'A' },
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'seed-sub-db',
      name: 'Бази даних',
      color: 'emerald',
      teacher: 'доц. Коваленко О. С.',
      maxPoints: 100,
      target: { kind: 'grade', grade: 'B' },
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'seed-sub-net',
      name: 'Компʼютерні мережі',
      color: 'rose',
      teacher: 'ст. викл. Бондар Т. М.',
      maxPoints: 100,
      target: { kind: 'points', points: 85 },
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'seed-sub-web',
      name: 'Веб-програмування',
      color: 'violet',
      teacher: 'доц. Шевченко І. П.',
      maxPoints: 100,
      target: { kind: 'grade', grade: 'A' },
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  ];

  const tasks: Task[] = [
    {
      id: 'seed-task-1',
      subjectId: 'seed-sub-algo',
      title: 'Лабораторна №1: Сортування злиттям',
      description: 'Порівняти швидкодію MergeSort та QuickSort на випадкових масивах.',
      deadline: deadlineOffset(now, -10, '18:00'),
      status: 'defended',
      points: 18,
      maxPoints: 20,
      repoUrl: 'https://github.com/student/algo-lab1',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'seed-task-2',
      subjectId: 'seed-sub-algo',
      title: 'Лабораторна №2: Бінарні дерева пошуку',
      description: 'Реалізувати AVL-дерево з балансуванням і unit-тестами.',
      notes: '# Вимоги\n- Перевірити вставку і видалення\n- **Покриття тестами** ≥ 80%',
      deadline: deadlineOffset(now, -2, '23:59'),
      status: 'todo',
      maxPoints: 20,
      repoUrl: 'https://github.com/student/algo-lab2',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'seed-task-3',
      subjectId: 'seed-sub-algo',
      title: 'Лабораторна №3: Пошук найкоротшого шляху',
      description: 'Алгоритм Дейкстри для зваженого графа.',
      deadline: deadlineOffset(now, 0, '23:59'),
      status: 'in_progress',
      maxPoints: 25,
      repoUrl: 'https://github.com/student/algo-lab3',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'seed-task-4',
      subjectId: 'seed-sub-db',
      title: 'Лабораторна №1: Проєктування ER-діаграми',
      deadline: deadlineOffset(now, -8, '18:00'),
      status: 'defended',
      points: 24,
      maxPoints: 25,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'seed-task-5',
      subjectId: 'seed-sub-db',
      title: 'Лабораторна №2: Складні SQL-запити та індекси',
      notes:
        '## План захисту\n1. Показати план виконання `EXPLAIN ANALYZE`\n2. Пояснити складений індекс',
      deadline: deadlineOffset(now, 1, '18:00'),
      status: 'submitted',
      maxPoints: 25,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'seed-task-6',
      subjectId: 'seed-sub-db',
      title: 'Розрахункова робота: Нормалізація БД',
      deadline: deadlineOffset(now, 5, '23:59'),
      status: 'todo',
      maxPoints: 25,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'seed-task-7',
      subjectId: 'seed-sub-net',
      title: 'Практична №1: Аналіз трафіку у Wireshark',
      deadline: deadlineOffset(now, -6, '16:00'),
      status: 'defended',
      points: 15,
      maxPoints: 15,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'seed-task-8',
      subjectId: 'seed-sub-net',
      title: 'Лабораторна №2: Статична маршрутизація',
      deadline: deadlineOffset(now, -1, '12:00'),
      status: 'in_progress',
      maxPoints: 20,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'seed-task-9',
      subjectId: 'seed-sub-net',
      title: 'Лабораторна №3: VLAN та ACL-фільтрація',
      deadline: deadlineOffset(now, 3, '20:00'),
      status: 'todo',
      maxPoints: 25,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'seed-task-10',
      subjectId: 'seed-sub-web',
      title: 'Лабораторна №1: Семантична верстка та CSS Grid',
      deadline: deadlineOffset(now, -5, '23:59'),
      status: 'defended',
      points: 20,
      maxPoints: 20,
      repoUrl: 'https://github.com/student/web-lab1',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'seed-task-11',
      subjectId: 'seed-sub-web',
      title: 'Лабораторна №2: Стан і фільтри у React',
      notes: '- Синхронізація з URL\n- Перевірити [MDN Docs](https://developer.mozilla.org/)',
      deadline: deadlineOffset(now, 2, '23:59'),
      status: 'in_progress',
      maxPoints: 30,
      repoUrl: 'https://github.com/student/web-lab2',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'seed-task-12',
      subjectId: 'seed-sub-web',
      title: 'Курсовий проєкт: SPA з офлайн-кешем',
      deadline: deadlineOffset(now, 11, '23:59'),
      status: 'todo',
      maxPoints: 50,
      repoUrl: 'https://github.com/student/studyflow',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  ];

  return { subjects, tasks };
}

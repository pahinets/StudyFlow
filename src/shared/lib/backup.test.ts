import { describe, expect, it } from 'vitest';
import { createSeedData } from '../../store/seed';
import {
  BACKUP_APP_ID,
  BACKUP_SCHEMA_VERSION,
  buildBackupFilename,
  parseAndValidateBackup,
  serializeBackup,
} from './backup';
import { KPI_GRADE_THRESHOLDS } from './grading';

describe('backup export/import validation and seed data', () => {
  it('round-trips valid backup JSON with subjects, tasks, notes and settings', () => {
    const seed = createSeedData(new Date(2026, 10, 30, 12, 0));
    expect(seed.subjects).toHaveLength(4);
    expect(seed.tasks).toHaveLength(12);

    const json = serializeBackup(
      {
        subjects: seed.subjects,
        tasks: seed.tasks,
        settings: {
          theme: 'dark',
          gradeThresholds: KPI_GRADE_THRESHOLDS,
        },
      },
      new Date(2026, 10, 30, 15, 0),
    );

    expect(buildBackupFilename(new Date(2026, 10, 30))).toBe('studyflow-backup-2026-11-30.json');

    const result = parseAndValidateBackup(json);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.subjects).toHaveLength(4);
      expect(result.data.tasks).toHaveLength(12);
      expect(result.data.settings.theme).toBe('dark');
    }
  });

  it('rejects empty, malformed JSON, wrong app id and unsupported schemaVersion', () => {
    expect(parseAndValidateBackup('')).toEqual({
      ok: false,
      error: 'Файл порожній або не містить JSON.',
    });
    expect(parseAndValidateBackup('{broken')).toEqual({
      ok: false,
      error: 'Файл пошкоджено або він не містить коректного JSON.',
    });
    expect(
      parseAndValidateBackup(JSON.stringify({ app: 'other', schemaVersion: 1, data: {} })),
    ).toEqual({
      ok: false,
      error: 'Непідтримуваний файл: це не резервна копія StudyFlow.',
    });
    expect(
      parseAndValidateBackup(JSON.stringify({ app: BACKUP_APP_ID, schemaVersion: 99, data: {} })),
    ).toEqual({
      ok: false,
      error: 'Непідтримувана версія схеми резервної копії.',
    });
  });

  it('rejects invalid subject fields, dangling task subjectId, points > maxPoints and unsafe URLs', () => {
    const baseSubject = {
      id: 's1',
      name: 'Алгоритми',
      color: 'blue',
      maxPoints: 100,
      createdAt: '2026-11-30T10:00:00.000Z',
      updatedAt: '2026-11-30T10:00:00.000Z',
    };

    // Missing arrays
    expect(
      parseAndValidateBackup(
        JSON.stringify({
          app: BACKUP_APP_ID,
          schemaVersion: BACKUP_SCHEMA_VERSION,
          data: {},
        }),
      ).ok,
    ).toBe(false);

    // Invalid subject maxPoints = 0
    expect(
      parseAndValidateBackup(
        JSON.stringify({
          app: BACKUP_APP_ID,
          schemaVersion: BACKUP_SCHEMA_VERSION,
          data: { subjects: [{ ...baseSubject, maxPoints: 0 }], tasks: [] },
        }),
      ).ok,
    ).toBe(false);

    // Task referencing non-existent subject
    const danglingResult = parseAndValidateBackup(
      JSON.stringify({
        app: BACKUP_APP_ID,
        schemaVersion: BACKUP_SCHEMA_VERSION,
        data: {
          subjects: [baseSubject],
          tasks: [
            {
              id: 't1',
              subjectId: 'missing-sub',
              title: 'Лаба 1',
              deadline: '2026-12-05T12:00',
              status: 'todo',
              createdAt: '2026-11-30T10:00:00.000Z',
              updatedAt: '2026-11-30T10:00:00.000Z',
            },
          ],
        },
      }),
    );
    expect(danglingResult).toEqual({
      ok: false,
      error: 'Завдання №1 посилається на неіснуючий предмет.',
    });

    // Task with points > maxPoints
    const badPoints = parseAndValidateBackup(
      JSON.stringify({
        app: BACKUP_APP_ID,
        schemaVersion: BACKUP_SCHEMA_VERSION,
        data: {
          subjects: [baseSubject],
          tasks: [
            {
              id: 't1',
              subjectId: 's1',
              title: 'Лаба 1',
              deadline: '2026-12-05T12:00',
              status: 'defended',
              points: 15,
              maxPoints: 10,
              createdAt: '2026-11-30T10:00:00.000Z',
              updatedAt: '2026-11-30T10:00:00.000Z',
            },
          ],
        },
      }),
    );
    expect(badPoints.ok).toBe(false);

    // Task with javascript: repoUrl
    const badUrl = parseAndValidateBackup(
      JSON.stringify({
        app: BACKUP_APP_ID,
        schemaVersion: BACKUP_SCHEMA_VERSION,
        data: {
          subjects: [baseSubject],
          tasks: [
            {
              id: 't1',
              subjectId: 's1',
              title: 'Лаба 1',
              deadline: '2026-12-05T12:00',
              status: 'todo',
              repoUrl: 'javascript:alert(1)',
              createdAt: '2026-11-30T10:00:00.000Z',
              updatedAt: '2026-11-30T10:00:00.000Z',
            },
          ],
        },
      }),
    );
    expect(badUrl.ok).toBe(false);
  });
});

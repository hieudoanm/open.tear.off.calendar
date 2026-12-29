import { describe, expect, it } from 'vitest';
import {
  completedTasks,
  isValidTask,
  normalizeTask,
  overdueTasks,
  pendingTasks,
  readStoredTasks,
  sortTasks,
  tasksDueOn,
  TASKS_STORAGE_KEY,
  type CalendarTask,
} from '@/lib/tasks';

const makeTask = (overrides: Partial<CalendarTask> = {}): CalendarTask => ({
  id: 'task-1',
  title: 'Buy milk',
  due: null,
  done: false,
  createdAt: '2026-12-19',
  ...overrides,
});

describe('isValidTask', () => {
  it('accepts a well-formed task', () => {
    expect(isValidTask(makeTask())).toBe(true);
    expect(isValidTask(makeTask({ due: '2026-12-25' }))).toBe(true);
  });

  it('rejects non-objects and missing fields', () => {
    expect(isValidTask(null)).toBe(false);
    expect(isValidTask('string')).toBe(false);
    expect(isValidTask({})).toBe(false);
    expect(isValidTask(makeTask({ id: '' }))).toBe(false);
    expect(isValidTask({ ...makeTask(), title: '   ' })).toBe(false);
    expect(isValidTask({ ...makeTask(), done: 'yes' })).toBe(false);
  });

  it('rejects non-string due values', () => {
    expect(isValidTask(makeTask({ due: 42 as never }))).toBe(false);
  });
});

describe('normalizeTask', () => {
  it('trims titles and keeps valid due dates', () => {
    const task = normalizeTask({
      ...makeTask(),
      title: '  Milk  ',
      due: '2026-12-25',
    });
    expect(task?.title).toBe('Milk');
    expect(task?.due).toBe('2026-12-25');
  });

  it('drops invalid due dates to null', () => {
    const task = normalizeTask({ ...makeTask(), due: 'garbage' });
    expect(task?.due).toBeNull();
  });

  it('returns null for invalid tasks', () => {
    expect(normalizeTask(null)).toBeNull();
    expect(normalizeTask({ title: 'x' })).toBeNull();
  });
});

describe('readStoredTasks', () => {
  const storageWith = (value: string | null) => ({
    getItem: () => value,
  });

  it('returns empty when nothing is stored', () => {
    expect(readStoredTasks(storageWith(null))).toEqual([]);
  });

  it('parses stored tasks and filters invalid entries', () => {
    const stored = JSON.stringify([
      makeTask(),
      { broken: true },
      makeTask({ id: 'task-2', title: 'Valid' }),
    ]);
    const tasks = readStoredTasks(storageWith(stored));
    expect(tasks).toHaveLength(2);
    expect(tasks[1].title).toBe('Valid');
  });

  it('returns empty for corrupt JSON', () => {
    expect(readStoredTasks(storageWith('{oops'))).toEqual([]);
  });

  it('returns empty for non-array JSON', () => {
    expect(readStoredTasks(storageWith('{"a":1}'))).toEqual([]);
  });

  it('uses the documented storage key', () => {
    let requestedKey = '';
    readStoredTasks({
      getItem: (key: string) => {
        requestedKey = key;
        return null;
      },
    });
    expect(requestedKey).toBe(TASKS_STORAGE_KEY);
  });
});

describe('sortTasks', () => {
  it('orders pending before done', () => {
    const sorted = sortTasks([
      makeTask({ id: 'done', done: true }),
      makeTask({ id: 'pending' }),
    ]);
    expect(sorted.map((task) => task.id)).toEqual(['pending', 'done']);
  });

  it('orders by due date then creation date', () => {
    const sorted = sortTasks([
      makeTask({ id: 'later', due: '2026-12-31' }),
      makeTask({ id: 'sooner', due: '2026-12-20' }),
      makeTask({ id: 'no-due' }),
      makeTask({ id: 'older-no-due', createdAt: '2026-01-01' }),
    ]);
    expect(sorted.map((task) => task.id)).toEqual([
      'sooner',
      'later',
      'older-no-due',
      'no-due',
    ]);
  });

  it('does not mutate the input array', () => {
    const tasks = [makeTask({ id: 'b', done: true }), makeTask({ id: 'a' })];
    sortTasks(tasks);
    expect(tasks[0].id).toBe('b');
  });
});

describe('tasksDueOn', () => {
  it('matches only pending tasks with the exact due date', () => {
    const tasks = [
      makeTask({ id: 'due-today', due: '2026-12-19' }),
      makeTask({ id: 'due-done', due: '2026-12-19', done: true }),
      makeTask({ id: 'due-other', due: '2026-12-20' }),
      makeTask({ id: 'no-due' }),
    ];
    expect(tasksDueOn(tasks, '2026-12-19').map((task) => task.id)).toEqual([
      'due-today',
    ]);
  });
});

describe('pendingTasks and completedTasks', () => {
  it('partitions tasks by done state', () => {
    const tasks = [
      makeTask({ id: 'a' }),
      makeTask({ id: 'b', done: true }),
      makeTask({ id: 'c' }),
    ];
    expect(pendingTasks(tasks).map((task) => task.id)).toEqual(['a', 'c']);
    expect(completedTasks(tasks).map((task) => task.id)).toEqual(['b']);
  });
});

describe('overdueTasks', () => {
  it('finds pending tasks due before today', () => {
    const tasks = [
      makeTask({ id: 'overdue', due: '2026-12-18' }),
      makeTask({ id: 'due-today', due: '2026-12-19' }),
      makeTask({ id: 'done-overdue', due: '2026-12-01', done: true }),
      makeTask({ id: 'no-due' }),
    ];
    expect(overdueTasks(tasks, '2026-12-19').map((task) => task.id)).toEqual([
      'overdue',
    ]);
  });
});

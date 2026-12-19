export type CalendarTask = {
  id: string;
  title: string;
  due: string | null;
  done: boolean;
  createdAt: string;
};

export const TASKS_STORAGE_KEY = 'open-tear-off-calendar:tasks';

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const isValidTask = (value: unknown): value is CalendarTask => {
  if (!value || typeof value !== 'object') return false;
  const task = value as Partial<CalendarTask>;
  return (
    typeof task.id === 'string' &&
    task.id.length > 0 &&
    typeof task.title === 'string' &&
    task.title.trim().length > 0 &&
    typeof task.done === 'boolean' &&
    typeof task.createdAt === 'string' &&
    (task.due === null ||
      task.due === undefined ||
      typeof task.due === 'string')
  );
};

export const normalizeTask = (value: unknown): CalendarTask | null => {
  if (!isValidTask(value)) return null;
  const task = value as CalendarTask;
  return {
    id: task.id,
    title: task.title.trim(),
    due: task.due && DATE_KEY_PATTERN.test(task.due) ? task.due : null,
    done: task.done,
    createdAt: task.createdAt,
  };
};

export const readStoredTasks = (
  storage: Pick<Storage, 'getItem'>
): CalendarTask[] => {
  try {
    const raw = storage.getItem(TASKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => normalizeTask(entry))
      .filter((task): task is CalendarTask => task !== null);
  } catch {
    return [];
  }
};

export const sortTasks = (tasks: CalendarTask[]): CalendarTask[] =>
  [...tasks].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.due && b.due && a.due !== b.due) return a.due.localeCompare(b.due);
    if (a.due && !b.due) return -1;
    if (!a.due && b.due) return 1;
    return a.createdAt.localeCompare(b.createdAt);
  });

export const tasksDueOn = (
  tasks: CalendarTask[],
  key: string
): CalendarTask[] => tasks.filter((task) => !task.done && task.due === key);

export const pendingTasks = (tasks: CalendarTask[]): CalendarTask[] =>
  sortTasks(tasks.filter((task) => !task.done));

export const completedTasks = (tasks: CalendarTask[]): CalendarTask[] =>
  tasks.filter((task) => task.done);

export const overdueTasks = (
  tasks: CalendarTask[],
  todayKey: string
): CalendarTask[] =>
  tasks.filter(
    (task) => !task.done && task.due !== null && task.due < todayKey
  );

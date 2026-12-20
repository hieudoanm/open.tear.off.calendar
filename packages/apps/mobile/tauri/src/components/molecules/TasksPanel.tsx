'use client';

import type { FC, FormEvent } from 'react';
import { useState } from 'react';
import { PiCheckCircle, PiCircle, PiPlus, PiTrash } from 'react-icons/pi';
import type { Messages } from '@open-tear-off-calendar/calendar';
import type { CalendarTask } from '@/lib/tasks';
import { completedTasks, pendingTasks } from '@/lib/tasks';

type TasksPanelProps = {
  tasks: CalendarTask[];
  todayKey: string;
  onAdd: (task: Omit<CalendarTask, 'id' | 'done' | 'createdAt'>) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  messages: Messages;
};

const TaskRow: FC<{
  task: CalendarTask;
  todayKey: string;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  toggleLabel: string;
  deleteLabel: string;
}> = ({ task, todayKey, onToggle, onDelete, toggleLabel, deleteLabel }) => {
  const overdue = !task.done && task.due !== null && task.due < todayKey;
  return (
    <li className="bg-base-200 flex items-center gap-3 rounded-xl px-4 py-3">
      <button
        type="button"
        className="btn btn-ghost btn-sm btn-square shrink-0"
        aria-label={`${toggleLabel}: ${task.title}`}
        onClick={() => onToggle(task.id)}>
        {task.done ? (
          <PiCheckCircle className="text-primary h-5 w-5" />
        ) : (
          <PiCircle className="h-5 w-5" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <p
          className={`truncate font-semibold ${task.done ? 'text-base-content/50 line-through' : ''}`}>
          {task.title}
        </p>
        {task.due ? (
          <p
            className={`text-xs tabular-nums ${overdue ? 'text-error font-semibold' : 'text-base-content/60'}`}>
            {task.due}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        className="btn btn-ghost btn-sm btn-square shrink-0"
        aria-label={`${deleteLabel}: ${task.title}`}
        onClick={() => onDelete(task.id)}>
        <PiTrash className="h-4 w-4" />
      </button>
    </li>
  );
};

const TasksPanel: FC<TasksPanelProps> = ({
  tasks,
  todayKey,
  onAdd,
  onToggle,
  onDelete,
  messages,
}) => {
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');
  const pending = pendingTasks(tasks);
  const completed = completedTasks(tasks);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd({ title: trimmed, due: due || null });
    setTitle('');
    setDue('');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="space-y-2">
        <input
          type="text"
          className="input input-sm w-full"
          placeholder={messages.taskTitlePlaceholder}
          aria-label={messages.taskTitlePlaceholder}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <div className="flex gap-2">
          <input
            type="date"
            className="input input-sm flex-1"
            aria-label={messages.taskDueLabel}
            value={due}
            onChange={(event) => setDue(event.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            <PiPlus className="h-4 w-4" />
            {messages.addTask}
          </button>
        </div>
      </form>
      {tasks.length === 0 ? (
        <p className="text-base-content/60 py-6 text-center text-sm">
          {messages.noTasks}
        </p>
      ) : (
        <div className="space-y-4">
          {pending.length > 0 ? (
            <section>
              <h3 className="text-base-content/60 mb-2 text-xs font-semibold tracking-wide uppercase">
                {messages.pendingTasksLabel}
              </h3>
              <ul className="space-y-2">
                {pending.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    todayKey={todayKey}
                    onToggle={onToggle}
                    onDelete={onDelete}
                    toggleLabel={messages.toggleTask}
                    deleteLabel={messages.deleteEvent}
                  />
                ))}
              </ul>
            </section>
          ) : null}
          {completed.length > 0 ? (
            <section>
              <h3 className="text-base-content/60 mb-2 text-xs font-semibold tracking-wide uppercase">
                {messages.completedTasksLabel}
              </h3>
              <ul className="space-y-2">
                {completed.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    todayKey={todayKey}
                    onToggle={onToggle}
                    onDelete={onDelete}
                    toggleLabel={messages.toggleTask}
                    deleteLabel={messages.deleteEvent}
                  />
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default TasksPanel;

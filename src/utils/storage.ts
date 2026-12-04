import { Task, TaskPriority } from '../types/task';

export const STORAGE_KEY = 'taskflow_tasks_v1';

export function getLocalDateString(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDefaultStarterTasks(): Task[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'starter-1',
      title: 'Review weekly goals & priorities',
      description: 'Check upcoming deadlines and organize key deliverables for the week ahead.',
      priority: 'high',
      dueDate: getLocalDateString(0),
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'starter-2',
      title: 'Draft project kickoff notes',
      description: 'Outline scope, timeline milestones, and action items to share with the team.',
      priority: 'medium',
      dueDate: getLocalDateString(2),
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'starter-3',
      title: 'Set up TaskFlow workspace',
      description: 'Create your first task list and test filtering by status or priority.',
      priority: 'low',
      dueDate: getLocalDateString(0),
      status: 'completed',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function isValidTask(item: unknown): item is Task {
  if (!item || typeof item !== 'object') return false;
  const t = item as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    typeof t.title === 'string' &&
    typeof t.description === 'string' &&
    (t.priority === 'low' || t.priority === 'medium' || t.priority === 'high') &&
    typeof t.dueDate === 'string' &&
    (t.status === 'pending' || t.status === 'completed') &&
    typeof t.createdAt === 'string'
  );
}

export function loadTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const starter = getDefaultStarterTasks();
      saveTasks(starter);
      return starter;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isValidTask);
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or private-browsing write errors gracefully
  }
}

export function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export interface DueDateMeta {
  label: string;
  isOverdue: boolean;
  isDueToday: boolean;
}

export function formatDueDate(dueDate: string, status: Task['status']): DueDateMeta {
  if (!dueDate) {
    return { label: 'No due date', isOverdue: false, isDueToday: false };
  }

  const todayStr = getLocalDateString(0);
  const tomorrowStr = getLocalDateString(1);
  const yesterdayStr = getLocalDateString(-1);

  const [year, month, day] = dueDate.split('-').map(Number);
  if (!year || !month || !day) {
    return { label: dueDate, isOverdue: false, isDueToday: false };
  }

  const isOverdue = status === 'pending' && dueDate < todayStr;
  const isDueToday = dueDate === todayStr;

  if (dueDate === todayStr) {
    return { label: 'Due Today', isOverdue: false, isDueToday: true };
  }
  if (dueDate === tomorrowStr) {
    return { label: 'Tomorrow', isOverdue: false, isDueToday: false };
  }
  if (dueDate === yesterdayStr) {
    return { label: 'Yesterday', isOverdue, isDueToday: false };
  }

  const dateObj = new Date(year, month - 1, day);
  const formatted = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: year !== new Date().getFullYear() ? 'numeric' : undefined,
  }).format(dateObj);

  return {
    label: formatted,
    isOverdue,
    isDueToday: false,
  };
}

export const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

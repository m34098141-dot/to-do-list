import {
  CheckCircle2,
  CircleDashed,
  Flag,
  Layers,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { PriorityFilter, TaskFilter } from '../types/task';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeFilter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
  priorityFilter: PriorityFilter;
  onPriorityFilterChange: (priority: PriorityFilter) => void;
  counts: {
    all: number;
    pending: number;
    completed: number;
    high: number;
    medium: number;
    low: number;
  };
  onNewTask: () => void;
  onClearCompleted: () => void;
}

export function TaskFlowLogo() {
  return (
    <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="taskflow-grad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <rect width="28" height="28" rx="8" fill="url(#taskflow-grad)" />
        <path
          d="M8.5 14.5L12.2 18.2L19.8 10.2"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight text-slate-900">
        TaskFlow
      </span>
    </div>
  );
}

export function Sidebar({
  isOpen,
  onClose,
  activeFilter,
  onFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  counts,
  onNewTask,
  onClearCompleted,
}: SidebarProps) {
  const completionPct =
    counts.all > 0 ? Math.round((counts.completed / counts.all) * 100) : 0;

  const statusItems: {
    id: TaskFilter;
    label: string;
    count: number;
    icon: typeof Layers;
  }[] = [
    { id: 'all', label: 'All Tasks', count: counts.all, icon: Layers },
    { id: 'pending', label: 'Pending', count: counts.pending, icon: CircleDashed },
    { id: 'completed', label: 'Completed', count: counts.completed, icon: CheckCircle2 },
  ];

  const priorityItems: {
    id: PriorityFilter;
    label: string;
    count: number;
    tint: string;
  }[] = [
    { id: 'all', label: 'All Priorities', count: counts.all, tint: 'text-slate-500' },
    { id: 'high', label: 'High Priority', count: counts.high, tint: 'text-rose-600' },
    { id: 'medium', label: 'Medium Priority', count: counts.medium, tint: 'text-amber-600' },
    { id: 'low', label: 'Low Priority', count: counts.low, tint: 'text-blue-600' },
  ];

  const handleSelectStatus = (filter: TaskFilter) => {
    onFilterChange(filter);
    onClose();
  };

  const handleSelectPriority = (priority: PriorityFilter) => {
    onPriorityFilterChange(priority);
    onClose();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-50/90 border-r border-slate-200 px-4 py-5">
      {/* Brand Row */}
      <div className="flex items-center justify-between px-2 mb-6">
        <TaskFlowLogo />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary Action */}
      <button
        type="button"
        onClick={() => {
          onNewTask();
          onClose();
        }}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 shadow-sm transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        <Plus className="w-4 h-4 shrink-0" />
        <span>Add New Task</span>
      </button>

      {/* Views Navigation */}
      <nav aria-label="Task views" className="mt-7 space-y-6 flex-1 overflow-y-auto">
        <div>
          <p className="px-2.5 mb-2 text-xs font-semibold text-slate-500 tracking-wide">
            Views
          </p>
          <ul className="space-y-1">
            {statusItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeFilter === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectStatus(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-200/60 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-indigo-600' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isActive ? 'text-indigo-700 font-semibold' : 'text-slate-500'
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Priority Filter Navigation */}
        <div>
          <p className="px-2.5 mb-2 text-xs font-semibold text-slate-500 tracking-wide">
            Priority
          </p>
          <ul className="space-y-1">
            {priorityItems.map((item) => {
              const isActive = priorityFilter === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectPriority(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-200/60 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Flag
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-blue-600' : item.tint
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isActive ? 'text-blue-700 font-semibold' : 'text-slate-500'
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Progress Footer */}
      <div className="mt-6 pt-5 border-t border-slate-200 space-y-3">
        <div className="px-1">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-slate-600">Completion</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {completionPct}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {counts.completed} of {counts.all} {counts.all === 1 ? 'task' : 'tasks'} done
          </p>
        </div>

        {counts.completed > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 bg-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" />
            <span>Clear Completed ({counts.completed})</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full bg-white shadow-xl z-10">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}

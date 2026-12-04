import { CheckSquare, Plus, RotateCcw, SearchX } from 'lucide-react';

interface EmptyStateProps {
  hasAnyTasks: boolean;
  hasActiveSearch: boolean;
  onNewTask: () => void;
  onResetFilters: () => void;
}

export function EmptyState({
  hasAnyTasks,
  hasActiveSearch,
  onNewTask,
  onResetFilters,
}: EmptyStateProps) {
  if (!hasAnyTasks) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-14 text-center">
        <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-br from-blue-50 to-violet-100 text-indigo-600 flex items-center justify-center">
          <CheckSquare className="w-6 h-6" />
        </div>
        <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
          No tasks yet
        </h3>
        <p className="mt-1.5 max-w-sm mx-auto text-sm text-slate-600 leading-relaxed">
          Your workspace is clean and ready. Add your first task with a priority and due date to get started.
        </p>
        <button
          type="button"
          onClick={onNewTask}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Your First Task</span>
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/50 px-6 py-12 text-center">
      <div className="mx-auto w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
        <SearchX className="w-6 h-6" />
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
        No matching tasks found
      </h3>
      <p className="mt-1.5 max-w-sm mx-auto text-sm text-slate-600 leading-relaxed">
        {hasActiveSearch
          ? 'No tasks match your current search or filter settings. Try clearing your search or switching views.'
          : 'There are no tasks in this view right now. Switch filters or create a new task.'}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Search &amp; Filters</span>
        </button>
        <button
          type="button"
          onClick={onNewTask}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>
    </div>
  );
}

import { Calendar, Check, Flag, Pencil, Trash2 } from 'lucide-react';
import { Task, TaskPriority } from '../types/task';
import { formatDueDate, PRIORITY_LABEL } from '../utils/storage';

interface TaskCardProps {
  task: Task;
  onToggleStatus: (id: string) => void;
  onEdit: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
}

const PRIORITY_TEXT_CLASS: Record<TaskPriority, string> = {
  high: 'text-rose-600 font-medium',
  medium: 'text-amber-700 font-medium',
  low: 'text-blue-600 font-medium',
};

export function TaskCard({
  task,
  onToggleStatus,
  onEdit,
  onRequestDelete,
}: TaskCardProps) {
  const isCompleted = task.status === 'completed';
  const dueMeta = formatDueDate(task.dueDate, task.status);

  return (
    <article
      className={`group rounded-xl border bg-white p-4 sm:p-5 transition-all duration-150 ${
        isCompleted
          ? 'border-slate-200/80 bg-slate-50/50'
          : 'border-slate-200 shadow-xs hover:shadow-sm hover:border-slate-300'
      }`}
    >
      <div className="flex items-start gap-3.5 sm:gap-4">
        {/* Completion Checkbox Button */}
        <button
          type="button"
          onClick={() => onToggleStatus(task.id)}
          aria-label={
            isCompleted
              ? `Mark "${task.title}" as pending`
              : `Mark "${task.title}" as completed`
          }
          aria-pressed={isCompleted}
          className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
            isCompleted
              ? 'bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-xs'
              : 'border-2 border-slate-300 bg-white hover:border-indigo-500 text-transparent'
          }`}
        >
          <Check className="w-3.5 h-3.5 stroke-[2.75]" />
        </button>

        {/* Main Content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
            <div className="min-w-0">
              <h3
                className={`font-display text-base font-semibold leading-snug break-words transition-colors ${
                  isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
                }`}
              >
                {task.title}
              </h3>

              {task.description && (
                <p
                  className={`mt-1.5 text-sm leading-relaxed break-words ${
                    isCompleted ? 'text-slate-400' : 'text-slate-600'
                  }`}
                >
                  {task.description}
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-1.5 shrink-0 pt-1 sm:pt-0">
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label={`Edit "${task.title}"`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-medium text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <Pencil className="w-3.5 h-3.5 shrink-0" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => onRequestDelete(task)}
                aria-label={`Delete "${task.title}"`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          {/* Unboxed Metadata Line */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 ${
                isCompleted ? 'text-slate-400 font-medium' : PRIORITY_TEXT_CLASS[task.priority]
              }`}
            >
              <Flag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{PRIORITY_LABEL[task.priority]} priority</span>
            </span>

            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>

            <span
              className={`inline-flex items-center gap-1.5 tabular-nums ${
                isCompleted
                  ? 'text-slate-400'
                  : dueMeta.isOverdue
                    ? 'text-rose-600 font-semibold'
                    : dueMeta.isDueToday
                      ? 'text-indigo-600 font-medium'
                      : 'text-slate-500'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {dueMeta.isOverdue ? `Overdue (${dueMeta.label})` : dueMeta.label}
              </span>
            </span>

            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>

            <span
              className={
                isCompleted
                  ? 'text-indigo-600 font-medium'
                  : 'text-slate-500 font-medium'
              }
            >
              {isCompleted ? 'Completed' : 'Pending'}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Flag, X } from 'lucide-react';
import { Task, TaskFormData, TaskPriority, TaskStatus } from '../types/task';
import { getLocalDateString } from '../utils/storage';

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  onClose: () => void;
  onSubmit: (data: TaskFormData) => void;
}

const PRIORITY_OPTIONS: {
  value: TaskPriority;
  label: string;
  activeClass: string;
}[] = [
  {
    value: 'low',
    label: 'Low',
    activeClass: 'border-blue-600 bg-blue-50 text-blue-700 font-semibold',
  },
  {
    value: 'medium',
    label: 'Medium',
    activeClass: 'border-amber-500 bg-amber-50 text-amber-800 font-semibold',
  },
  {
    value: 'high',
    label: 'High',
    activeClass: 'border-rose-600 bg-rose-50 text-rose-700 font-semibold',
  },
];

export function TaskFormModal({
  isOpen,
  editingTask,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [titleError, setTitleError] = useState('');

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setPriority(editingTask.priority);
      setDueDate(editingTask.dueDate);
      setStatus(editingTask.status);
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate(getLocalDateString(0));
      setStatus('pending');
    }
    setTitleError('');

    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 40);
    return () => window.clearTimeout(timer);
  }, [isOpen, editingTask]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError('Task title cannot be empty. Please enter a title.');
      titleInputRef.current?.focus();
      return;
    }

    onSubmit({
      title: trimmedTitle,
      description: description.trim(),
      priority,
      dueDate,
      status,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Panel */}
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2
            id="task-modal-title"
            className="font-display text-lg font-bold text-slate-900"
          >
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} noValidate className="p-6 space-y-5">
          {/* Title Field */}
          <div>
            <label
              htmlFor="task-title"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Task Title <span className="text-rose-600">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (titleError && e.target.value.trim()) {
                  setTitleError('');
                }
              }}
              placeholder="e.g., Prepare weekly team presentation"
              maxLength={140}
              aria-invalid={Boolean(titleError)}
              aria-describedby={titleError ? 'task-title-error' : undefined}
              className={`w-full h-11 px-3.5 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                titleError
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                  : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/15'
              }`}
            />
            {titleError && (
              <p
                id="task-title-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{titleError}</span>
              </p>
            )}
          </div>

          {/* Description Field */}
          <div>
            <label
              htmlFor="task-description"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Description <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <textarea
              id="task-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Add helpful context, steps, or notes..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-all resize-none"
            />
          </div>

          {/* Priority Selector */}
          <div>
            <span className="block text-sm font-semibold text-slate-800 mb-2">
              Priority
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {PRIORITY_OPTIONS.map((option) => {
                const isSelected = priority === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setPriority(option.value)}
                    aria-pressed={isSelected}
                    className={`h-10 px-3 rounded-xl border text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? option.activeClass
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5 shrink-0" />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Due Date Field */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="task-due-date"
                className="block text-sm font-semibold text-slate-800"
              >
                Due Date
              </label>
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setDueDate(getLocalDateString(0))}
                  className="px-2 py-0.5 rounded-md text-indigo-600 hover:bg-indigo-50 font-medium cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setDueDate(getLocalDateString(1))}
                  className="px-2 py-0.5 rounded-md text-indigo-600 hover:bg-indigo-50 font-medium cursor-pointer"
                >
                  Tomorrow
                </button>
                {dueDate && (
                  <button
                    type="button"
                    onClick={() => setDueDate('')}
                    className="px-2 py-0.5 rounded-md text-slate-500 hover:bg-slate-100 font-medium cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 font-mono focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-all"
            />
          </div>

          {/* Status Toggle (Edit mode) */}
          {editingTask && (
            <div>
              <span className="block text-sm font-semibold text-slate-800 mb-2">
                Status
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setStatus('pending')}
                  aria-pressed={status === 'pending'}
                  className={`h-10 px-3 rounded-xl border text-sm transition-all cursor-pointer ${
                    status === 'pending'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-medium'
                  }`}
                >
                  Pending
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('completed')}
                  aria-pressed={status === 'completed'}
                  className={`h-10 px-3 rounded-xl border text-sm transition-all cursor-pointer ${
                    status === 'completed'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-medium'
                  }`}
                >
                  Completed
                </button>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 shadow-sm transition-all cursor-pointer"
            >
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

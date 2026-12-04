import { CheckCircle2, Clock, ListTodo } from 'lucide-react';
import { TaskFilter } from '../types/task';

interface SummaryStripProps {
  total: number;
  pending: number;
  completed: number;
  activeFilter: TaskFilter;
  onSelectFilter: (filter: TaskFilter) => void;
}

export function SummaryStrip({
  total,
  pending,
  completed,
  activeFilter,
  onSelectFilter,
}: SummaryStripProps) {
  const items: {
    id: TaskFilter;
    label: string;
    value: number;
    helper: string;
    icon: typeof ListTodo;
    iconBoxClass: string;
    activeRingClass: string;
  }[] = [
    {
      id: 'all',
      label: 'Total Tasks',
      value: total,
      helper: 'All items in workspace',
      icon: ListTodo,
      iconBoxClass: 'bg-blue-50 text-blue-600',
      activeRingClass: 'border-blue-300 bg-blue-50/30',
    },
    {
      id: 'pending',
      label: 'Pending',
      value: pending,
      helper: 'Ready to be completed',
      icon: Clock,
      iconBoxClass: 'bg-violet-50 text-violet-600',
      activeRingClass: 'border-violet-300 bg-violet-50/30',
    },
    {
      id: 'completed',
      label: 'Completed',
      value: completed,
      helper: 'Finished and checked off',
      icon: CheckCircle2,
      iconBoxClass: 'bg-indigo-50 text-indigo-600',
      activeRingClass: 'border-indigo-300 bg-indigo-50/30',
    },
  ];

  return (
    <section aria-label="Task summary" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeFilter === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectFilter(item.id)}
            className={`text-left rounded-xl border p-4 sm:p-5 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              isActive
                ? `${item.activeRingClass} shadow-xs`
                : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-600">{item.label}</p>
                <p className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {item.value}
                </p>
              </div>
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${item.iconBoxClass}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500">{item.helper}</p>
          </button>
        );
      })}
    </section>
  );
}

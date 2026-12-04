import { useEffect, useMemo, useState } from 'react';
import { Menu, Plus, X } from 'lucide-react';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { EmptyState } from './components/EmptyState';
import { Sidebar, TaskFlowLogo } from './components/Sidebar';
import { SummaryStrip } from './components/SummaryStrip';
import { TaskCard } from './components/TaskCard';
import { TaskFormModal } from './components/TaskFormModal';
import { TaskToolbar } from './components/TaskToolbar';
import {
  PriorityFilter,
  Task,
  TaskFilter,
  TaskFormData,
  TaskSort,
} from './types/task';
import {
  generateTaskId,
  loadTasks,
  PRIORITY_LABEL,
  PRIORITY_WEIGHT,
  saveTasks,
} from './utils/storage';

const VIEW_TITLE: Record<TaskFilter, string> = {
  all: 'All Tasks',
  pending: 'Pending Tasks',
  completed: 'Completed Tasks',
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [activeFilter, setActiveFilter] = useState<TaskFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<TaskSort>('newest');

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isConfirmClearCompleted, setIsConfirmClearCompleted] = useState(false);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const counts = useMemo(() => {
    let pending = 0;
    let completed = 0;
    let high = 0;
    let medium = 0;
    let low = 0;

    for (const task of tasks) {
      if (task.status === 'pending') pending += 1;
      else completed += 1;

      if (task.priority === 'high') high += 1;
      else if (task.priority === 'medium') medium += 1;
      else low += 1;
    }

    return {
      all: tasks.length,
      pending,
      completed,
      high,
      medium,
      low,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      if (activeFilter !== 'all' && task.status !== activeFilter) {
        return false;
      }
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }
      if (query && !task.title.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'priority') {
        const weightDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (weightDiff !== 0) return weightDiff;
      }
      if (sortBy === 'dueDate') {
        if (a.dueDate && b.dueDate) {
          const dateCmp = a.dueDate.localeCompare(b.dueDate);
          if (dateCmp !== 0) return dateCmp;
        } else if (a.dueDate && !b.dueDate) {
          return -1;
        } else if (!a.dueDate && b.dueDate) {
          return 1;
        }
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [tasks, activeFilter, priorityFilter, searchQuery, sortBy]);

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormOpen(false);
    setEditingTask(null);
  };

  const handleFormSubmit = (data: TaskFormData) => {
    const now = new Date().toISOString();
    if (editingTask) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === editingTask.id
            ? {
              ...task,
              title: data.title,
              description: data.description,
              priority: data.priority,
              dueDate: data.dueDate,
              status: data.status,
              updatedAt: now,
            }
            : task
        )
      );
    } else {
      const newTask: Task = {
        id: generateTaskId(),
        title: data.title,
        description: data.description,
        priority: data.priority,
        dueDate: data.dueDate,
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      setTasks((prev) => [newTask, ...prev]);
    }
    handleCloseFormModal();
  };

  const handleToggleStatus = (id: string) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
            ...task,
            status: task.status === 'pending' ? 'completed' : 'pending',
            updatedAt: now,
          }
          : task
      )
    );
  };

  const handleConfirmDelete = () => {
    if (!taskToDelete) return;
    setTasks((prev) => prev.filter((task) => task.id !== taskToDelete.id));
    setTaskToDelete(null);
  };

  const handleConfirmClearCompleted = () => {
    setTasks((prev) => prev.filter((task) => task.status !== 'completed'));
    setIsConfirmClearCompleted(false);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveFilter('all');
    setPriorityFilter('all');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col lg:flex-row">
      {/* Navigation Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        priorityFilter={priorityFilter}
        onPriorityFilterChange={setPriorityFilter}
        counts={counts}
        onNewTask={handleOpenCreateModal}
        onClearCompleted={() => setIsConfirmClearCompleted(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile / Tablet Top Navigation Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-white/95 backdrop-blur-sm border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="w-10 h-10 -ml-1.5 rounded-lg inline-flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <TaskFlowLogo />
          </div>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>New Task</span>
          </button>
        </header>

        {/* Workspace Main */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 space-y-7">
          {/* Desktop / Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Workspace <span aria-hidden="true">/</span> {VIEW_TITLE[activeFilter]}
              </p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                TaskFlow - {VIEW_TITLE[activeFilter]}
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Manage your daily tasks efficiently!
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="hidden lg:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 shadow-sm transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Add Task</span>
            </button>
          </div>

          {/* Summary Metric Cards */}
          <SummaryStrip
            total={counts.all}
            pending={counts.pending}
            completed={counts.completed}
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
          />

          {/* Search, Filter Tabs, and Sort Toolbar */}
          <div className="space-y-3">
            <TaskToolbar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onClearSearch={handleClearSearch}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              sortBy={sortBy}
              onSortChange={setSortBy}
              counts={{
                all: counts.all,
                pending: counts.pending,
                completed: counts.completed,
              }}
            />

            {/* Active Priority Filter Indicator */}
            {priorityFilter !== 'all' && (
              <div className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-900">
                <span>
                  Showing <strong>{PRIORITY_LABEL[priorityFilter]} priority</strong> tasks only
                </span>
                <button
                  type="button"
                  onClick={() => setPriorityFilter('all')}
                  className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-900 cursor-pointer whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Show all priorities</span>
                </button>
              </div>
            )}
          </div>

          {/* Task Card List */}
          <section aria-label="Tasks list" className="space-y-3 pb-10">
            {filteredTasks.length === 0 ? (
              <EmptyState
                hasAnyTasks={tasks.length > 0}
                hasActiveSearch={searchQuery.trim().length > 0 || priorityFilter !== 'all'}
                onNewTask={handleOpenCreateModal}
                onResetFilters={handleResetFilters}
              />
            ) : (
              <>
                <div className="flex items-center justify-between text-xs text-slate-500 px-0.5">
                  <span className="tabular-nums">
                    Showing {filteredTasks.length}{' '}
                    {filteredTasks.length === 1 ? 'task' : 'tasks'}
                  </span>
                  {searchQuery.trim() && (
                    <span>
                      Matching &ldquo;{searchQuery.trim()}&rdquo;
                    </span>
                  )}
                </div>
                <div className="space-y-3">
                  {filteredTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onToggleStatus={handleToggleStatus}
                      onEdit={handleOpenEditModal}
                      onRequestDelete={setTaskToDelete}
                    />
                  ))}
                </div>
              </>
            )}
          </section>
        </main>
      </div>

      {/* Create / Edit Task Modal */}
      <TaskFormModal
        isOpen={isFormOpen}
        editingTask={editingTask}
        onClose={handleCloseFormModal}
        onSubmit={handleFormSubmit}
      />

      {/* Single Task Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(taskToDelete)}
        title="Delete task?"
        description={
          taskToDelete
            ? `Are you sure you want to delete "${taskToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        onCancel={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Clear Completed Tasks Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isConfirmClearCompleted}
        title="Clear completed tasks?"
        description={`This will permanently remove ${counts.completed} completed ${counts.completed === 1 ? 'task' : 'tasks'
          } from your list.`}
        confirmLabel="Clear Completed"
        onCancel={() => setIsConfirmClearCompleted(false)}
        onConfirm={handleConfirmClearCompleted}
      />
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  Check,
  Edit3,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { Task, TaskPriority } from '../types';
import { formatReadableDate, getLocalDateISO } from '../utils/storage';

type StatusFilter = 'all' | 'pending' | 'completed';

export function TasksPage() {
  const { tasks, addTask, updateTask, toggleTaskComplete, deleteTask, loadSampleData } = useData();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [dueDate, setDueDate] = useState(getLocalDateISO());
  const [formErrors, setFormErrors] = useState<{ title?: string; dueDate?: string }>({});

  // Delete confirmation
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  const today = getLocalDateISO();

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openCreateModal();
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const openCreateModal = () => {
    setEditingTask(null);
    setTitle('');
    setDescription('');
    setPriority('Medium');
    setDueDate(getLocalDateISO());
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setDueDate(task.dueDate || getLocalDateISO());
    setFormErrors({});
    setModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: { title?: string; dueDate?: string } = {};
    if (title.trim().length < 2) {
      errs.title = 'Please enter a task title (at least 2 characters).';
    }
    if (!dueDate) {
      errs.dueDate = 'Please select a due date.';
    }
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (editingTask) {
      updateTask(editingTask.id, {
        title,
        description,
        priority,
        dueDate,
      });
      showToast('Task updated successfully.', 'success');
    } else {
      addTask({
        title,
        description,
        priority,
        dueDate,
      });
      showToast('New task added!', 'success');
    }
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!taskToDelete) return;
    deleteTask(taskToDelete.id);
    showToast(`Deleted "${taskToDelete.title}".`, 'info');
    setTaskToDelete(null);
  };

  const counts = useMemo(() => {
    const completed = tasks.filter((t) => t.completed).length;
    return {
      all: tasks.length,
      pending: tasks.length - completed,
      completed,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (statusFilter === 'pending' && t.completed) return false;
        if (statusFilter === 'completed' && !t.completed) return false;
        if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
        if (q) {
          const inTitle = t.title.toLowerCase().includes(q);
          const inDesc = t.description.toLowerCase().includes(q);
          return inTitle || inDesc;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [tasks, statusFilter, priorityFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#202033] tracking-tight">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-[#77788A]">
            Organize coursework, deadlines, and daily priorities in one clear list.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Task
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-[#E6E8F0] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Status Segmented Tabs */}
        <div className="flex items-center gap-1 p-1 bg-[#F8F9FC] border border-[#E6E8F0] rounded-xl self-start">
          {(
            [
              { key: 'all', label: `All Tasks (${counts.all})` },
              { key: 'pending', label: `Pending (${counts.pending})` },
              { key: 'completed', label: `Completed (${counts.completed})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === tab.key
                  ? 'bg-white text-[#202033] shadow-2xs'
                  : 'text-[#77788A] hover:text-[#202033]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 lg:max-w-lg justify-end">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#77788A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks"
              className="w-full pl-10 pr-8 py-2 text-sm bg-[#F8F9FC] border border-[#E6E8F0] rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#77788A] hover:text-[#202033]"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Priority Dropdown */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'All' | TaskPriority)}
            aria-label="Filter by priority"
            className="px-3.5 py-2 text-sm bg-[#F8F9FC] border border-[#E6E8F0] rounded-xl text-[#202033] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>
      </div>

      {/* Task List or Empty State */}
      {filteredTasks.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E6E8F0] p-10 sm:p-14 text-center flex flex-col items-center">
          {/* Clean SVG Empty State Illustration */}
          <div className="w-20 h-20 rounded-2xl bg-[#EEEAFE]/70 flex items-center justify-center mb-5">
            <svg
              width="44"
              height="44"
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect x="8" y="8" width="32" height="32" rx="8" stroke="#635BFF" strokeWidth="2.5" />
              <path
                d="M16 19H32M16 25H27M16 31H23"
                stroke="#635BFF"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="34" cy="31" r="6" fill="#635BFF" />
              <path
                d="M31.5 31L33.2 32.7L36.5 29.3"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <h2 className="font-display text-lg font-semibold text-[#202033]">
            {tasks.length === 0 ? 'No tasks on your list yet' : 'No matching tasks found'}
          </h2>
          <p className="mt-1.5 text-sm text-[#77788A] max-w-md">
            {tasks.length === 0
              ? 'Add your upcoming assignments, readings, or lab tasks to stay ahead of deadlines.'
              : 'Try adjusting your search query, status tab, or priority filter.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {tasks.length === 0 ? (
              <>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Create First Task
                </button>
                <button
                  type="button"
                  onClick={loadSampleData}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#635BFF] bg-[#EEEAFE]/70 hover:bg-[#EEEAFE] rounded-xl cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  Load Sample Study Plan
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setPriorityFilter('All');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-sm font-medium text-[#635BFF] bg-[#EEEAFE]/70 hover:bg-[#EEEAFE] rounded-xl cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E6E8F0] divide-y divide-[#E6E8F0] overflow-hidden">
          {filteredTasks.map((task) => {
            const isOverdue = !task.completed && task.dueDate && task.dueDate < today;
            const isDueToday = !task.completed && task.dueDate === today;

            const priorityLabelColor =
              task.priority === 'High'
                ? 'text-red-600 font-medium'
                : task.priority === 'Medium'
                  ? 'text-amber-700 font-medium'
                  : 'text-[#77788A] font-medium';

            return (
              <div
                key={task.id}
                className="p-4 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8F9FC]/60 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => {
                      toggleTaskComplete(task.id);
                      showToast(
                        task.completed ? 'Task moved back to pending.' : 'Task completed!',
                        'success'
                      );
                    }}
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      task.completed
                        ? 'bg-[#635BFF] border-[#635BFF] text-white'
                        : 'border-[#CBD0E0] bg-white hover:border-[#635BFF]'
                    }`}
                    aria-label={task.completed ? 'Mark task as pending' : 'Mark task as completed'}
                  >
                    {task.completed && <Check className="w-3.5 h-3.5" />}
                  </button>

                  <div className="min-w-0 flex-1 space-y-1">
                    <p
                      className={`text-sm sm:text-base font-medium break-words ${
                        task.completed ? 'line-through text-[#77788A]' : 'text-[#202033]'
                      }`}
                    >
                      {task.title}
                    </p>

                    {task.description && (
                      <p className="text-xs sm:text-sm text-[#77788A] leading-relaxed">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs pt-0.5">
                      <span className={priorityLabelColor}>{task.priority} priority</span>
                      <span className="text-[#CBD0E0]" aria-hidden="true">
                        ·
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 ${
                          isOverdue
                            ? 'text-red-600 font-medium'
                            : isDueToday
                              ? 'text-[#635BFF] font-medium'
                              : 'text-[#77788A]'
                        }`}
                      >
                        {isOverdue ? (
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Calendar className="w-3.5 h-3.5 shrink-0" />
                        )}
                        {isOverdue
                          ? `Overdue (${formatReadableDate(task.dueDate)})`
                          : `Due ${formatReadableDate(task.dueDate)}`}
                      </span>
                      <span className="text-[#CBD0E0]" aria-hidden="true">
                        ·
                      </span>
                      <span className={task.completed ? 'text-emerald-700 font-medium' : 'text-[#77788A]'}>
                        {task.completed ? 'Completed' : 'Pending'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(task)}
                    className="p-2 rounded-lg text-[#77788A] hover:text-[#202033] hover:bg-[#EEEAFE]/50 transition-colors cursor-pointer"
                    aria-label={`Edit ${task.title}`}
                    title="Edit task"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTaskToDelete(task)}
                    className="p-2 rounded-lg text-[#77788A] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    aria-label={`Delete ${task.title}`}
                    title="Delete task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Task Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#202033]/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-modal-title"
        >
          <div className="bg-white w-full max-w-lg rounded-2xl border border-[#E6E8F0] shadow-xl p-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E6E8F0]">
              <h2 id="task-modal-title" className="font-display text-lg font-semibold text-[#202033]">
                {editingTask ? 'Edit Task' : 'Add New Task'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#77788A] hover:text-[#202033] hover:bg-[#F8F9FC]"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTask} noValidate className="mt-5 space-y-4">
              <div>
                <label htmlFor="task-title" className="block text-sm font-medium text-[#202033] mb-1.5">
                  Task title <span className="text-red-600">*</span>
                </label>
                <input
                  id="task-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Complete Calculus Homework 5"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                />
                {formErrors.title && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.title}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="task-description"
                  className="block text-sm font-medium text-[#202033] mb-1.5"
                >
                  Description <span className="text-xs font-normal text-[#77788A]">(optional)</span>
                </label>
                <textarea
                  id="task-description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add chapter numbers, portal link notes, or details..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="task-priority"
                    className="block text-sm font-medium text-[#202033] mb-1.5"
                  >
                    Priority
                  </label>
                  <select
                    id="task-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="task-due"
                    className="block text-sm font-medium text-[#202033] mb-1.5"
                  >
                    Due date <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="task-due"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                  />
                  {formErrors.dueDate && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.dueDate}</p>
                  )}
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E6E8F0]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#202033] border border-[#E6E8F0] rounded-xl hover:bg-[#F8F9FC] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl cursor-pointer"
                >
                  {editingTask ? 'Save Changes' : 'Add Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        title="Delete task?"
        message={
          taskToDelete
            ? `Are you sure you want to permanently delete "${taskToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
}

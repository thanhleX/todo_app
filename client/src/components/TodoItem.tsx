'use client';

import { useState } from 'react';
import {
  Todo,
  TodoPriority,
  TodoStatus,
  UpdateTodoPayload,
} from '@/types/todo';
import { updateTodo, deleteTodo } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import ConfirmModal from './ConfirmModal';
import EditTodoModal from './EditTodoModal';

interface TodoItemProps {
  todo: Todo;
  onUpdate: (updatedTodo: Todo) => void;
  onDelete: (id: number) => void;
}

const PRIORITY_STYLES: Record<TodoPriority, string> = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-amber-100 text-amber-800',
  high: 'bg-rose-100 text-rose-800',
};

const STATUS_LABELS: Record<TodoStatus, string> = {
  todo: 'Todo',
  in_progress: 'In Progress',
  done: 'Done',
};

export default function TodoItem({ todo, onUpdate, onDelete }: TodoItemProps) {
  const [loading, setLoading] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const { addToast } = useToast();

  const isOverdue =
    todo.dueDate !== null &&
    todo.status !== 'done' &&
    new Date(todo.dueDate).getTime() < Date.now();

  const handleToggle = async () => {
    setLoading(true);
    try {
      const updated = await updateTodo(todo.id, {
        isCompleted: !todo.isCompleted,
      });
      onUpdate(updated);
      addToast(
        updated.isCompleted ? 'Task completed!' : 'Task reopened',
        'success',
      );
    } catch (error) {
      console.error('Failed to update todo', error);
      addToast('Failed to update todo', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (nextStatus: TodoStatus) => {
    setLoading(true);
    try {
      const updated = await updateTodo(todo.id, { status: nextStatus });
      onUpdate(updated);
      addToast(`Moved to ${STATUS_LABELS[nextStatus]}`, 'success');
    } catch (error) {
      console.error('Failed to change status', error);
      addToast('Failed to update status', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = async (id: number, updates: UpdateTodoPayload) => {
    const updated = await updateTodo(id, updates);
    onUpdate(updated);
    addToast('Task updated', 'success');
  };

  const handleConfirmDelete = async () => {
    setLoading(true);
    try {
      await deleteTodo(todo.id);
      setShowDeleteModal(false);
      onDelete(todo.id);
      addToast('Task deleted', 'info');
    } catch (error) {
      console.error('Failed to delete todo', error);
      addToast('Failed to delete todo', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div
        className={`rounded-xl border p-4 shadow-sm transition-colors ${
          todo.status === 'done'
            ? 'border-gray-200 bg-gray-50'
            : 'border-gray-200 bg-white hover:border-indigo-200'
        }`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <input
              type="checkbox"
              checked={todo.isCompleted}
              onChange={handleToggle}
              disabled={loading}
              aria-label={`Mark ${todo.title} as complete`}
              className="mt-1 h-4 w-4 cursor-pointer rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-base font-medium break-words ${
                    todo.status === 'done'
                      ? 'text-gray-400 line-through'
                      : 'text-gray-900'
                  }`}
                >
                  {todo.title}
                </span>
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${PRIORITY_STYLES[todo.priority]}`}
                >
                  {todo.priority}
                </span>
                {todo.dueDate && (
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                      isOverdue
                        ? 'bg-red-100 text-red-700'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    {isOverdue ? 'Overdue: ' : 'Due: '}
                    {new Date(todo.dueDate).toLocaleDateString()}
                  </span>
                )}
              </div>

              {todo.description && (
                <p className="mt-1 text-sm text-gray-600 break-words">
                  {todo.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <select
              value={todo.status}
              onChange={(e) => handleStatusChange(e.target.value as TodoStatus)}
              disabled={loading}
              aria-label="Task status"
              className="rounded-lg border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="todo">Todo</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>

            <button
              type="button"
              onClick={() => setShowEditModal(true)}
              disabled={loading}
              className="rounded-lg border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              disabled={loading}
              className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              Delete
            </button>
          </div>
        </div>
      </div>

      {showEditModal && (
        <EditTodoModal
          todo={todo}
          onSave={handleSaveEdit}
          onClose={() => setShowEditModal(false)}
        />
      )}

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Task"
        message={`Are you sure you want to delete "${todo.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={loading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </>
  );
}

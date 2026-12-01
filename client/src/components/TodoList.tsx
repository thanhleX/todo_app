'use client';

import { useCallback, useEffect, useState } from 'react';
import { getTodos, getTodoStats } from '@/lib/api';
import {
  PaginationMeta,
  SortOrder,
  Todo,
  TodoPriority,
  TodoSortBy,
  TodoStats,
  TodoStatus,
} from '@/types/todo';
import TodoItem from './TodoItem';
import AddTodo from './AddTodo';
import { useToast } from '@/context/ToastContext';

const DEFAULT_META: PaginationMeta = {
  total: 0,
  page: 1,
  limit: 8,
  totalPages: 1,
};

const DEFAULT_STATS: TodoStats = {
  total: 0,
  todo: 0,
  inProgress: 0,
  done: 0,
  overdue: 0,
};

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [stats, setStats] = useState<TodoStats>(DEFAULT_STATS);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TodoStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TodoPriority | ''>('');
  const [sortBy, setSortBy] = useState<TodoSortBy>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('DESC');
  const [page, setPage] = useState(1);

  const { addToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchStats = useCallback(async () => {
    try {
      const data = await getTodoStats();
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getTodos({
        search: debouncedSearch,
        status: statusFilter,
        priority: priorityFilter,
        sortBy,
        sortOrder,
        page,
        limit: 8,
      });
      setTodos(result.data);
      setMeta(result.meta);
    } catch (err) {
      console.error(err);
      addToast('Failed to load todos. Is the backend running?', 'error');
    } finally {
      setLoading(false);
    }
  }, [
    addToast,
    debouncedSearch,
    page,
    priorityFilter,
    sortBy,
    sortOrder,
    statusFilter,
  ]);

  useEffect(() => {
    void fetchTodos();
  }, [fetchTodos]);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  const handleAdd = () => {
    setPage(1);
    void fetchTodos();
    void fetchStats();
  };

  const handleUpdate = (updatedTodo: Todo) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === updatedTodo.id ? updatedTodo : t)),
    );
    void fetchStats();
  };

  const handleDelete = () => {
    if (todos.length === 1 && page > 1) {
      setPage((p) => p - 1);
    } else {
      void fetchTodos();
    }
    void fetchStats();
  };

  return (
    <div className="mx-auto max-w-4xl rounded-2xl bg-white p-6 shadow-lg">
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-xl bg-gray-50 p-3 text-center">
          <p className="text-xs font-medium uppercase text-gray-500">Total</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-3 text-center">
          <p className="text-xs font-medium uppercase text-slate-500">Todo</p>
          <p className="mt-1 text-2xl font-bold text-slate-700">{stats.todo}</p>
        </div>
        <div className="rounded-xl bg-indigo-50 p-3 text-center">
          <p className="text-xs font-medium uppercase text-indigo-600">
            In Progress
          </p>
          <p className="mt-1 text-2xl font-bold text-indigo-700">
            {stats.inProgress}
          </p>
        </div>
        <div className="rounded-xl bg-emerald-50 p-3 text-center">
          <p className="text-xs font-medium uppercase text-emerald-600">Done</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {stats.done}
          </p>
        </div>
        <div className="col-span-2 rounded-xl bg-rose-50 p-3 text-center sm:col-span-1">
          <p className="text-xs font-medium uppercase text-rose-600">Overdue</p>
          <p className="mt-1 text-2xl font-bold text-rose-700">
            {stats.overdue}
          </p>
        </div>
      </div>

      <AddTodo onAdd={handleAdd} />

      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-4">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search tasks..."
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none"
        />

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as TodoStatus | '');
            setPage(1);
          }}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="todo">Todo</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => {
            setPriorityFilter(e.target.value as TodoPriority | '');
            setPage(1);
          }}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Priorities</option>
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>

        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as TodoSortBy);
              setPage(1);
            }}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="createdAt">Created</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
            <option value="title">Title</option>
          </select>
          <button
            type="button"
            onClick={() => {
              setSortOrder((prev) => (prev === 'DESC' ? 'ASC' : 'DESC'));
              setPage(1);
            }}
            className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
            title="Toggle sort direction"
          >
            {sortOrder === 'DESC' ? 'Desc' : 'Asc'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 py-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-16 animate-pulse rounded-xl bg-gray-100"
            />
          ))}
        </div>
      ) : todos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 py-10 text-center">
          <p className="text-sm font-medium text-gray-500">
            No tasks match your current view.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {meta.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4 text-sm text-gray-600">
          <span>
            Showing page {meta.page} of {meta.totalPages} ({meta.total} tasks)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-gray-300 px-3 py-1.5 font-medium hover:bg-gray-50 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-gray-300 px-3 py-1.5 font-medium hover:bg-gray-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

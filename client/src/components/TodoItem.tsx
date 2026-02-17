'use client';

import { Todo } from '@/types/todo';
import { updateTodo, deleteTodo } from '@/lib/api';
import { useState } from 'react';
import { useToast } from '@/context/ToastContext';

interface TodoItemProps {
    todo: Todo;
    onUpdate: (updatedTodo: Todo) => void;
    onDelete: (id: number) => void;
}

export default function TodoItem({ todo, onUpdate, onDelete }: TodoItemProps) {
    const [loading, setLoading] = useState(false);
    const { addToast } = useToast();

    const handleToggle = async () => {
        setLoading(true);
        try {
            const updated = await updateTodo(todo.id, { isCompleted: !todo.isCompleted });
            onUpdate(updated);
            addToast(updated.isCompleted ? 'Task completed!' : 'Task active', 'success');
        } catch (error) {
            console.error('Failed to update todo', error);
            addToast('Failed to update todo', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this task?')) return;
        setLoading(true);
        try {
            await deleteTodo(todo.id);
            onDelete(todo.id);
            addToast('Task deleted', 'info');
        } catch (error) {
            console.error('Failed to delete todo', error);
            setLoading(false);
            addToast('Failed to delete todo', 'error');
        }
    };

    return (
        <div className={`flex items-center justify-between p-3 mb-2 bg-white rounded-lg shadow-sm border ${todo.isCompleted ? 'bg-gray-50' : ''}`}>
            <div className="flex items-center gap-3 overflow-hidden">
                <input
                    type="checkbox"
                    checked={todo.isCompleted}
                    onChange={handleToggle}
                    disabled={loading}
                    className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                />
                <span className={`text-lg truncate ${todo.isCompleted ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                    {todo.title}
                </span>
            </div>
            <button
                onClick={handleDelete}
                disabled={loading}
                className="ml-2 px-2 py-1 text-sm text-red-500 hover:text-red-700 disabled:opacity-50"
            >
                Delete
            </button>
        </div>
    );
}

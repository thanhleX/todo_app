'use client';

import { useState } from 'react';
import { createTodo } from '@/lib/api';
import { Todo } from '@/types/todo';
import { useToast } from '@/context/ToastContext';

interface AddTodoProps {
    onAdd: (todo: Todo) => void;
}

export default function AddTodo({ onAdd }: AddTodoProps) {
    const [title, setTitle] = useState('');
    const [loading, setLoading] = useState(false);
    const { addToast } = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;

        setLoading(true);
        try {
            const newTodo = await createTodo(title);
            onAdd(newTodo);
            setTitle('');
            addToast('Task added successfully!', 'success');
        } catch (error) {
            console.error('Failed to add todo', error);
            addToast('Failed to add todo', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
            <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Add a new task..."
                className="flex-1 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                disabled={loading}
            />
            <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-colors"
            >
                {loading ? 'Adding...' : 'Add'}
            </button>
        </form>
    );
}

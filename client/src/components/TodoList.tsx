'use client';

import { useEffect, useState } from 'react';
import { getTodos } from '@/lib/api';
import { Todo } from '@/types/todo';
import TodoItem from './TodoItem';
import AddTodo from './AddTodo';
import { useToast } from '@/context/ToastContext';

export default function TodoList() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [loading, setLoading] = useState(true);
    const { addToast } = useToast();

    useEffect(() => {
        fetchTodos();
    }, []);

    const fetchTodos = async () => {
        try {
            const data = await getTodos();
            setTodos(data);
        } catch (err) {
            console.error(err);
            addToast('Failed to load todos. Is the backend running?', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = (newTodo: Todo) => {
        setTodos([newTodo, ...todos]);
    };

    const handleUpdate = (updatedTodo: Todo) => {
        setTodos(todos.map((t) => (t.id === updatedTodo.id ? updatedTodo : t)));
    };

    const handleDelete = (id: number) => {
        setTodos(todos.filter((t) => t.id !== id));
    };

    if (loading) return <div className="text-center py-10">Loading tasks...</div>;

    return (
        <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-xl shadow-lg">
            <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">My Tasks</h1>

            <AddTodo onAdd={handleAdd} />

            <div className="space-y-2">
                {todos.length === 0 ? (
                    <p className="text-center text-gray-400 py-4">No tasks yet. Add one above!</p>
                ) : (
                    todos.map((todo) => (
                        <TodoItem
                            key={todo.id}
                            todo={todo}
                            onUpdate={handleUpdate}
                            onDelete={handleDelete}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

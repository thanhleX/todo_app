import TodoList from '@/components/TodoList';

export default function Home() {
    return (
        <main className="min-h-screen bg-gray-100 py-10 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-extrabold text-blue-600 mb-2">Todo App Fullstack</h1>
                    <p className="text-gray-600">Next.js + NestJS + MySQL</p>
                </div>

                <TodoList />
            </div>
        </main>
    );
}

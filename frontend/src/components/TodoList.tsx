import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { todoAPI } from '../services/api';
import type { Todo, TodoCreate } from '../types';

const TodoList: React.FC = () => {
  const { user, logout } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const data = await todoAPI.getAll();
      setTodos(data);
    } catch (err: any) {
      setError('Failed to load todos');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    setCreating(true);
    setError('');

    try {
      const todoData: TodoCreate = {
        title: newTodo,
        description: newDescription || undefined,
        completed: false,
      };
      const created = await todoAPI.create(todoData);
      setTodos([created, ...todos]);
      setNewTodo('');
      setNewDescription('');
    } catch (err: any) {
      setError('Failed to create todo');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleComplete = async (todo: Todo) => {
    try {
      const updated = await todoAPI.update(todo.id, { completed: !todo.completed });
      setTodos(todos.map((t) => (t.id === todo.id ? updated : t)));
    } catch (err: any) {
      setError('Failed to update todo');
    }
  };

  const handleDeleteTodo = async (id: number) => {
    try {
      await todoAPI.delete(id);
      setTodos(todos.filter((t) => t.id !== id));
    } catch (err: any) {
      setError('Failed to delete todo');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary">
      <nav className="bg-white border-b border-border shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-text">My Todos</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Welcome, {user?.username}!</span>
            <button
              onClick={logout}
              className="px-4 py-2 text-sm text-error hover:bg-red-50 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-error rounded-lg text-error text-sm">
            {error}
          </div>
        )}

        <div className="bg-white p-6 rounded-lg shadow-md border border-border mb-8">
          <h2 className="text-xl font-semibold text-text mb-4">Create New Todo</h2>
          <form onSubmit={handleCreateTodo}>
            <div className="mb-4">
              <input
                type="text"
                placeholder="What needs to be done?"
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                required
                disabled={creating}
              />
            </div>
            <div className="mb-4">
              <textarea
                placeholder="Description (optional)"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                rows={3}
                disabled={creating}
              />
            </div>
            <button
              type="submit"
              disabled={creating || !newTodo.trim()}
              className="w-full bg-primary text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {creating ? 'Creating...' : 'Add Todo'}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          {todos.length === 0 ? (
            <div className="bg-white p-8 rounded-lg shadow-md border border-border text-center">
              <p className="text-gray-500">No todos yet. Create your first one!</p>
            </div>
          ) : (
            todos.map((todo) => (
              <div
                key={todo.id}
                className="bg-white p-6 rounded-lg shadow-md border border-border hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggleComplete(todo)}
                    className="mt-1 w-5 h-5 text-accent border-border rounded focus:ring-2 focus:ring-primary cursor-pointer"
                  />
                  <div className="flex-1">
                    <h3
                      className={`text-lg font-semibold ${
                        todo.completed ? 'line-through text-gray-400' : 'text-text'
                      }`}
                    >
                      {todo.title}
                    </h3>
                    {todo.description && (
                      <p
                        className={`mt-1 text-sm ${
                          todo.completed ? 'line-through text-gray-300' : 'text-gray-600'
                        }`}
                      >
                        {todo.description}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-gray-400">
                      Created {new Date(todo.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteTodo(todo.id)}
                    className="text-error hover:bg-red-50 p-2 rounded-lg transition-colors"
                    title="Delete todo"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TodoList;

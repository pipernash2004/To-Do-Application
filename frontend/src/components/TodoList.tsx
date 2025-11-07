import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { todoAPI } from '../services/api';
import type { Todo, TodoCreate } from '../types';

const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString() : '';

const TodoList: React.FC = () => {
  const { user, logout } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingDesc, setEditingDesc] = useState('');
  const editInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await todoAPI.getAll();
      setTodos(data);
    } catch {
      setError('Failed to load todos. Try reloading.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    setError('');

    const payload: TodoCreate = {
      title: title.trim(),
      description: description?.trim() || undefined,
      completed: false,
    };

    try {
      const tempId = Date.now() * -1;
      const optimistic: Todo = {
        id: tempId,
        title: payload.title,
        description: payload.description,
        completed: false,
        created_at: new Date().toISOString(),
        user_id: user?.id || 0,
      };
      setTodos((s) => [optimistic, ...s]);
      setTitle('');
      setDescription('');

      const created = await todoAPI.create(payload);
      setTodos((s) => s.map((t) => (t.id === tempId ? created : t)));
    } catch {
      setError('Failed to create todo.');
      setTodos((s) => s.filter((t) => t.id > 0));
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (t: Todo) => {
    setError('');
    setTodos((s) => s.map((x) => (x.id === t.id ? { ...x, completed: !x.completed } : x)));
    try {
      const updated = await todoAPI.update(t.id, { completed: !t.completed });
      setTodos((s) => s.map((x) => (x.id === t.id ? updated : x)));
    } catch {
      setError('Failed to update todo.');
      setTodos((s) => s.map((x) => (x.id === t.id ? t : x)));
    }
  };

  const handleDelete = async (id: number) => {
    setError('');
    const snapshot = todos;
    setTodos((s) => s.filter((t) => t.id !== id));
    try {
      await todoAPI.delete(id);
    } catch {
      setError('Failed to delete todo.');
      setTodos(snapshot);
    }
  };

  const startEdit = (t: Todo) => {
    setEditingId(t.id);
    setEditingTitle(t.title);
    setEditingDesc(t.description || '');
    setTimeout(() => editInputRef.current?.focus(), 0);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingTitle('');
    setEditingDesc('');
  };

  const saveEdit = async (id: number) => {
    if (!editingTitle.trim()) {
      setError('Title cannot be empty.');
      return;
    }
    setError('');
    const original = todos.find((t) => t.id === id);
    if (!original) return;

    const updatedPayload = {
      title: editingTitle.trim(),
      description: editingDesc.trim() || undefined,
    };

    setTodos((s) => s.map((t) => (t.id === id ? { ...t, ...updatedPayload } : t)));
    cancelEdit();

    try {
      const updated = await todoAPI.update(id, updatedPayload);
      setTodos((s) => s.map((t) => (t.id === id ? updated : t)));
    } catch {
      setError('Failed to save changes.');
      setTodos((s) => s.map((t) => (t.id === id ? original : t)));
    }
  };

  const markAllCompleted = async () => {
    setError('');
    const snapshot = todos;
    setTodos((s) => s.map((t) => ({ ...t, completed: true })));
    try {
      await Promise.all(todos.map((t) => (t.completed ? Promise.resolve() : todoAPI.update(t.id, { completed: true }))));
      fetchTodos();
    } catch {
      setError('Failed to mark all completed.');
      setTodos(snapshot);
    }
  };

  const clearCompleted = async () => {
    setError('');
    const snapshot = todos;
    setTodos((s) => s.filter((t) => !t.completed));
    try {
      await Promise.all(snapshot.filter((t) => t.completed).map((t) => todoAPI.delete(t.id)));
    } catch {
      setError('Failed to clear completed.');
      setTodos(snapshot);
    }
  };

  const visible = todos
    .filter((t) => (filter === 'all' ? true : filter === 'active' ? !t.completed : t.completed))
    .filter((t) => {
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q);
    });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-900">Checklist</h1>
            <p className="text-sm text-gray-500 hidden sm:block">Organize your tasks efficiently</p>
          </div>
          <div className="flex items-center gap-3 mt-2 sm:mt-0">
            <input
              type="search"
              placeholder="Search tasks..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="px-3 py-2 border rounded-md text-sm w-48 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
            />
            <span className="text-sm text-gray-600 hidden sm:block">Hi, <span className="font-medium">{user?.username}</span></span>
            <button
              onClick={logout}
              className="px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Controls */}
        <section className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="md:col-span-2 bg-white p-5 rounded-lg shadow-md border">
            <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 flex flex-col gap-2">
                <input
                  type="text"
                  placeholder="New task"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                  disabled={creating}
                />
                <textarea
                  placeholder="Description (optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement;
                    target.style.height = 'auto';
                    target.style.height = target.scrollHeight + 'px';
                  }}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm resize-none transition"
                  disabled={creating}
                />
              </div>
              <div className="flex gap-2 items-center mt-2 sm:mt-0">
                <button
                  type="submit"
                  disabled={creating || !title.trim()}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-60 transition"
                >
                  {creating ? 'Adding...' : 'Add'}
                </button>
                <button
                  type="button"
                  onClick={() => { setTitle(''); setDescription(''); }}
                  className="px-3 py-2 border rounded-md text-sm hover:bg-gray-50 transition"
                >
                  Clear
                </button>
              </div>
            </form>
          </div>

          <div className="flex gap-2 justify-end items-center flex-wrap">
            <div className="bg-white p-2 rounded-md shadow-md border flex items-center gap-1">
              {(['all', 'active', 'completed'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 text-sm rounded transition ${
                    filter === f ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            <div className="flex gap-2 flex-wrap">
              <button onClick={markAllCompleted} className="text-sm px-3 py-1 rounded-md border hover:bg-gray-50 transition">Mark all</button>
              <button onClick={clearCompleted} className="text-sm px-3 py-1 rounded-md border text-red-600 hover:bg-red-50 transition">Clear done</button>
            </div>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
            {error}
          </div>
        )}

        {/* Todo List */}
        <section className="space-y-3">
          {visible.length === 0 ? (
            <div className="bg-white p-8 rounded-lg shadow-md border text-center text-gray-500">
              Nothing here — add your first task.
            </div>
          ) : (
            visible.map((t) => (
              <article
                key={t.id}
                className="bg-white p-4 rounded-lg shadow-md border flex gap-4 items-start hover:shadow-lg transition-all duration-300 ease-in-out"
              >
                <input
                  type="checkbox"
                  checked={t.completed}
                  onChange={() => handleToggle(t)}
                  className="w-5 h-5 mt-1 cursor-pointer"
                  aria-label={`Mark ${t.title} as ${t.completed ? 'incomplete' : 'complete'}`}
                />

                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  {editingId === t.id ? (
                    <div className="flex flex-col gap-2">
                      <input
                        ref={editInputRef}
                        className="w-full px-2 py-1 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                      />
                      <textarea
                        className="w-full px-2 py-1 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm resize-none transition"
                        value={editingDesc}
                        onChange={(e) => setEditingDesc(e.target.value)}
                        onInput={(e) => {
                          const target = e.target as HTMLTextAreaElement;
                          target.style.height = 'auto';
                          target.style.height = target.scrollHeight + 'px';
                        }}
                      />
                      <div className="flex gap-2 mt-1">
                        <button onClick={() => saveEdit(t.id)} className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition">Save</button>
                        <button onClick={cancelEdit} className="px-3 py-1 border rounded-md text-sm hover:bg-gray-100 transition">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h3 className={`text-md font-medium ${t.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                        {t.title}
                      </h3>
                      {t.description && (
                        <p className={`text-sm ${t.completed ? 'line-through text-gray-300' : 'text-gray-600'}`}>
                          {t.description}
                        </p>
                      )}
                      <div className="mt-2 flex items-center justify-between gap-4">
                        <time className="text-xs text-gray-400">{formatDate(t.created_at)}</time>
                        <div className="flex items-center gap-2">
                          <button onClick={() => startEdit(t)} className="text-sm px-2 py-1 hover:bg-gray-50 rounded text-gray-600 transition">Edit</button>
                          <button onClick={() => handleDelete(t.id)} className="text-sm px-2 py-1 hover:bg-red-50 rounded text-red-600 transition">Delete</button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </article>
            ))
          )}
        </section>
      </main>
    </div>
  );
};

export default TodoList;

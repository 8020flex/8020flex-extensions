/**
 * TodoPage - Full Page Todo List Component
 *
 * This component displays a full-page todo list with filtering,
 * sorting, and complete CRUD functionality. It's registered to the
 * EXTENSION_PAGE slot and rendered at /todos.
 *
 * Features:
 * - Full todo list (not limited like widget)
 * - Filter by status (all, pending, completed)
 * - Filter by priority (all, high, medium, low)
 * - Inline editing
 * - Bulk actions
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';

// =============================================================================
// Types
// =============================================================================

interface Todo {
  id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  due_date?: string;
  created_at: string;
  updated_at: string;
}

interface TodoStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  by_priority: Record<string, number>;
}

interface TodoPageProps {
  extensionId: string;
  slotId?: string;
  route?: string;
}

type FilterStatus = 'all' | 'pending' | 'completed';
type FilterPriority = 'all' | 'high' | 'medium' | 'low';

// =============================================================================
// Priority Badge Component
// =============================================================================

const priorityColors: Record<string, string> = {
  low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  high: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
};

function PriorityBadge({ priority }: { priority: string }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
        priorityColors[priority] || priorityColors.medium
      }`}
    >
      {priority}
    </span>
  );
}

// =============================================================================
// Todo Item Component (Full Page Version)
// =============================================================================

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Todo>) => void;
}

function TodoItem({ todo, onToggle, onDelete, onUpdate }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDescription, setEditDescription] = useState(todo.description || '');
  const [editPriority, setEditPriority] = useState(todo.priority);

  const handleSave = () => {
    onUpdate(todo.id, {
      title: editTitle,
      description: editDescription || undefined,
      priority: editPriority,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(todo.title);
    setEditDescription(todo.description || '');
    setEditPriority(todo.priority);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="p-4 rounded-lg border bg-card">
        <div className="space-y-3">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Todo title"
          />
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            placeholder="Description (optional)"
            rows={2}
          />
          <div className="flex items-center gap-4">
            <select
              value={editPriority}
              onChange={(e) => setEditPriority(e.target.value as Todo['priority'])}
              className="px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
            <div className="flex-1" />
            <button
              onClick={handleCancel}
              className="px-3 py-1.5 rounded-md text-sm hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!editTitle.trim()}
              className="px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex items-start gap-3 p-4 rounded-lg border transition-colors ${
        todo.completed
          ? 'bg-muted/50 border-muted'
          : 'bg-card border-border hover:border-primary/50'
      }`}
    >
      {/* Checkbox */}
      <button
        onClick={() => onToggle(todo.id, !todo.completed)}
        className={`flex-shrink-0 w-5 h-5 mt-0.5 rounded border-2 flex items-center justify-center transition-colors ${
          todo.completed
            ? 'bg-primary border-primary text-primary-foreground'
            : 'border-muted-foreground hover:border-primary'
        }`}
        aria-label={todo.completed ? 'Mark incomplete' : 'Mark complete'}
      >
        {todo.completed && (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p
            className={`font-medium ${
              todo.completed ? 'line-through text-muted-foreground' : 'text-foreground'
            }`}
          >
            {todo.title}
          </p>
          <PriorityBadge priority={todo.priority} />
        </div>
        {todo.description && (
          <p className="mt-1 text-sm text-muted-foreground">{todo.description}</p>
        )}
        <p className="mt-2 text-xs text-muted-foreground">
          Created {new Date(todo.created_at).toLocaleDateString()}
          {todo.due_date && ` • Due ${new Date(todo.due_date).toLocaleDateString()}`}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => setIsEditing(true)}
          className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Edit todo"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
        </button>
        <button
          onClick={() => onDelete(todo.id)}
          className="p-1.5 text-muted-foreground hover:text-destructive transition-colors"
          aria-label="Delete todo"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
  );
}

// =============================================================================
// Add Todo Form (Full Page Version)
// =============================================================================

interface AddTodoFormProps {
  onAdd: (title: string, description?: string, priority?: string) => void;
  isLoading: boolean;
}

function AddTodoForm({ onAdd, isLoading }: AddTodoFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<string>('medium');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onAdd(title.trim(), description.trim() || undefined, priority);
      setTitle('');
      setDescription('');
      setPriority('medium');
      setIsExpanded(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border bg-card p-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          className="flex-1 px-3 py-2 rounded-md border border-input bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          disabled={isLoading}
          onFocus={() => setIsExpanded(true)}
        />
        <button
          type="submit"
          disabled={!title.trim() || isLoading}
          className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Add Todo
        </button>
      </div>

      {isExpanded && (
        <div className="mt-3 flex gap-3">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a description (optional)"
            className="flex-1 px-3 py-2 rounded-md border border-input bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            disabled={isLoading}
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            disabled={isLoading}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      )}
    </form>
  );
}

// =============================================================================
// Filter Bar
// =============================================================================

interface FilterBarProps {
  statusFilter: FilterStatus;
  priorityFilter: FilterPriority;
  onStatusChange: (status: FilterStatus) => void;
  onPriorityChange: (priority: FilterPriority) => void;
  stats: TodoStats | null;
}

function FilterBar({
  statusFilter,
  priorityFilter,
  onStatusChange,
  onPriorityChange,
  stats,
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {/* Status filter */}
      <div className="flex items-center gap-1 rounded-lg border bg-card p-1">
        {(['all', 'pending', 'completed'] as FilterStatus[]).map((status) => (
          <button
            key={status}
            onClick={() => onStatusChange(status)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              statusFilter === status
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
            {stats && status === 'all' && ` (${stats.total})`}
            {stats && status === 'pending' && ` (${stats.pending})`}
            {stats && status === 'completed' && ` (${stats.completed})`}
          </button>
        ))}
      </div>

      {/* Priority filter */}
      <select
        value={priorityFilter}
        onChange={(e) => onPriorityChange(e.target.value as FilterPriority)}
        className="px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      >
        <option value="all">All Priorities</option>
        <option value="high">High Priority</option>
        <option value="medium">Medium Priority</option>
        <option value="low">Low Priority</option>
      </select>
    </div>
  );
}

// =============================================================================
// Main Page Component
// =============================================================================

export function TodoPage({ extensionId }: TodoPageProps) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [stats, setStats] = useState<TodoStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<FilterPriority>('all');

  // API base URL
  const apiBase =
    typeof window !== 'undefined' && window.location.hostname !== 'localhost'
      ? `/ext/${extensionId}`
      : `http://localhost:8000/ext/${extensionId}`;

  // Fetch todos and stats
  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [todosRes, statsRes] = await Promise.all([
        fetch(`${apiBase}/todos?page_size=100`),
        fetch(`${apiBase}/stats`),
      ]);

      if (!todosRes.ok || !statsRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const todosData = await todosRes.json();
      const statsData = await statsRes.json();

      setTodos(todosData.items || []);
      setStats(statsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, [apiBase]);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Filter todos
  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      if (statusFilter === 'pending' && todo.completed) return false;
      if (statusFilter === 'completed' && !todo.completed) return false;
      if (priorityFilter !== 'all' && todo.priority !== priorityFilter) return false;
      return true;
    });
  }, [todos, statusFilter, priorityFilter]);

  // Add todo
  const handleAdd = async (title: string, description?: string, priority?: string) => {
    try {
      const res = await fetch(`${apiBase}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, priority: priority || 'medium' }),
      });

      if (!res.ok) throw new Error('Failed to create todo');
      fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add todo');
    }
  };

  // Toggle todo completion
  const handleToggle = async (todoId: string, completed: boolean) => {
    try {
      const res = await fetch(`${apiBase}/todos/${todoId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed }),
      });

      if (!res.ok) throw new Error('Failed to update todo');

      setTodos((prev) => prev.map((t) => (t.id === todoId ? { ...t, completed } : t)));

      const statsRes = await fetch(`${apiBase}/stats`);
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update');
      fetchData();
    }
  };

  // Update todo
  const handleUpdate = async (todoId: string, updates: Partial<Todo>) => {
    try {
      const res = await fetch(`${apiBase}/todos/${todoId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (!res.ok) throw new Error('Failed to update todo');

      setTodos((prev) => prev.map((t) => (t.id === todoId ? { ...t, ...updates } : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update');
      fetchData();
    }
  };

  // Delete todo
  const handleDelete = async (todoId: string) => {
    try {
      const res = await fetch(`${apiBase}/todos/${todoId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete todo');

      setTodos((prev) => prev.filter((t) => t.id !== todoId));

      const statsRes = await fetch(`${apiBase}/stats`);
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete');
      fetchData();
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Todos</h1>
        <p className="text-muted-foreground">Manage your tasks and stay organized</p>
      </div>

      {/* Add form */}
      <div className="mb-6">
        <AddTodoForm onAdd={handleAdd} isLoading={isLoading} />
      </div>

      {/* Filters */}
      <div className="mb-6">
        <FilterBar
          statusFilter={statusFilter}
          priorityFilter={priorityFilter}
          onStatusChange={setStatusFilter}
          onPriorityChange={setPriorityFilter}
          stats={stats}
        />
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-6 p-4 rounded-lg bg-destructive/10 text-destructive">
          {error}
          <button onClick={fetchData} className="ml-2 underline hover:no-underline">
            Retry
          </button>
        </div>
      )}

      {/* Loading state */}
      {isLoading && todos.length === 0 && (
        <div className="py-12 text-center text-muted-foreground">Loading todos...</div>
      )}

      {/* Empty state */}
      {!isLoading && filteredTodos.length === 0 && (
        <div className="py-12 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-muted mb-4">
            <svg
              className="w-6 h-6 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-foreground mb-1">No todos found</h3>
          <p className="text-muted-foreground">
            {statusFilter !== 'all' || priorityFilter !== 'all'
              ? 'Try adjusting your filters'
              : 'Create your first todo above'}
          </p>
        </div>
      )}

      {/* Todo list */}
      {filteredTodos.length > 0 && (
        <div className="space-y-3">
          {filteredTodos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onUpdate={handleUpdate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default TodoPage;

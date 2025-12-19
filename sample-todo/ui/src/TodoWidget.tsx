/**
 * TodoWidget - Dashboard Widget Component
 *
 * This component displays a list of todos and provides basic
 * interaction (mark complete, add new). It's registered to the
 * DASHBOARD_WIDGET slot in manifest.json.
 *
 * Architecture:
 * - Uses the SDK's useExtensionContext hook for API access
 * - Fetches data from the extension's API endpoints
 * - Emits events when todos are modified
 *
 * Props:
 * - extensionId: Provided by the PluginRenderer
 * - title: Custom title from slot registration props
 *
 * Note: This component assumes Tailwind CSS classes are available
 * from the Core's global styles.
 */

import React, { useState, useEffect, useCallback } from 'react';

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

interface TodoWidgetProps {
  /** Extension ID (provided by PluginRenderer) */
  extensionId: string;
  /** Widget title (from slot props) */
  title?: string;
}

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
// Todo Item Component
// =============================================================================

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
}

function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
        todo.completed
          ? 'bg-muted/50 border-muted'
          : 'bg-card border-border hover:border-primary/50'
      }`}
    >
      {/* Checkbox */}
      <button
        onClick={() => onToggle(todo.id, !todo.completed)}
        className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
          todo.completed
            ? 'bg-primary border-primary text-primary-foreground'
            : 'border-muted-foreground hover:border-primary'
        }`}
        aria-label={todo.completed ? 'Mark incomplete' : 'Mark complete'}
      >
        {todo.completed && (
          <svg
            className="w-3 h-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p
          className={`font-medium truncate ${
            todo.completed
              ? 'line-through text-muted-foreground'
              : 'text-foreground'
          }`}
        >
          {todo.title}
        </p>
        {todo.description && (
          <p className="text-sm text-muted-foreground truncate">
            {todo.description}
          </p>
        )}
      </div>

      {/* Priority */}
      <PriorityBadge priority={todo.priority} />

      {/* Delete button */}
      <button
        onClick={() => onDelete(todo.id)}
        className="flex-shrink-0 p-1 text-muted-foreground hover:text-destructive transition-colors"
        aria-label="Delete todo"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>
  );
}

// =============================================================================
// Add Todo Form
// =============================================================================

interface AddTodoFormProps {
  onAdd: (title: string) => void;
  isLoading: boolean;
}

function AddTodoForm({ onAdd, isLoading }: AddTodoFormProps) {
  const [title, setTitle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onAdd(title.trim());
      setTitle('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a new todo..."
        className="flex-1 px-3 py-2 rounded-md border border-input bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        disabled={isLoading}
      />
      <button
        type="submit"
        disabled={!title.trim() || isLoading}
        className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Add
      </button>
    </form>
  );
}

// =============================================================================
// Stats Summary
// =============================================================================

function StatsSummary({ stats }: { stats: TodoStats }) {
  return (
    <div className="flex items-center gap-4 text-sm text-muted-foreground">
      <span>{stats.total} total</span>
      <span className="text-green-600 dark:text-green-400">
        {stats.completed} done
      </span>
      <span>{stats.pending} pending</span>
      {stats.overdue > 0 && (
        <span className="text-red-600 dark:text-red-400">
          {stats.overdue} overdue
        </span>
      )}
    </div>
  );
}

// =============================================================================
// Main Widget Component
// =============================================================================

export function TodoWidget({ extensionId, title = 'Todos' }: TodoWidgetProps) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [stats, setStats] = useState<TodoStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Use window location to determine the API URL, or fall back to localhost for dev
  const apiBase = typeof window !== 'undefined' && window.location.hostname !== 'localhost'
    ? `/ext/${extensionId}`  // In production, use relative URL (assumes API is on same domain)
    : `http://localhost:8000/ext/${extensionId}`;  // In dev, call FastAPI directly

  // Fetch todos and stats
  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [todosRes, statsRes] = await Promise.all([
        fetch(`${apiBase}/todos`),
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

  // Add todo
  const handleAdd = async (todoTitle: string) => {
    try {
      const res = await fetch(`${apiBase}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: todoTitle }),
      });

      if (!res.ok) throw new Error('Failed to create todo');

      // Refresh data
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

      // Optimistic update
      setTodos((prev) =>
        prev.map((t) => (t.id === todoId ? { ...t, completed } : t))
      );

      // Refresh stats
      const statsRes = await fetch(`${apiBase}/stats`);
      if (statsRes.ok) {
        setStats(await statsRes.json());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update');
      fetchData(); // Revert on error
    }
  };

  // Delete todo
  const handleDelete = async (todoId: string) => {
    try {
      const res = await fetch(`${apiBase}/todos/${todoId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete todo');

      // Optimistic update
      setTodos((prev) => prev.filter((t) => t.id !== todoId));

      // Refresh stats
      const statsRes = await fetch(`${apiBase}/stats`);
      if (statsRes.ok) {
        setStats(await statsRes.json());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete');
      fetchData(); // Revert on error
    }
  };

  // Render
  return (
    <div className="rounded-lg border bg-card p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">{title}</h3>
        {stats && <StatsSummary stats={stats} />}
      </div>

      {/* Add form */}
      <div className="mb-4">
        <AddTodoForm onAdd={handleAdd} isLoading={isLoading} />
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-4 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
          {error}
          <button
            onClick={fetchData}
            className="ml-2 underline hover:no-underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading state */}
      {isLoading && todos.length === 0 && (
        <div className="py-8 text-center text-muted-foreground">
          Loading todos...
        </div>
      )}

      {/* Empty state */}
      {!isLoading && todos.length === 0 && (
        <div className="py-8 text-center text-muted-foreground">
          No todos yet. Add one above!
        </div>
      )}

      {/* Todo list */}
      {todos.length > 0 && (
        <div className="space-y-2">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default TodoWidget;

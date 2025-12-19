# Sample Todo Extension

> **Golden Template**: This extension demonstrates all features of the 8020flex extension system. Use it as a reference when building your own extensions.

A comprehensive sample extension that showcases:
- Extension lifecycle management
- Event-driven architecture
- REST API endpoints
- Dashboard widgets
- Configuration management
- Pydantic models for validation

## Quick Start

### Enable the Extension

```bash
# Via CLI
flex-cli ext enable com.8020flex.sample-todo

# Via API
curl -X POST http://localhost:8000/api/v1/extensions/com.8020flex.sample-todo/enable
```

### Test the API

```bash
# List todos
curl http://localhost:8000/ext/com.8020flex.sample-todo/todos

# Create a todo
curl -X POST http://localhost:8000/ext/com.8020flex.sample-todo/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "My first todo", "priority": "high"}'

# Get stats
curl http://localhost:8000/ext/com.8020flex.sample-todo/stats
```

## Directory Structure

```
sample-todo/
├── manifest.json          # Extension metadata and configuration
├── README.md              # This file
├── src/
│   ├── __init__.py        # Package exports
│   ├── extension.py       # Main extension class (TodoExtension)
│   └── models.py          # Pydantic models for todos
└── ui/
    ├── package.json       # UI dependencies
    ├── tsconfig.json      # TypeScript configuration
    ├── webpack.config.js  # Build configuration
    ├── src/
    │   ├── index.tsx      # Entry point (registers with Core)
    │   └── TodoWidget.tsx # Dashboard widget component
    └── dist/
        └── index.js       # Built bundle (after npm run build)
```

## Features Demonstrated

### 1. Extension Manifest (`manifest.json`)

The manifest defines everything the Core needs to know about your extension:

```json
{
  "id": "com.8020flex.sample-todo",
  "name": "Sample Todo",
  "version": "1.0.0",
  "permissions": ["read:db", "write:db", "listen:events", ...],
  "entry_point": "src.extension:TodoExtension",
  "ui_bundle": "ui/dist/index.js",
  "ui_slots": [...],
  "config_schema": {...}
}
```

**Key Fields:**
- `id`: Unique identifier (reverse domain notation)
- `permissions`: What the extension can access
- `entry_point`: Python path to the extension class
- `ui_bundle`: Path to the compiled React bundle
- `ui_slots`: Where to render UI components
- `config_schema`: JSON Schema for settings

### 2. Extension Lifecycle (`src/extension.py`)

```python
class TodoExtension(BaseExtension):
    def on_enable(self, context):
        """Called when enabled - initialize resources"""
        self._context = context
        self.logger.info("Extension enabled!")

    def on_disable(self):
        """Called when disabled - cleanup resources"""
        self._todos.clear()
```

**Context provides:**
- `context.logger`: Extension-specific logging
- `context.config`: Current configuration values
- `context.extension_id`: This extension's ID
- `context.emit_event()`: Publish events

### 3. Event Handling

Subscribe to events using the `@on_event` decorator:

```python
@on_event("todo.*")
async def handle_todo_event(self, event: Event):
    """Handle all todo-related events"""
    self.logger.info(f"Event: {event.name}, Payload: {event.payload}")

@on_event("entity.created", priority=50)
async def handle_entity(self, event: Event):
    """Handle entity creation with higher priority"""
    pass
```

**Event patterns:**
- `todo.created` - Exact match
- `todo.*` - Wildcard (matches todo.created, todo.updated, etc.)
- `*` - All events (requires admin permission)

### 4. API Routes

Register endpoints using the `@api_route` decorator:

```python
@api_route("/todos", methods=["GET"])
async def list_todos(self, request):
    """List all todos"""
    return TodoList(items=list(self._todos.values()))

@api_route("/todos", methods=["POST"])
async def create_todo(self, request):
    """Create a new todo"""
    body = await request.json()
    todo = Todo(**body)
    self._todos[str(todo.id)] = todo
    await self.emit_event("todo.created", {"id": str(todo.id)})
    return todo
```

Routes are mounted at: `GET /ext/{extension_id}/todos`

### 5. Configuration

Define settings in `config_schema`:

```json
{
  "config_schema": {
    "type": "object",
    "properties": {
      "max_items": {
        "type": "integer",
        "default": 10,
        "description": "Max items to show"
      }
    }
  },
  "config_defaults": {
    "max_items": 10
  }
}
```

Access in code:
```python
max_items = self.get_config("max_items", 10)
```

### 6. UI Components (`ui/src/TodoWidget.tsx`)

Create React components for dashboard slots:

```tsx
export function TodoWidget({ extensionId, title }: TodoWidgetProps) {
  const [todos, setTodos] = useState([]);

  // Fetch from extension API
  const fetchData = async () => {
    const res = await fetch(`/api/ext/${extensionId}/todos`);
    setTodos(await res.json());
  };

  return (
    <div className="rounded-lg border bg-card p-4">
      {/* Widget content */}
    </div>
  );
}
```

Register in `ui/src/index.tsx`:
```tsx
window.__8020flex_plugins.register('com.8020flex.sample-todo', {
  TodoWidget: TodoWidget
});
```

### 7. Pydantic Models (`src/models.py`)

Use Pydantic for data validation:

```python
class Todo(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    title: str = Field(..., min_length=1, max_length=200)
    priority: TodoPriority = TodoPriority.MEDIUM
    completed: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
```

## Building the UI

```bash
cd ui

# Install dependencies
npm install

# Build for production
npm run build

# Development server (hot reload)
npm run dev
```

## Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `max_items` | integer | 10 | Maximum todos to display |
| `show_completed` | boolean | true | Show completed todos |
| `default_priority` | enum | "medium" | Default priority for new todos |
| `notification_enabled` | boolean | false | Enable notifications |

Configure via API:
```bash
curl -X PUT http://localhost:8000/api/v1/extensions/com.8020flex.sample-todo/config \
  -H "Content-Type: application/json" \
  -d '{"max_items": 20, "notification_enabled": true}'
```

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/ext/.../todos` | List todos |
| POST | `/ext/.../todos` | Create todo |
| GET | `/ext/.../todos/{id}` | Get todo |
| PATCH | `/ext/.../todos/{id}` | Update todo |
| DELETE | `/ext/.../todos/{id}` | Delete todo |
| GET | `/ext/.../stats` | Get statistics |
| GET | `/ext/.../health` | Health check |

## Events Emitted

| Event | Payload | When |
|-------|---------|------|
| `todo.created` | `{id, title, priority}` | New todo created |
| `todo.updated` | `{id, fields}` | Todo updated |
| `todo.completed` | `{id, title}` | Todo marked complete |
| `todo.deleted` | `{id, title}` | Todo deleted |

## Best Practices Demonstrated

1. **Clean SDK Imports**: Only import from `sdk`, never from `core`
2. **Lifecycle Management**: Proper init in `on_enable`, cleanup in `on_disable`
3. **Event-Driven**: Use events for integration, not direct calls
4. **Type Safety**: Pydantic models for all data
5. **Configuration**: JSON Schema for settings with defaults
6. **Error Handling**: Graceful error handling in UI and API
7. **Documentation**: Comprehensive docstrings and README

## Current Status

> **All features are now working!** The extension system is fully functional.

### Feature Status

| Feature | Status | Notes |
|---------|--------|-------|
| Extension Discovery | ✅ Working | Core scans `/extensions` directory |
| Extension Enable/Disable | ✅ Working | Via API: `POST /api/v1/extensions/{id}/enable` |
| Backend API Routes | ✅ Working | GET/POST/PATCH/DELETE at `/ext/{id}/...` |
| Extension Configuration | ✅ Working | Via API: `PUT /api/v1/extensions/{id}/config` |
| Admin Extensions Page | ✅ Working | UI at `/admin/extensions` shows extension cards |
| Static File Serving | ✅ Working | UI bundles served at `/api/v1/extensions/{id}/ui/{file}` |
| Dashboard Widget | ✅ Working | TodoWidget renders on dashboard via slot system |
| Event Bus Integration | ✅ Working | `emit_event()` publishes to Redis Streams |
| Dynamic Component Loading | ✅ Working | Manifest-first hydration with React.lazy |

### Building the UI Bundle

```bash
cd extensions/sample-todo/ui
npm install
npm run build
```

This creates `dist/index.js` which registers the `TodoWidget` component.

### Recent Fixes (v1.0.1)

See [CHANGELOG.md](./CHANGELOG.md) for details on fixes made:

1. **React Version Compatibility** - Changed JSX runtime from `automatic` to `classic` to support both React 18 and React 19
2. **API URL Reference** - Fixed `process is not defined` error by using runtime URL detection instead of environment variables
3. **Event Publisher** - Core now passes event publisher to ExtensionManager, enabling `emit_event()` calls

## Troubleshooting

### Extension not loading?
1. Check manifest.json is valid JSON
2. Verify entry_point matches the class path
3. Check permissions are valid enum values
4. Look at API logs for detailed errors

### UI not rendering?
1. Run `npm run build` in the `ui/` directory
2. Check browser console for errors
3. Verify `ui_bundle` path in manifest
4. Ensure React is not bundled (it's external)

**Common errors and fixes:**

| Error | Cause | Fix |
|-------|-------|-----|
| `Cannot read properties of undefined (reading 'ReactCurrentOwner')` | React version mismatch | Use `runtime: 'classic'` in babel preset |
| `process is not defined` | Using `process.env` in UMD bundle | Use runtime URL detection instead |
| `Extension did not register any exports` | Bundle not calling `window.__8020flex_plugins.register()` | Check index.tsx exports |

### Events not firing?
1. Verify `emit:events` permission in manifest
2. Check event pattern matches
3. Look for handler errors in logs
4. Ensure API server was restarted after Core fixes

### API routes returning 404?
1. Ensure extension is enabled: `GET /api/v1/extensions/{id}`
2. Check the route path matches decorator: `/ext/{extension_id}/...`
3. Verify the method matches (GET vs POST)

### "Does not have event permission" error?
This means the ExtensionManager wasn't initialized with an event publisher. Ensure the Core has the fix from v1.0.1 (see CHANGELOG.md) and restart the API server.

## License

MIT - Use this as a template for your own extensions!

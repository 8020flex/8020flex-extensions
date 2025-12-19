"""
Sample Todo Extension - Main Extension Class.

This is the heart of the extension - the class that implements the
extension lifecycle and all features. This file serves as documentation
for how to build 8020flex extensions.

Key Concepts Demonstrated:
1. Extension Lifecycle (on_enable, on_disable)
2. Event Handling (@on_event decorator)
3. API Routes (@api_route decorator)
4. Configuration Access (self.get_config())
5. Logging (self.logger)
6. Event Emission (self.emit_event())

Architecture:
    Extensions are loaded dynamically by the ExtensionManager.
    The entry_point in manifest.json points to this class:
        "entry_point": "src.extension:TodoExtension"

    The Core will:
    1. Import this module
    2. Instantiate TodoExtension()
    3. Call on_enable(context) when enabled
    4. Register decorated methods (@on_event, @api_route)
    5. Call on_disable() when disabled
"""

import logging
from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import UUID

# SDK imports - Extensions should ONLY import from sdk, never from core
# This ensures a stable API and proper isolation
from sdk import BaseExtension, on_event, api_route, ExtensionHealthCheck, ExtensionHealthContext
from sdk.types import Event

# Local model imports
from .models import Todo, TodoCreate, TodoUpdate, TodoList, TodoStats, TodoPriority

# Module logger for development/debugging
logger = logging.getLogger(__name__)


class TodoExtension(BaseExtension):
    """
    Sample Todo Extension demonstrating all 8020flex extension features.

    This extension provides:
    - CRUD API for todo items
    - Dashboard widget for displaying todos
    - Event-driven integration with Core
    - Configurable behavior via settings

    The extension uses in-memory storage for simplicity. In a real extension,
    you would use the database session from context.db.

    Attributes:
        _todos: In-memory storage for todo items (keyed by UUID string)

    Example Usage:
        # Enable the extension
        flex-cli ext enable com.8020flex.sample-todo

        # Create a todo via API
        curl -X POST http://localhost:8000/ext/com.8020flex.sample-todo/todos \
            -H "Content-Type: application/json" \
            -d '{"title": "My first todo", "priority": "high"}'

        # List todos
        curl http://localhost:8000/ext/com.8020flex.sample-todo/todos
    """

    def __init__(self) -> None:
        """
        Initialize the extension.

        Note: Don't do any heavy initialization here!
        The extension might be instantiated but never enabled.
        Put setup code in on_enable() instead.
        """
        super().__init__()

        # In-memory todo storage (Dict[str, Todo])
        # In production, use self.context.db for persistent storage
        self._todos: Dict[str, Todo] = {}

        # Track extension metadata
        self._enable_time: Optional[datetime] = None

    # =========================================================================
    # LIFECYCLE METHODS
    # =========================================================================

    def on_enable(self, context) -> None:
        """
        Called when the extension is enabled.

        This is your main initialization point. The context provides:
        - context.logger: Extension-specific logger
        - context.config: Current configuration values
        - context.extension_id: This extension's ID
        - context.db: Database session (if permitted)
        - context.emit_event(): Publish events (if permitted)
        - context.http_client: HTTP client (if permitted)

        IMPORTANT:
        - Store the context for later use
        - Read and validate configuration
        - Initialize resources (connections, caches, etc.)
        - Do NOT block for long periods

        Args:
            context: ExtensionContext providing Core services
        """
        # Store context (required for BaseExtension)
        self._context = context
        self._logger = context.logger
        self._enabled = True
        self._enable_time = datetime.utcnow()

        # Log activation with configuration summary
        max_items = self.get_config("max_items", 10)
        show_completed = self.get_config("show_completed", True)
        default_priority = self.get_config("default_priority", "medium")

        self.logger.info(
            f"TodoExtension enabled! "
            f"Config: max_items={max_items}, "
            f"show_completed={show_completed}, "
            f"default_priority={default_priority}"
        )

        # Create some sample todos for demonstration
        self._create_sample_todos()

        # Log module-level for debugging
        logger.debug(f"Extension {context.extension_id} initialized with {len(self._todos)} todos")

    def on_disable(self) -> None:
        """
        Called when the extension is disabled.

        This is your cleanup point:
        - Close connections
        - Cancel background tasks
        - Save state if needed
        - Release resources

        After this returns, the extension is unloaded.
        The context will no longer be available.
        """
        # Log before cleanup
        todo_count = len(self._todos)
        uptime = datetime.utcnow() - self._enable_time if self._enable_time else None

        if self._logger:
            self._logger.info(
                f"TodoExtension disabling. "
                f"Managed {todo_count} todos during session."
                f"{f' Uptime: {uptime}' if uptime else ''}"
            )

        # Clear in-memory storage
        # In production, you might persist to database first
        self._todos.clear()

        # Reset state
        self._enabled = False
        self._enable_time = None
        self._context = None

        logger.debug("TodoExtension cleanup complete")

    def _create_sample_todos(self) -> None:
        """
        Create sample todos for demonstration.

        This is called during on_enable() to provide sample data.
        """
        samples = [
            TodoCreate(
                title="Review extension documentation",
                description="Read through the sample-todo extension code",
                priority=TodoPriority.HIGH
            ),
            TodoCreate(
                title="Try the API endpoints",
                description="Use curl or the UI to test CRUD operations",
                priority=TodoPriority.MEDIUM
            ),
            TodoCreate(
                title="Build your own extension",
                description="Use this as a template for your custom extension",
                priority=TodoPriority.LOW
            ),
        ]

        for sample in samples:
            todo = Todo(**sample.model_dump())
            self._todos[str(todo.id)] = todo

    # =========================================================================
    # HEALTH CHECK
    # =========================================================================

    async def health_check(
        self,
        health_context: ExtensionHealthContext
    ) -> ExtensionHealthCheck:
        """
        Perform extension health check.

        Validates:
        - Configuration is valid (max_items > 0, valid priority)
        - Internal storage is accessible

        Called:
        1. Before extension is enabled (day-zero validation)
        2. Periodically during system health checks
        3. On-demand via GET /api/v1/extensions/{id}/health
        """
        issues = []
        dependencies_checked = ["config"]

        # Validate configuration
        max_items = health_context.config.get("max_items", 10)
        if not isinstance(max_items, int) or max_items < 1:
            issues.append(f"Invalid max_items: {max_items} (must be positive integer)")

        default_priority = health_context.config.get("default_priority", "medium")
        valid_priorities = ["low", "medium", "high"]
        if default_priority not in valid_priorities:
            issues.append(f"Invalid default_priority: {default_priority} (must be one of {valid_priorities})")

        # Check internal storage is accessible
        dependencies_checked.append("storage")
        try:
            _ = len(self._todos)
        except Exception as e:
            issues.append(f"Storage access error: {e}")

        # Determine status and return
        if issues:
            return ExtensionHealthCheck(
                extension_id=health_context.extension_id,
                name="Sample Todo",
                status="misconfigured" if "Invalid" in str(issues) else "degraded",
                message=f"{len(issues)} issue(s) found",
                details={"issues": issues},
                troubleshooting="; ".join(issues),
                dependencies_checked=dependencies_checked,
            )

        return ExtensionHealthCheck(
            extension_id=health_context.extension_id,
            name="Sample Todo",
            status="healthy",
            message=f"Operational with {len(self._todos)} todos",
            details={"todo_count": len(self._todos)},
            dependencies_checked=dependencies_checked,
        )

    # =========================================================================
    # EVENT HANDLERS
    # =========================================================================

    @on_event("todo.*")
    async def handle_todo_event(self, event: Event) -> None:
        """
        Handle all todo-related events.

        The @on_event decorator registers this method to receive events
        matching the pattern "todo.*" (e.g., todo.created, todo.updated).

        Event Structure:
            event.name: Full event name (e.g., "todo.created")
            event.payload: Event data (Dict[str, Any])
            event.timestamp: When the event was emitted
            event.source: Extension that emitted the event

        Use Cases:
        - Sync state with external systems
        - Trigger workflows
        - Update caches
        - Send notifications

        Args:
            event: The received event
        """
        self.logger.debug(
            f"Received event: {event.name} "
            f"payload={event.payload}"
        )

        # Handle specific event types
        if event.name == "todo.completed":
            todo_id = event.payload.get("id")
            self.logger.info(f"Todo {todo_id} was marked as completed!")

            # Check if notifications are enabled
            if self.get_config("notification_enabled", False):
                self.logger.info(f"Would send notification for completed todo: {todo_id}")

    @on_event("entity.created", priority=50)
    async def handle_entity_created(self, event: Event) -> None:
        """
        Handle entity creation events from the Core.

        This demonstrates integration with Core events. When any entity
        is created in the system, this handler is called.

        The filter in manifest.json limits this to entities with kind="todo":
            "filter": {"kind": "todo"}

        Priority 50 means this runs before handlers with priority 100.

        Args:
            event: Entity creation event
        """
        entity_kind = event.payload.get("kind")
        entity_id = event.payload.get("id")

        self.logger.info(
            f"Entity created: kind={entity_kind}, id={entity_id}"
        )

    # =========================================================================
    # API ROUTES
    # =========================================================================

    @api_route("/todos", methods=["GET"], summary="List todos")
    async def list_todos(self, request) -> TodoList:
        """
        List all todos with optional filtering.

        The @api_route decorator mounts this at:
            GET /ext/com.8020flex.sample-todo/todos

        Query Parameters:
            page: Page number (default: 1)
            page_size: Items per page (default: 10, max: 100)
            completed: Filter by completion status (true/false)
            priority: Filter by priority (low/medium/high)

        Returns:
            TodoList with items and pagination metadata
        """
        # Get pagination params
        page = int(request.query_params.get("page", 1))
        page_size = min(int(request.query_params.get("page_size", 10)), 100)

        # Get filter params
        completed_filter = request.query_params.get("completed")
        priority_filter = request.query_params.get("priority")

        # Filter todos
        todos = list(self._todos.values())

        # Apply show_completed config
        if not self.get_config("show_completed", True):
            todos = [t for t in todos if not t.completed]

        # Apply query filters
        if completed_filter is not None:
            completed_bool = completed_filter.lower() == "true"
            todos = [t for t in todos if t.completed == completed_bool]

        if priority_filter:
            todos = [t for t in todos if t.priority.value == priority_filter]

        # Sort by created_at descending (newest first)
        todos.sort(key=lambda t: t.created_at, reverse=True)

        # Apply max_items config
        max_items = self.get_config("max_items", 10)
        todos = todos[:max_items]

        # Paginate
        total = len(todos)
        start = (page - 1) * page_size
        end = start + page_size
        page_todos = todos[start:end]

        return TodoList(
            items=page_todos,
            total=total,
            page=page,
            page_size=page_size
        )

    @api_route("/todos", methods=["POST"], summary="Create todo")
    async def create_todo(self, request) -> Todo:
        """
        Create a new todo item.

        Endpoint: POST /ext/com.8020flex.sample-todo/todos

        Request Body:
            {
                "title": "My todo",
                "description": "Optional description",
                "priority": "high",
                "due_date": "2024-12-31T23:59:59Z"
            }

        Returns:
            The created Todo with generated ID and timestamps

        Emits:
            todo.created event with the new todo's data
        """
        # Parse request body
        body = await request.json()

        # Apply default priority from config if not provided
        if "priority" not in body:
            body["priority"] = self.get_config("default_priority", "medium")

        # Validate and create
        todo_create = TodoCreate(**body)
        todo = Todo(**todo_create.model_dump())

        # Store
        self._todos[str(todo.id)] = todo

        self.logger.info(f"Created todo: {todo.id} - {todo.title}")

        # Emit event for other extensions/systems
        await self.emit_event("todo.created", {
            "id": str(todo.id),
            "title": todo.title,
            "priority": todo.priority.value
        })

        return todo

    @api_route("/todos/{todo_id}", methods=["GET"], summary="Get todo")
    async def get_todo(self, request) -> Todo:
        """
        Get a single todo by ID.

        Endpoint: GET /ext/com.8020flex.sample-todo/todos/{todo_id}

        Path Parameters:
            todo_id: UUID of the todo

        Returns:
            The Todo if found

        Raises:
            404: If todo not found
        """
        todo_id = request.path_params["todo_id"]
        todo = self._todos.get(todo_id)

        if not todo:
            # In production, raise HTTPException
            raise ValueError(f"Todo not found: {todo_id}")

        return todo

    @api_route("/todos/{todo_id}", methods=["PATCH"], summary="Update todo")
    async def update_todo(self, request) -> Todo:
        """
        Update an existing todo.

        Endpoint: PATCH /ext/com.8020flex.sample-todo/todos/{todo_id}

        Only provided fields are updated (partial update).

        Emits:
            todo.updated event
            todo.completed event (if completed changed to true)
        """
        todo_id = request.path_params["todo_id"]
        todo = self._todos.get(todo_id)

        if not todo:
            raise ValueError(f"Todo not found: {todo_id}")

        # Parse and validate update
        body = await request.json()
        update = TodoUpdate(**body)

        # Track if completion changed
        was_completed = todo.completed

        # Apply updates
        update_data = update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(todo, field, value)

        # Update timestamp
        todo.updated_at = datetime.utcnow()

        self.logger.info(f"Updated todo: {todo_id}")

        # Emit appropriate events
        await self.emit_event("todo.updated", {
            "id": str(todo.id),
            "fields": list(update_data.keys())
        })

        # Special event for completion
        if not was_completed and todo.completed:
            await self.emit_event("todo.completed", {
                "id": str(todo.id),
                "title": todo.title
            })

        return todo

    @api_route("/todos/{todo_id}", methods=["DELETE"], summary="Delete todo")
    async def delete_todo(self, request) -> Dict[str, Any]:
        """
        Delete a todo.

        Endpoint: DELETE /ext/com.8020flex.sample-todo/todos/{todo_id}

        Emits:
            todo.deleted event
        """
        todo_id = request.path_params["todo_id"]
        todo = self._todos.pop(todo_id, None)

        if not todo:
            raise ValueError(f"Todo not found: {todo_id}")

        self.logger.info(f"Deleted todo: {todo_id}")

        await self.emit_event("todo.deleted", {
            "id": str(todo.id),
            "title": todo.title
        })

        return {"deleted": True, "id": todo_id}

    @api_route("/stats", methods=["GET"], summary="Get statistics")
    async def get_stats(self, request) -> TodoStats:
        """
        Get todo statistics.

        Endpoint: GET /ext/com.8020flex.sample-todo/stats

        Returns aggregate statistics about todos, useful for
        dashboard widgets and reporting.
        """
        todos = list(self._todos.values())
        now = datetime.utcnow()

        completed = sum(1 for t in todos if t.completed)
        pending = sum(1 for t in todos if not t.completed)
        overdue = sum(
            1 for t in todos
            if not t.completed and t.due_date and t.due_date < now
        )

        by_priority = {}
        for priority in TodoPriority:
            count = sum(1 for t in todos if t.priority == priority)
            by_priority[priority.value] = count

        return TodoStats(
            total=len(todos),
            completed=completed,
            pending=pending,
            overdue=overdue,
            by_priority=by_priority
        )

    @api_route("/health", methods=["GET"], summary="Health check endpoint")
    async def get_health_status(self, request) -> Dict[str, Any]:
        """
        Extension health check API endpoint.

        Endpoint: GET /ext/com.8020flex.sample-todo/health

        Returns extension status and metadata.

        Note: This is different from the lifecycle health_check() method
        which is called by the ExtensionManager for day-zero validation.
        """
        return {
            "status": "healthy",
            "extension_id": self.context.extension_id,
            "enabled": self.is_enabled,
            "uptime_seconds": (
                (datetime.utcnow() - self._enable_time).total_seconds()
                if self._enable_time else 0
            ),
            "todo_count": len(self._todos),
            "config": {
                "max_items": self.get_config("max_items"),
                "show_completed": self.get_config("show_completed"),
            }
        }

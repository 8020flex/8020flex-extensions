"""
Pydantic Models for the Sample Todo Extension.

This module defines the data models used by the todo extension.
All models use Pydantic v2 for validation and serialization.

Models:
- TodoPriority: Enum for todo priority levels
- TodoBase: Shared fields for all todo models
- TodoCreate: Fields required when creating a new todo
- TodoUpdate: Fields allowed when updating a todo (all optional)
- Todo: Complete todo with all fields including ID and timestamps

Architecture Note:
    These models are used for:
    1. API request/response validation (FastAPI integration)
    2. Event payload validation (typed events)
    3. Configuration validation (via config_schema in manifest)

    For database persistence, you would typically map these to
    SQLAlchemy models. This sample uses in-memory storage for simplicity.
"""

from datetime import datetime
from enum import Enum
from typing import Optional
from uuid import UUID, uuid4

from pydantic import BaseModel, ConfigDict, Field


class TodoPriority(str, Enum):
    """
    Priority levels for todo items.

    Using str Enum for JSON serialization compatibility.
    The values are lowercase to match config_schema enum.
    """
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class TodoBase(BaseModel):
    """
    Base model with shared todo fields.

    This pattern (Base -> Create -> Update -> Full) is the recommended
    way to structure Pydantic models for CRUD operations:

    - Base: Common fields shared across operations
    - Create: Required fields for creation (no ID, no timestamps)
    - Update: All optional fields for partial updates
    - Full: Complete model with all fields
    """
    title: str = Field(
        ...,
        min_length=1,
        max_length=200,
        description="The todo item title. Required and must be non-empty."
    )
    description: Optional[str] = Field(
        default=None,
        max_length=2000,
        description="Optional detailed description of the todo."
    )
    priority: TodoPriority = Field(
        default=TodoPriority.MEDIUM,
        description="Priority level: low, medium, or high."
    )
    completed: bool = Field(
        default=False,
        description="Whether the todo has been completed."
    )
    due_date: Optional[datetime] = Field(
        default=None,
        description="Optional due date for the todo."
    )


class TodoCreate(TodoBase):
    """
    Model for creating a new todo.

    Inherits all fields from TodoBase. The ID and timestamps
    are generated server-side, not provided by the client.

    Example API usage:
        POST /ext/com.8020flex.sample-todo/todos
        {
            "title": "Review PR #123",
            "description": "Check the extension system implementation",
            "priority": "high",
            "due_date": "2024-12-31T23:59:59Z"
        }
    """
    pass  # All fields inherited from TodoBase


class TodoUpdate(BaseModel):
    """
    Model for updating an existing todo.

    All fields are optional - only provided fields will be updated.
    This enables PATCH-style partial updates.

    Example API usage:
        PATCH /ext/com.8020flex.sample-todo/todos/{id}
        {
            "completed": true
        }
    """
    title: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=200,
        description="Update the title."
    )
    description: Optional[str] = Field(
        default=None,
        max_length=2000,
        description="Update the description."
    )
    priority: Optional[TodoPriority] = Field(
        default=None,
        description="Update the priority."
    )
    completed: Optional[bool] = Field(
        default=None,
        description="Mark as completed or incomplete."
    )
    due_date: Optional[datetime] = Field(
        default=None,
        description="Update the due date."
    )


class Todo(TodoBase):
    """
    Complete todo model with all fields.

    This is the model returned from the API and stored in the database.
    Includes:
    - All fields from TodoBase
    - Server-generated ID (UUID)
    - Timestamps for auditing

    The model_config enables:
    - from_attributes: Allows creating from ORM objects
    - json_schema_extra: Provides example for OpenAPI docs
    """
    id: UUID = Field(
        default_factory=uuid4,
        description="Unique identifier for this todo."
    )
    created_at: datetime = Field(
        default_factory=datetime.utcnow,
        description="When this todo was created."
    )
    updated_at: datetime = Field(
        default_factory=datetime.utcnow,
        description="When this todo was last updated."
    )

    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174000",
                "title": "Complete extension documentation",
                "description": "Write comprehensive docs for the sample-todo extension",
                "priority": "high",
                "completed": False,
                "due_date": "2024-12-31T23:59:59Z",
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-01T00:00:00Z"
            }
        }
    )


class TodoList(BaseModel):
    """
    Response model for listing todos.

    Includes pagination metadata for the API response.
    """
    items: list[Todo] = Field(
        default_factory=list,
        description="List of todo items."
    )
    total: int = Field(
        default=0,
        description="Total number of todos (before pagination)."
    )
    page: int = Field(
        default=1,
        ge=1,
        description="Current page number."
    )
    page_size: int = Field(
        default=10,
        ge=1,
        le=100,
        description="Number of items per page."
    )


class TodoStats(BaseModel):
    """
    Statistics about todos.

    Useful for dashboard widgets and reporting.
    """
    total: int = Field(description="Total number of todos.")
    completed: int = Field(description="Number of completed todos.")
    pending: int = Field(description="Number of pending todos.")
    overdue: int = Field(description="Number of overdue todos.")
    by_priority: dict[str, int] = Field(
        default_factory=dict,
        description="Count of todos by priority level."
    )

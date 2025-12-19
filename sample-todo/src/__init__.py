"""
Sample Todo Extension.

This package contains the sample-todo extension that demonstrates
all features of the 8020flex extension system.

Features demonstrated:
- Extension lifecycle (on_enable, on_disable)
- Event handling (@on_event decorator)
- API routes (@api_route decorator)
- Configuration management
- UI slot registration (Dashboard widget)
- Pydantic models for data validation

Usage:
    This extension is automatically discovered and loaded by the
    ExtensionManager when placed in the /plugins directory.

    Enable via CLI:
        flex-cli ext enable com.8020flex.sample-todo

    Or via API:
        POST /api/v1/extensions/com.8020flex.sample-todo/enable
"""

from .extension import TodoExtension
from .models import Todo, TodoCreate, TodoUpdate, TodoPriority

__all__ = [
    "TodoExtension",
    "Todo",
    "TodoCreate",
    "TodoUpdate",
    "TodoPriority",
]

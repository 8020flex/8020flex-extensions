"""
Hello World Extension.

A simple demonstration extension that logs a greeting when enabled
and goodbye when disabled.

Uses SimpleExtension base class which provides a default healthy health_check.
"""

import logging
import sys
from pathlib import Path

# Add the api directory to path for imports
api_path = Path(__file__).parent.parent.parent.parent / "apps" / "api"
if str(api_path) not in sys.path:
    sys.path.insert(0, str(api_path))

from sdk import SimpleExtension, ExtensionHealthCheck, ExtensionHealthContext

logger = logging.getLogger(__name__)


class HelloWorldExtension(SimpleExtension):
    """
    Hello World Extension Class.

    This is a minimal extension that demonstrates the extension lifecycle.
    Extends SimpleExtension which provides default implementations for:
    - on_enable(): Stores context and logs
    - on_disable(): Cleans up context and logs
    - health_check(): Returns healthy status
    """

    def on_enable(self, context):
        """
        Called when the extension is enabled.

        Args:
            context: ExtensionContext providing access to Core services
        """
        # Call parent to set up context
        super().on_enable(context)

        greeting = context.get_config("greeting", "Hello")
        context.logger.info(f"{greeting}, World! Extension {context.extension_id} is now active.")

        logger.info(f"HelloWorldExtension enabled with greeting: {greeting}")

    def on_disable(self):
        """Called when the extension is disabled."""
        if self._context:
            self._context.logger.info("Goodbye, World! Extension is shutting down.")

        logger.info("HelloWorldExtension disabled")

        # Call parent to clean up
        super().on_disable()

    async def health_check(
        self,
        health_context: ExtensionHealthContext
    ) -> ExtensionHealthCheck:
        """
        Perform extension health check.

        For hello-world, we just validate the greeting config exists.
        """
        greeting = health_context.config.get("greeting", "Hello")

        return ExtensionHealthCheck(
            extension_id=health_context.extension_id,
            name="Hello World",
            status="healthy",
            message=f"Ready to greet with '{greeting}'",
            details={"greeting": greeting},
            dependencies_checked=["config"],
        )

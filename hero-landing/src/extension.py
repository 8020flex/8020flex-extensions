"""
Hero Landing Page Extension - Main Extension Class.

This extension provides a customizable, branded landing page that serves
as the 'Front Door' to the 8020flex platform. It demonstrates:
- Config-driven UI customization
- FlexMind AI integration via @export_to_agent
- Background variant switching
- Announcement management

Epic 101: Hero Landing Page Extension
"""

import logging
from datetime import datetime
from typing import Any, Dict, List, Optional
import sys
from pathlib import Path

# Add the api directory to path for imports
api_path = Path(__file__).parent.parent.parent.parent / "apps" / "api"
if str(api_path) not in sys.path:
    sys.path.insert(0, str(api_path))

from sdk import (
    BaseExtension,
    api_route,
    export_to_agent,
    ExtensionHealthCheck,
    ExtensionHealthContext,
)

logger = logging.getLogger(__name__)


# Valid background variants
BACKGROUND_VARIANTS = ["aurora", "mesh", "solid", "liquid"]


class HeroLandingExtension(BaseExtension):
    """
    Hero Landing Page Extension.

    Provides a customizable landing page with:
    - Configurable hero section with title and subtitle
    - Google-style search bar
    - Quick navigation cards
    - Announcements banner
    - Multiple background styles (aurora, mesh, solid, liquid)
    - Liquid Glass effect option

    The extension is fully controllable via FlexMind AI using natural
    language commands like "Change the homepage background to liquid style".
    """

    def __init__(self) -> None:
        """Initialize the extension."""
        super().__init__()
        self._enable_time: Optional[datetime] = None

    # =========================================================================
    # LIFECYCLE METHODS
    # =========================================================================

    def on_enable(self, context) -> None:
        """
        Called when the extension is enabled.

        Args:
            context: ExtensionContext providing Core services
        """
        self._context = context
        self._logger = context.logger
        self._enabled = True
        self._enable_time = datetime.utcnow()

        # Log configuration summary
        hero_title = self.get_config("hero_title", "Welcome to 8020flex")
        background = self.get_config("background_variant", "aurora")
        liquid_glass = self.get_config("liquid_glass_enabled", True)

        self.logger.info(
            f"HeroLandingExtension enabled! "
            f"Title: '{hero_title}', "
            f"Background: {background}, "
            f"Liquid Glass: {liquid_glass}"
        )

        logger.debug(f"Extension {context.extension_id} initialized")

    def on_disable(self) -> None:
        """Called when the extension is disabled."""
        uptime = datetime.utcnow() - self._enable_time if self._enable_time else None

        if self._logger:
            self._logger.info(
                f"HeroLandingExtension disabling."
                f"{f' Uptime: {uptime}' if uptime else ''}"
            )

        self._enabled = False
        self._enable_time = None
        self._context = None

        logger.debug("HeroLandingExtension cleanup complete")

    # =========================================================================
    # HEALTH CHECK
    # =========================================================================

    async def health_check(
        self, health_context: ExtensionHealthContext
    ) -> ExtensionHealthCheck:
        """
        Perform extension health check.

        Validates:
        - Configuration values are valid
        - Background variant is recognized
        """
        issues = []
        dependencies_checked = ["config"]

        # Validate background variant
        background = health_context.config.get("background_variant", "aurora")
        if background not in BACKGROUND_VARIANTS:
            issues.append(
                f"Invalid background_variant: {background} "
                f"(must be one of {BACKGROUND_VARIANTS})"
            )

        # Validate accent color format
        accent = health_context.config.get("accent_color", "#6366f1")
        if not accent.startswith("#") or len(accent) not in [4, 7]:
            issues.append(f"Invalid accent_color format: {accent} (must be hex color)")

        # Validate quick_links structure
        quick_links = health_context.config.get("quick_links", [])
        if quick_links:
            for i, link in enumerate(quick_links):
                if not isinstance(link, dict):
                    issues.append(f"quick_links[{i}] is not an object")
                elif "title" not in link or "href" not in link:
                    issues.append(f"quick_links[{i}] missing required 'title' or 'href'")

        if issues:
            return ExtensionHealthCheck(
                extension_id=health_context.extension_id,
                name="Hero Landing Page",
                status="misconfigured",
                message=f"{len(issues)} configuration issue(s) found",
                details={"issues": issues},
                troubleshooting="; ".join(issues),
                dependencies_checked=dependencies_checked,
            )

        return ExtensionHealthCheck(
            extension_id=health_context.extension_id,
            name="Hero Landing Page",
            status="healthy",
            message="Landing page ready",
            details={
                "background": background,
                "liquid_glass": health_context.config.get("liquid_glass_enabled", True),
            },
            dependencies_checked=dependencies_checked,
        )

    # =========================================================================
    # API ROUTES
    # =========================================================================

    @api_route("/config", methods=["GET"], summary="Get landing page configuration")
    async def get_landing_config(self, request) -> Dict[str, Any]:
        """
        Get the current landing page configuration.

        Endpoint: GET /ext/com.8020flex.hero-landing/config

        Returns the full configuration for the landing page UI.
        """
        return {
            "hero_title": self.get_config("hero_title", "Welcome to 8020flex"),
            "hero_subtitle": self.get_config(
                "hero_subtitle", "Your Grounded Applications Platform"
            ),
            "background_variant": self.get_config("background_variant", "aurora"),
            "show_search": self.get_config("show_search", True),
            "show_announcements": self.get_config("show_announcements", True),
            "announcement_content": self.get_config("announcement_content", ""),
            "quick_links": self.get_config("quick_links", []),
            "liquid_glass_enabled": self.get_config("liquid_glass_enabled", True),
            "accent_color": self.get_config("accent_color", "#6366f1"),
        }

    @api_route("/health", methods=["GET"], summary="Health check")
    async def health_endpoint(self, request) -> Dict[str, Any]:
        """
        Extension health check endpoint.

        Endpoint: GET /ext/com.8020flex.hero-landing/health
        """
        return {
            "status": "healthy",
            "extension_id": self.context.extension_id,
            "enabled": self.is_enabled,
            "uptime_seconds": (
                (datetime.utcnow() - self._enable_time).total_seconds()
                if self._enable_time
                else 0
            ),
            "background_variant": self.get_config("background_variant", "aurora"),
        }

    # =========================================================================
    # FLEXMIND AI TOOLS (@export_to_agent)
    # =========================================================================

    @export_to_agent(
        description="Get the current landing page configuration including title, background style, and settings",
        parameters={},
    )
    async def get_homepage_settings(self) -> Dict[str, Any]:
        """Get current homepage configuration for FlexMind."""
        return {
            "hero_title": self.get_config("hero_title"),
            "hero_subtitle": self.get_config("hero_subtitle"),
            "background_variant": self.get_config("background_variant"),
            "liquid_glass_enabled": self.get_config("liquid_glass_enabled"),
            "show_search": self.get_config("show_search"),
            "show_announcements": self.get_config("show_announcements"),
            "accent_color": self.get_config("accent_color"),
            "quick_links_count": len(self.get_config("quick_links", [])),
        }

    @export_to_agent(
        description="Update the homepage hero title and subtitle",
        parameters={
            "title": {
                "type": "string",
                "description": "New hero title (supports {{user.name}} template)",
            },
            "subtitle": {
                "type": "string",
                "description": "New hero subtitle (optional)",
            },
        },
    )
    async def set_hero_text(
        self, title: str, subtitle: Optional[str] = None
    ) -> Dict[str, Any]:
        """Update hero title and subtitle."""
        updates = {"hero_title": title}
        if subtitle is not None:
            updates["hero_subtitle"] = subtitle

        await self.context.update_config(updates)

        self.logger.info(f"FlexMind updated hero text: title='{title}'")

        return {
            "success": True,
            "hero_title": title,
            "hero_subtitle": subtitle or self.get_config("hero_subtitle"),
        }

    @export_to_agent(
        description="Change the homepage background style",
        parameters={
            "variant": {
                "type": "string",
                "description": "Background style: 'aurora' (animated gradient), 'mesh' (mesh gradient), 'solid' (solid color), or 'liquid' (liquid glass effect)",
                "enum": ["aurora", "mesh", "solid", "liquid"],
            },
        },
    )
    async def set_background_style(self, variant: str) -> Dict[str, Any]:
        """Change the landing page background variant."""
        if variant not in BACKGROUND_VARIANTS:
            return {
                "success": False,
                "error": f"Invalid variant. Must be one of: {BACKGROUND_VARIANTS}",
            }

        await self.context.update_config({"background_variant": variant})

        self.logger.info(f"FlexMind changed background to: {variant}")

        return {"success": True, "background_variant": variant}

    @export_to_agent(
        description="Toggle the Liquid Glass effect on the hero card",
        parameters={
            "enabled": {
                "type": "boolean",
                "description": "Enable (true) or disable (false) the Liquid Glass effect",
            },
        },
    )
    async def toggle_liquid_glass(self, enabled: bool) -> Dict[str, Any]:
        """Enable or disable the Liquid Glass effect."""
        await self.context.update_config({"liquid_glass_enabled": enabled})

        self.logger.info(f"FlexMind toggled Liquid Glass: {enabled}")

        return {"success": True, "liquid_glass_enabled": enabled}

    @export_to_agent(
        description="Update the announcements banner content",
        parameters={
            "content": {
                "type": "string",
                "description": "Markdown content for the announcements banner. Set to empty string to hide.",
            },
            "show": {
                "type": "boolean",
                "description": "Whether to show the announcements section",
            },
        },
    )
    async def set_announcement(
        self, content: str, show: Optional[bool] = None
    ) -> Dict[str, Any]:
        """Update the announcements banner."""
        updates = {"announcement_content": content}
        if show is not None:
            updates["show_announcements"] = show

        await self.context.update_config(updates)

        self.logger.info(f"FlexMind updated announcement: {len(content)} chars")

        return {
            "success": True,
            "announcement_content": content,
            "show_announcements": show if show is not None else self.get_config("show_announcements"),
        }

    @export_to_agent(
        description="Set the accent color for the landing page",
        parameters={
            "color": {
                "type": "string",
                "description": "Hex color code (e.g., '#6366f1', '#ff5722')",
            },
        },
    )
    async def set_accent_color(self, color: str) -> Dict[str, Any]:
        """Set the landing page accent color."""
        if not color.startswith("#") or len(color) not in [4, 7]:
            return {"success": False, "error": "Invalid hex color format"}

        await self.context.update_config({"accent_color": color})

        self.logger.info(f"FlexMind set accent color: {color}")

        return {"success": True, "accent_color": color}

    @export_to_agent(
        description="Add a quick link card to the landing page",
        parameters={
            "title": {"type": "string", "description": "Card title"},
            "href": {"type": "string", "description": "Navigation URL"},
            "description": {
                "type": "string",
                "description": "Card description (optional)",
            },
            "icon": {
                "type": "string",
                "description": "Icon name from lucide-react (optional)",
            },
        },
    )
    async def add_quick_link(
        self,
        title: str,
        href: str,
        description: Optional[str] = None,
        icon: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Add a quick link card to the landing page."""
        quick_links = self.get_config("quick_links", [])

        new_link = {"title": title, "href": href}
        if description:
            new_link["description"] = description
        if icon:
            new_link["icon"] = icon

        quick_links.append(new_link)
        await self.context.update_config({"quick_links": quick_links})

        self.logger.info(f"FlexMind added quick link: {title} -> {href}")

        return {"success": True, "quick_link": new_link, "total_links": len(quick_links)}

    @export_to_agent(
        description="Remove a quick link card from the landing page by title",
        parameters={
            "title": {"type": "string", "description": "Title of the quick link to remove"},
        },
    )
    async def remove_quick_link(self, title: str) -> Dict[str, Any]:
        """Remove a quick link by title."""
        quick_links = self.get_config("quick_links", [])
        original_count = len(quick_links)

        quick_links = [link for link in quick_links if link.get("title") != title]

        if len(quick_links) == original_count:
            return {"success": False, "error": f"Quick link '{title}' not found"}

        await self.context.update_config({"quick_links": quick_links})

        self.logger.info(f"FlexMind removed quick link: {title}")

        return {"success": True, "removed": title, "remaining_links": len(quick_links)}

    @export_to_agent(
        description="Toggle the visibility of the search bar on the landing page",
        parameters={
            "show": {
                "type": "boolean",
                "description": "Show (true) or hide (false) the search bar",
            },
        },
    )
    async def toggle_search(self, show: bool) -> Dict[str, Any]:
        """Show or hide the search bar."""
        await self.context.update_config({"show_search": show})

        self.logger.info(f"FlexMind toggled search bar: {show}")

        return {"success": True, "show_search": show}

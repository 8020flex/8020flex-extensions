# Hero Landing Page Extension

> Epic 101: Create a visually compelling, branded landing page that serves as the "Front Door" to the platform.

A customizable landing page extension for 8020flex that provides:

- **Brand Presence**: A customizable "Hero" section with animated effects
- **Wayfinding**: A central, Google-style search bar for immediate access
- **Configurability**: Admins can customize via settings or FlexMind AI

## Features

### Visual Effects

| Background Style | Description |
|-----------------|-------------|
| `aurora` | Animated gradient blobs with smooth motion |
| `mesh` | Layered mesh gradients with depth |
| `solid` | Clean solid color with subtle accent |
| `liquid` | Liquid glass effect with flowing animations |

### Liquid Glass Card

The hero card features a "Liquid Glass" effect that:
- Reacts to mouse movement with elastic 3D rotation
- Shows a gradient border glow
- Includes specular highlights
- **Degrades gracefully** on low-power devices or when user prefers reduced motion

### Configuration Options

```json
{
  "hero_title": "Welcome, {{user.name}}",
  "hero_subtitle": "Your Grounded Applications Platform",
  "background_variant": "aurora",
  "show_search": true,
  "show_announcements": true,
  "announcement_content": "**New:** Check out our [docs](https://docs.example.com)!",
  "quick_links": [
    { "title": "Catalog", "description": "Browse entities", "icon": "book-open", "href": "/catalog" }
  ],
  "liquid_glass_enabled": true,
  "accent_color": "#6366f1"
}
```

## FlexMind AI Integration

The extension exposes these tools to FlexMind for natural language control:

| Tool | Description |
|------|-------------|
| `get_homepage_settings` | Get current configuration |
| `set_hero_text` | Update title and subtitle |
| `set_background_style` | Change background variant |
| `toggle_liquid_glass` | Enable/disable Liquid Glass effect |
| `set_announcement` | Update announcements banner |
| `set_accent_color` | Change accent color |
| `add_quick_link` | Add a navigation card |
| `remove_quick_link` | Remove a navigation card |
| `toggle_search` | Show/hide the search bar |

### Example FlexMind Commands

- "Change the homepage background to liquid style"
- "Update the hero title to 'Welcome to Acme Corp'"
- "Add a quick link to the API docs"
- "Disable the search bar on the landing page"

## Installation

The extension is automatically discovered from `/extensions/hero-landing/`.

### Enable the Extension

```bash
# Via CLI
flex-cli ext enable com.8020flex.hero-landing

# Via API
curl -X POST http://localhost:8000/api/v1/extensions/com.8020flex.hero-landing/enable
```

### Access the Landing Page

Navigate to `/landing` in your browser.

## Architecture

```
hero-landing/
├── manifest.json          # Extension manifest with config schema
├── README.md              # This file
├── src/
│   ├── __init__.py
│   └── extension.py       # HeroLandingExtension class
└── ui/
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── index.tsx              # UI entry point
        ├── types.ts               # TypeScript types
        ├── backgrounds.tsx        # Background components
        ├── LiquidGlassCard.tsx    # Liquid Glass effect
        └── HeroLandingPage.tsx    # Main page component
```

## Related Issues

- [#127](../../issues/127) - Implement Root Route Configuration (The Switch)
- [#128](../../issues/128) - Build 'Hero' Landing Extension Structure
- [#129](../../issues/129) - Implement Homepage Customization via Config Schema
- [#130](../../issues/130) - Add 'Announcements' Widget Section
- [#131](../../issues/131) - Implement 'Liquid Glass' Hero Card
- [#157](../../issues/157) - Verify AI Control of Homepage (FlexMind Integration)

---

*Built with the 80/20 Philosophy: Simple by default, extensible when needed.*

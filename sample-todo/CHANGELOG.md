# Changelog

All notable changes to the Sample Todo extension are documented here.

## [1.1.2] - 2024-12-12

### Fixed

#### SIDEBAR_NAV Slot Rendering & Hydration (Core Fix)

**Problem**: The "Todos" nav item was not appearing in the sidebar even though the extension was enabled and the `SIDEBAR_NAV` slot was correctly registered.

**Root Causes** (two issues):

1. **Hydration Mismatch**: Server-side rendering (SSR) and client-side hydration produced different HTML because internal plugins were registered before hydration completed, causing React to fail silently.

2. **Stale useMemo Cache**: React's `useMemo` hooks in the Sidebar component weren't re-computing when new extensions registered their slots because dependencies didn't properly track slot registry changes.

**Fix** (Core - applies to ALL extensions):

1. **ExtensionProvider** (`apps/web/lib/extension-provider.tsx`):
   - Internal plugins now register in `useEffect` (after hydration) instead of module-level
   - Added `slotsVersion` counter that increments when slots are registered
   - Ensures SSR and client render identical initial HTML (no hydration mismatch)

2. **Sidebar** (`apps/web/components/sidebar.tsx`):
   - All `useMemo` hooks now depend on `slotsVersion` to re-compute when slots change
   - `registrations`, `navItems`, `filteredItems`, and `groupedItems` all update reactively

```typescript
// registrations re-fetched when slotsVersion changes
const registrations = useMemo(
  () => getSlotRegistrations(SLOTS.SIDEBAR_NAV),
  [slotsVersion]
);

// navItems re-extracted when registrations or slotsVersion changes
const navItems = useMemo(() => {
  return registrations
    .map((reg) => reg.props?.navItem)
    .filter((item) => item?.id && item?.href && item?.section);
}, [registrations, slotsVersion]);
```

**Files Changed** (Core):
- `apps/web/lib/extension-provider.tsx` - Post-hydration slot registration, slotsVersion tracking
- `apps/web/components/sidebar.tsx` - Reactive useMemo dependencies on slotsVersion

**No extension changes required** - This is a Core infrastructure fix that benefits all extensions registering to `SIDEBAR_NAV` or any other slot.

---

## [1.1.1] - 2024-12-12

### Fixed

#### SIDEBAR_NAV Slot Not Rendering (Core Fix) - Superseded by 1.1.2

**Note**: This fix was incomplete. See 1.1.2 for the complete solution.

**Problem**: The "Todos" nav item was not appearing in the sidebar even though the extension was enabled and the `SIDEBAR_NAV` slot was correctly registered in the manifest.

**Root Cause**: The Sidebar component rendered before extensions finished loading. The slot registry (`getSlotRegistrations`) is a static Map that doesn't trigger React re-renders when slots are added. When extensions loaded and registered their `SIDEBAR_NAV` slots, the sidebar never re-rendered to show the new items.

**Files Changed** (Core):
- `apps/web/components/sidebar.tsx` - Added `useExtensions()` hook and reactive slot reading

**No extension changes required** - This was a Core fix. The extension's manifest was already correct.

---

## [1.1.0] - 2024-12-12

### Added

#### 1. Full-Page Todo List (`TodoPage` Component)

Added a new `TodoPage` component providing a full-featured todo management interface accessible via the `/todos` route.

**Features**:
- Full CRUD operations (create, read, update, delete)
- Inline editing with save/cancel
- Filter by status (all, pending, completed)
- Filter by priority (all, high, medium, low)
- Real-time statistics display
- Responsive design with Tailwind CSS

**Files Added**:
- `ui/src/TodoPage.tsx` - Full-page todo component

---

#### 2. Sidebar Navigation (`TodoNavItem` Component)

Added a `TodoNavItem` component for the `SIDEBAR_NAV` slot, enabling the "Todos" link in the sidebar navigation.

**How it works**: The component returns `null` as it's a data-only carrier. The Sidebar component reads the `navItem` props from the slot registration to render the navigation item.

**Files Changed**:
- `ui/src/index.tsx` - Added `TodoNavItem` export

---

#### 3. Extension Page Slot Registration

Added `EXTENSION_PAGE` slot registration allowing the extension to provide full-page content.

**Manifest Addition**:
```json
{
  "slot_id": "EXTENSION_PAGE",
  "component_name": "TodoPage",
  "priority": 100,
  "props": {
    "route": "/todos",
    "title": "Todo List"
  }
}
```

**Files Changed**:
- `manifest.json` - Added EXTENSION_PAGE slot registration

---

### Summary of Changes

| File | Change |
|------|--------|
| `ui/src/TodoPage.tsx` | New full-page todo component |
| `ui/src/index.tsx` | Added `TodoNavItem` and `TodoPage` exports |
| `manifest.json` | Added EXTENSION_PAGE slot registration |

### Rebuild Required

After pulling these changes, rebuild the UI bundle:

```bash
cd extensions/sample-todo/ui
npm run build
```

---

## [1.0.1] - 2024-12-11

### Fixed

#### 1. React Version Compatibility (UI Bundle)

**Problem**: The extension's UI bundle failed to load with error:
```
Cannot read properties of undefined (reading 'ReactCurrentOwner')
```

**Root Cause**: The bundle was compiled with Babel's `@babel/preset-react` using `runtime: 'automatic'`, which generates code that imports from `react/jsx-runtime`. This module accesses React's internal API (`__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED`), but React 19 (used by Next.js 15) renamed this to `__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE`.

**Fix**: Changed JSX runtime from `automatic` to `classic` in webpack.config.js:

```javascript
// Before
['@babel/preset-react', { runtime: 'automatic' }]

// After
['@babel/preset-react', { runtime: 'classic' }]
```

The `classic` runtime uses `React.createElement()` directly from `window.React`, which works across React versions without depending on internal APIs.

**Files Changed**:
- `ui/webpack.config.js` - Changed JSX runtime to 'classic'
- `ui/package.json` - Updated peer dependencies to support React 18.3+ and React 19

---

#### 2. API URL Reference Error (UI Bundle)

**Problem**: The widget crashed with error:
```
ReferenceError: process is not defined
```

**Root Cause**: The widget code referenced `process.env.NEXT_PUBLIC_API_URL`, but `process` is a Node.js global that doesn't exist in browser context for UMD bundles loaded via `<script>` tags.

**Fix**: Replaced environment variable with runtime detection:

```typescript
// Before
const apiBase = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/ext/${extensionId}`;

// After
const apiBase = typeof window !== 'undefined' && window.location.hostname !== 'localhost'
  ? `/ext/${extensionId}`  // Production: relative URL
  : `http://localhost:8000/ext/${extensionId}`;  // Dev: FastAPI directly
```

**Files Changed**:
- `ui/src/TodoWidget.tsx` - Replaced process.env with runtime URL detection

---

#### 3. Extension Event Publisher (Core Fix)

**Problem**: Creating todos failed with error:
```
Extension 'com.8020flex.sample-todo' does not have event permission.
Add 'emit:events' to your manifest permissions.
```

**Root Cause**: Despite `emit:events` being in the manifest permissions, the `ExtensionManager` was created without an `event_publisher` function, so `_event_publisher` was `None` in the extension context.

**Fix**: Added event publisher to the ExtensionManager initialization in `apps/api/routers/extensions.py`:

```python
# Added extension event publisher
EXTENSION_STREAM = "8020flex:extensions"

async def extension_event_publisher(event_name: str, payload: Dict[str, Any]) -> None:
    """Publish extension events to Redis Stream."""
    r = await get_redis()
    message = {
        "event_name": event_name,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "payload": json.dumps(payload),
    }
    await r.xadd(EXTENSION_STREAM, message)

# Updated ExtensionManager initialization
_extension_manager = ExtensionManager(
    plugins_dir=EXTENSIONS_DIR,
    db_session_factory=SessionLocal,
    event_publisher=extension_event_publisher,  # Added this
)
```

**Files Changed**:
- `apps/api/routers/extensions.py` - Added event publisher function and passed to ExtensionManager

---

### Summary of Changes

| File | Change |
|------|--------|
| `ui/webpack.config.js` | JSX runtime: `automatic` -> `classic` |
| `ui/package.json` | React peer deps: `^18.0.0` -> `^18.3.0 \|\| ^19.0.0` |
| `ui/package.json` | Types: `@types/react@^18.2.0` -> `@types/react@^19.0.0` |
| `ui/src/TodoWidget.tsx` | API URL: `process.env` -> runtime detection |
| `apps/api/routers/extensions.py` | Added `extension_event_publisher` function |

### Rebuild Required

After pulling these changes, rebuild the UI bundle:

```bash
cd extensions/sample-todo/ui
npm run build
```

Then restart the FastAPI server to pick up the event publisher change.

---

## [1.0.0] - Initial Release

- Extension lifecycle (on_enable, on_disable)
- Event handling with @on_event decorator
- API routes with @api_route decorator
- Dashboard widget (TodoWidget)
- Configuration management
- Health checks
- Pydantic models for data validation

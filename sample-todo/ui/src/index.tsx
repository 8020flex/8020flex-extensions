/**
 * Extension UI Entry Point
 *
 * This file is the entry point for the extension's UI bundle.
 * It registers the extension's components with the global plugin API
 * so the Core can load them dynamically.
 *
 * How it works:
 * 1. The Core loads this script via <script> tag
 * 2. This script calls window.__8020flex_plugins.register()
 * 3. The Core receives the components and renders them in slots
 *
 * Exports:
 * - default: TodoWidget (for default slot rendering)
 * - TodoWidget: Named export for explicit slot registration
 * - TodoNavItem: Navigation item component for SIDEBAR_NAV slot
 * - TodoPage: Full-page todo list for EXTENSION_PAGE slot
 */

import { TodoWidget } from './TodoWidget';
import { TodoPage } from './TodoPage';

// Extension ID must match manifest.json
const EXTENSION_ID = 'com.8020flex.sample-todo';

/**
 * TodoNavItem - Data-only component for SIDEBAR_NAV slot.
 *
 * The Sidebar component reads navItem from slot registration props,
 * so this component doesn't need to render anything. It's just a
 * placeholder that satisfies the slot system's component requirement.
 */
export function TodoNavItem() {
  return null;
}

// Define all exported components
const exports = {
  default: TodoWidget,
  TodoWidget: TodoWidget,
  TodoNavItem: TodoNavItem,
  TodoPage: TodoPage,
};

// Register with the global plugin API
// This is how the Core discovers our components
if (typeof window !== 'undefined') {
  const pluginApi = (window as Window & {
    __8020flex_plugins?: {
      register: (id: string, exports: Record<string, React.ComponentType>) => void;
    };
  }).__8020flex_plugins;

  if (pluginApi) {
    pluginApi.register(EXTENSION_ID, exports);
  } else {
    // Fallback: store on window for manual retrieval
    (window as Window & Record<string, unknown>)[`__8020flex_ext_${EXTENSION_ID.replace(/[.-]/g, '_')}`] = exports;
  }
}

// Also export for ES module usage
export { TodoWidget, TodoPage };
export default TodoWidget;

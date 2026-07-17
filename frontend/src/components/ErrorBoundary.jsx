import { Component } from "react";

/**
 * Catches render-time crashes so a thrown component doesn't leave a blank page.
 *
 * React has no hook equivalent for this — componentDidCatch only exists on
 * class components, so this one stays a class.
 *
 * Note this only catches errors thrown while rendering, in lifecycle methods,
 * or in constructors below it in the tree. It does NOT catch errors inside
 * event handlers, async callbacks, or data fetching — TanStack Query already
 * routes those to query.error, which ErrorPanel handles.
 */
export default class ErrorBoundary extends Component {
  state = { error: null, componentStack: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    // Keep the component stack for display, and still log so the console
    // has the full picture with source maps applied.
    this.setState({ componentStack: errorInfo?.componentStack ?? null });
    console.error("Render error caught by ErrorBoundary:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    const { error, componentStack } = this.state;
    if (!error) return this.props.children;

    const isDev = import.meta.env.DEV;

    return (
      <div className="mx-auto max-w-[1900px] p-6">
        <div
          role="alert"
          className="rounded-lg border p-4"
          style={{
            borderColor: "var(--badge-danger-ring)",
            backgroundColor: "var(--badge-danger-bg)",
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p
                className="text-sm font-semibold"
                style={{ color: "var(--badge-danger-text)" }}
              >
                The page crashed while rendering
              </p>
              <p
                className="mt-1.5 text-sm"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {isDev
                  ? "This is a bug in the frontend code, not a backend or database problem."
                  : "Reloading usually clears this. If it keeps happening, let the team know."}
              </p>
            </div>

            <button
              type="button"
              onClick={this.handleReload}
              className="shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium"
              style={{
                borderColor: "var(--badge-danger-ring)",
                color: "var(--badge-danger-text)",
              }}
            >
              Reload page
            </button>
          </div>

          {isDev && (
            <pre
              className="mt-3 overflow-x-auto whitespace-pre-wrap rounded p-2.5 text-xs"
              style={{
                backgroundColor: "var(--color-bg-surface)",
                color: "var(--color-text-primary)",
              }}
            >
              {error.toString()}
            </pre>
          )}

          {isDev && componentStack && (
            <pre
              className="mt-2 max-h-72 overflow-auto whitespace-pre rounded p-2.5 text-xs"
              style={{
                backgroundColor: "var(--color-bg-surface)",
                color: "var(--color-text-secondary)",
              }}
            >
              {componentStack.trim()}
            </pre>
          )}
        </div>
      </div>
    );
  }
}

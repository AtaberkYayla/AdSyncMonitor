import { useState } from "react";
import { parseApiError } from "../utils/parseApiError";

/**
 * Shows what actually went wrong instead of a generic "something went wrong".
 *
 * The backend's real exception text is already sitting in the error object —
 * this surfaces it. Details are dev-only: in a production build the panel
 * falls back to the title alone, since stack traces and connection strings
 * are not for end users.
 *
 * @param {{ error: unknown, onRetry?: () => void, isRetrying?: boolean }} props
 */
export default function ErrorPanel({ error, onRetry, isRetrying = false }) {
  const [traceOpen, setTraceOpen] = useState(false);
  const info = parseApiError(error);
  const isDev = import.meta.env.DEV;

  return (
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
            {info.title}
          </p>

          {isDev && info.hint && (
            <p
              className="mt-1.5 text-sm"
              style={{ color: "var(--color-text-secondary)" }}
            >
              {info.hint}
            </p>
          )}
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            className="shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              borderColor: "var(--badge-danger-ring)",
              color: "var(--badge-danger-text)",
            }}
          >
            {isRetrying ? "Retrying…" : "Try again"}
          </button>
        )}
      </div>

      {isDev && info.detail && (
        <pre
          className="mt-3 overflow-x-auto whitespace-pre-wrap rounded p-2.5 text-xs"
          style={{
            backgroundColor: "var(--color-bg-surface)",
            color: "var(--color-text-primary)",
          }}
        >
          {info.detail}
        </pre>
      )}

      {isDev && info.trace && (
        <div className="mt-2">
          <button
            type="button"
            onClick={() => setTraceOpen((open) => !open)}
            className="text-xs underline"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {traceOpen ? "Hide stack trace" : "Show stack trace"}
          </button>

          {traceOpen && (
            <pre
              className="mt-2 max-h-72 overflow-auto whitespace-pre rounded p-2.5 text-xs"
              style={{
                backgroundColor: "var(--color-bg-surface)",
                color: "var(--color-text-secondary)",
              }}
            >
              {info.trace}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}

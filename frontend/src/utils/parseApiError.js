/**
 * Turns an axios/query error into something we can actually show on screen.
 *
 * The backend already sends real exception details in dev (via
 * DeveloperExceptionPageMiddleware) — they arrive in error.response.data and
 * were previously thrown away in favour of a generic "something went wrong".
 * This pulls them back out and sorts errors into the three cases that need
 * genuinely different messages: the API isn't reachable at all, it's reachable
 * but too slow, or it answered with a failure.
 *
 * @param {unknown} error - the error object from TanStack Query / axios
 * @returns {{kind: string, title: string, hint: string|null, detail: string|null, status: number|null}}
 */
export function parseApiError(error) {
  const baseUrl =
    import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5063/api/v1";

  // Timeout — the request went out but nothing came back in time.
  if (error?.code === "ECONNABORTED") {
    return {
      kind: "timeout",
      title: "The backend did not respond in time",
      hint: `No answer within 10 seconds from ${baseUrl}. It may be starting up, or a query may be hanging.`,
      detail: error?.message ?? null,
      status: null,
    };
  }

  // A request was made but no response arrived — backend down, wrong port,
  // or CORS blocked it before the response could be read.
  if (error?.request && !error?.response) {
    return {
      kind: "unreachable",
      title: "Cannot reach the backend",
      hint: `Nothing is answering at ${baseUrl}. Check that "dotnet run" is running, and that VITE_API_BASE_URL matches the port it printed. A CORS block looks identical from here — check the browser console.`,
      detail: error?.message ?? null,
      status: null,
    };
  }

  // The backend answered, and it answered with a failure.
  if (error?.response) {
    const { status, data } = error.response;
    const parsed = extractDetail(data);
    return {
      kind: "http",
      title:
        `The backend returned ${status} ${error.response.statusText ?? ""}`.trim(),
      hint: statusHint(status),
      detail: parsed?.summary ?? null,
      trace: parsed?.trace ?? null,
      status,
    };
  }

  // Anything else — a bug in our own code on the way to/from the request.
  return {
    kind: "unknown",
    title: "Something went wrong while loading records",
    hint: null,
    detail: error?.message ?? String(error),
    status: null,
  };
}

/** Points at the usual cause for the status codes this API actually returns. */
function statusHint(status) {
  if (status === 500) {
    return "Usually the database: check the backend terminal. SQL 18456 means it can't log in to the SQL instance; SQL 4060 means it logged in but the AdSync database isn't there.";
  }
  if (status === 404) {
    return "The endpoint wasn't found — check the /api/v1 prefix in VITE_API_BASE_URL.";
  }
  if (status === 400) {
    return "The request was rejected as invalid — check the query parameters.";
  }
  return null;
}
/**
 * Digs the human-readable part out of a response body. ASP.NET's developer
 * exception page answers with a plain-text dump: exception line, inner
 * exception, ~60 frames of stack trace, then a HEADERS block echoing the
 * request. Only the first few lines say anything useful, so they get split
 * out from the rest — the trace is kept, but tucked away.
 */
function extractDetail(data) {
  if (!data) return null;

  if (typeof data === "string") {
    // Drop the trailing HEADERS echo — it's our own request coming back.
    const body = data.split(/\r?\n\s*HEADERS\s*\r?\n=+/)[0].trimEnd();

    const lines = body.split(/\r?\n/);
    // Lines that start a frame ("   at ...") or mark a boundary are trace,
    // everything before the first of them is the actual message.
    const firstFrame = lines.findIndex((line) => /^\s*(at\s|---\s)/.test(line));

    if (firstFrame === -1) {
      return { summary: body, trace: null };
    }

    return {
      summary: lines.slice(0, firstFrame).join("\n").trim(),
      trace: lines.slice(firstFrame).join("\n").trim() || null,
    };
  }

  if (typeof data === "object") {
    const parts = [data.title, data.detail].filter(Boolean);
    if (parts.length > 0) return { summary: parts.join("\n\n"), trace: null };

    if (data.errors && typeof data.errors === "object") {
      const summary = Object.entries(data.errors)
        .map(
          ([field, messages]) => `${field}: ${[].concat(messages).join(", ")}`,
        )
        .join("\n");
      return { summary, trace: null };
    }

    try {
      return { summary: JSON.stringify(data, null, 2), trace: null };
    } catch {
      return null;
    }
  }

  return null;
}

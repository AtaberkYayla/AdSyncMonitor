import { useState } from "react";

export default function TextFilter({
  label,
  value,
  onChange,
  pattern,
  placeholder,
  variant = "pill",
  maxLength,
}) {
  const [error, setError] = useState(null);

  function handleChange(e) {
    const raw = e.target.value;

    if (pattern && raw !== "" && !pattern.test(raw)) {
      setError("Only letters, spaces, and hyphens are allowed.");
      return;
    }

    setError(null);
    onChange(raw === "" ? null : raw);
  }

  if (variant === "search") {
    return (
      <div className="relative flex-1 min-w-[220px]">
        <svg
          width="16"
          height="16"
          viewBox="0 0 20 20"
          fill="none"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        >
          <circle
            cx="9"
            cy="9"
            r="6"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M17 17L13.5 13.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
        <input
          type="text"
          aria-label={label}
          value={value ?? ""}
          onChange={handleChange}
          placeholder={placeholder ?? label}
          maxLength={maxLength}
          className="w-full rounded-full border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400"
        />
      </div>
    );
  }

  return (
    <div className="relative">
      <input
        type="text"
        aria-label={label}
        value={value ?? ""}
        onChange={handleChange}
        placeholder={placeholder ?? label}
        maxLength={maxLength}
        className={`w-40 rounded-full border bg-white px-3.5 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 ${
          error ? "border-rose-400" : "border-slate-300"
        }`}
      />
      {error && (
        <span className="absolute left-0 top-full mt-1 whitespace-nowrap text-xs text-rose-600">
          {error}
        </span>
      )}
    </div>
  );
}

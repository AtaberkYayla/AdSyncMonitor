import { useEffect, useRef, useState } from "react";

export default function SelectFilter({
  label,
  value,
  options,
  onChange,
  placeholder = "All",
  allowEmpty = true,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;

  function handleSelect(optionValue) {
    onChange(optionValue || null);
    setOpen(false);
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        aria-label={label}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 rounded-full border border-slate-300 bg-white py-2 pl-3.5 pr-3 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400"
      >
        <span className="truncate">{displayLabel}</span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 20 20"
          fill="none"
          className="h-4 w-4 shrink-0 text-slate-400"
          aria-hidden="true"
        >
          <path
            d="M5.5 8L10 12.5L14.5 8"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 z-30 mt-1.5 min-w-full overflow-hidden rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
          {allowEmpty && (
            <button
              type="button"
              onClick={() => handleSelect("")}
              className={`block w-full whitespace-nowrap px-4 py-2 text-left text-sm hover:bg-slate-50 ${
                !value ? "font-semibold text-slate-800" : "text-slate-600"
              }`}
            >
              {placeholder}
            </button>
          )}
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleSelect(opt.value)}
              className={`block w-full whitespace-nowrap px-4 py-2 text-left text-sm hover:bg-slate-50 ${
                value === opt.value
                  ? "font-semibold text-slate-800"
                  : "text-slate-600"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

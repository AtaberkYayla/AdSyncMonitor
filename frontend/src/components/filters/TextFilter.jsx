import { useState } from "react";

export default function TextFilter({ label, value, onChange, pattern, placeholder, icon }) {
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

  return (
    <label className="text-filter">
      {label}
      <div className="text-filter__input-wrap">
        {icon && <span className="text-filter__icon">{icon}</span>}
        <input
          type="text"
          value={value ?? ""}
          onChange={handleChange}
          placeholder={placeholder}
          className={error ? "text-filter__input--error" : ""}
        />
      </div>
      {error && <span className="text-filter__error">{error}</span>}
    </label>
  );
}
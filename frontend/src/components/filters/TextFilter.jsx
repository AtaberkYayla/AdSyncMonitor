import { useState } from "react";

export default function TextFilter({ label, value, onChange, pattern, placeholder }) {
  const [error, setError] = useState(null);

  function handleChange(e) {
    const raw = e.target.value;

    if (pattern && raw !== "" && !pattern.test(raw)) {
      setError("Only letters, spaces, and hyphens are allowed.");
      return; // reject the keystroke, don't update value
    }

    setError(null);
    onChange(raw === "" ? null : raw);
  }

  return (
    <label className="text-filter">
      {label}
      <input
        type="text"
        value={value ?? ""}
        onChange={handleChange}
        placeholder={placeholder}
      />
      {error && <span className="text-filter__error">{error}</span>}
    </label>
  );
}
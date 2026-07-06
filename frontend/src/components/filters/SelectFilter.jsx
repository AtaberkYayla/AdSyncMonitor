export default function SelectFilter({ label, value, options, onChange, placeholder = "All", allowEmpty = true }) {
  return (
    <label className="select-filter">
      {label}
      <select value={value ?? ""} onChange={(e) => onChange(e.target.value || null)}>
        {allowEmpty && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
export default function InputField({
  label,
  icon: Icon,
  type = 'text',
  value,
  onChange,
  placeholder,
  isTextarea = false,
  rows = 3,
  helperText,
  min,
  max,
  step,
  disabled = false,
}) {
  return (
    <div className="adm-field">
      {label && (
        <label className="adm-field__label">
          {Icon && <Icon size={13} />}
          <span>{label}</span>
        </label>
      )}
      {isTextarea ? (
        <textarea
          className="adm-field__control"
          value={value ?? ''}
          onChange={onChange}
          placeholder={placeholder}
          rows={rows}
          disabled={disabled}
        />
      ) : (
        <input
          className="adm-field__control"
          type={type}
          value={value ?? ''}
          onChange={onChange}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
        />
      )}
      {helperText && <p className="adm-field__help">{helperText}</p>}
    </div>
  );
}

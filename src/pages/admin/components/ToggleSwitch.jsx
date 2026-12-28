export default function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      className="adm-toggle"
      role="switch"
      aria-checked={Boolean(checked)}
      onClick={() => onChange(!checked)}
    >
      <span className={`adm-toggle__track${checked ? ' on' : ''}`}>
        <span className="adm-toggle__thumb" />
      </span>
      {label && <span>{label}</span>}
    </button>
  );
}

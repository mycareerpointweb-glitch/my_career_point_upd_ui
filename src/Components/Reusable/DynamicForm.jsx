// This remains the same as before, used for displaying selected items:
const Pill = ({ label, color, onRemove }) => (
  <div className={`DFORM_Pill DFORM_Pill--${color || 'default'}`}>
    <span>{label}</span>
    {onRemove && (
      <button className="DFORM_Pill_Remove" onClick={onRemove}>
        &times;
      </button>
    )}
  </div>
);

// --- New component for selectable options ---
const SelectableOptionPill = ({ option, isSelected, onClick, color }) => (
    <div
        className={`DFORM_SelectablePill DFORM_SelectablePill--${color || 'default'} ${isSelected ? 'DFORM_SelectablePill--Selected' : ''}`}
        onClick={() => onClick(option.value)}
        role="button"
        tabIndex="0"
    >
        {option.label}
    </div>
);
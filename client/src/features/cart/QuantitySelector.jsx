const buttonClass =
  'h-9 w-9 text-lg text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40';

function QuantitySelector({ value, max, onChange }) {
  return (
    <div className="inline-flex items-center rounded-md border border-slate-300 bg-white">
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="Decrease quantity"
      >
        -
      </button>
      <span className="w-10 text-center text-sm" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}

export default QuantitySelector;

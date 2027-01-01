const inputClass =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20';

/** Label + input (or textarea) + validation message. Extra props are passed to the control. */
function FormField({ label, name, error, as = 'input', className = '', ...props }) {
  const Control = as;
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <Control
        id={name}
        name={name}
        className={`${inputClass} ${error ? 'border-red-500' : ''}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default FormField;

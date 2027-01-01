const STYLES = {
  error: 'border-red-200 bg-red-50 text-red-700',
  success: 'border-green-200 bg-green-50 text-green-700',
  info: 'border-slate-200 bg-slate-50 text-slate-700',
};

function Alert({ type = 'error', children, action }) {
  if (!children) return null;
  return (
    <div
      className={`flex items-center justify-between gap-4 rounded-md border px-4 py-3 text-sm ${STYLES[type]}`}
      role={type === 'error' ? 'alert' : 'status'}
    >
      <div>{children}</div>
      {action}
    </div>
  );
}

export default Alert;

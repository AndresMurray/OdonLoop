const Alert = ({ type = 'info', message, detail, onClose }) => {
  const types = {
    success: 'bg-success-soft border-success-line text-success-ink',
    error: 'bg-danger-soft border-danger-line text-danger-ink',
    warning: 'bg-warning-soft border-warning-line text-warning-ink',
    info: 'bg-accent-soft border-accent-line text-accent-ink',
  };

  if (!message) return null;

  return (
    <div className={`border-l-4 p-4 mb-4 ${types[type]} relative`} role="alert">
      <p className="font-medium">{message}</p>
      {detail && (
        <p className="mt-2 text-sm whitespace-pre-wrap">{detail}</p>
      )}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-0 right-0 p-4 hover:opacity-70"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default Alert;

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Confirmar", cancelText = "Cancelar", variant = "danger" }) => {
  if (!isOpen) return null;

  const variantStyles = {
    danger: "bg-danger hover:bg-danger-hover",
    warning: "bg-warning hover:bg-warning-hover",
    info: "bg-accent hover:bg-accent-hover"
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-surface rounded-lg shadow-sm max-w-md w-full mx-4 animate-fadeIn">
        {/* Header */}
        <div className="px-6 py-4 border-b border-line">
          <h3 className="text-lg font-semibold text-ink">{title}</h3>
        </div>

        {/* Body */}
        <div className="px-6 py-4">
          <p className="text-ink-2 whitespace-pre-line">{message}</p>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-line flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-ink-2 bg-surface border border-line-strong rounded-md hover:bg-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-line-strong"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-medium text-ink rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${variantStyles[variant]}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;

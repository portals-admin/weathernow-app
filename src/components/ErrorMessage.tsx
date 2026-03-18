interface ErrorMessageProps {
  message: string;
  onDismiss: () => void;
}

export function ErrorMessage({ message, onDismiss }: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="bg-red-500/20 border border-red-400/40 rounded-xl p-4 flex items-start gap-3 backdrop-blur-sm"
    >
      <span className="text-2xl flex-shrink-0" aria-hidden="true">⚠️</span>
      <div className="flex-1">
        <p className="text-white text-sm">{message}</p>
      </div>
      <button
        onClick={onDismiss}
        className="text-white/60 hover:text-white transition-colors flex-shrink-0"
        aria-label="Dismiss error"
      >
        ✕
      </button>
    </div>
  );
}

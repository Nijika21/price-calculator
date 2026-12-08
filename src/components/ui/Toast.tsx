interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-20 lg:bottom-6 right-4 z-50 max-w-[calc(100vw-2rem)] mc-lore-surface px-4 py-2.5 text-[13px] font-bold"
    >
      {message}
    </div>
  );
}

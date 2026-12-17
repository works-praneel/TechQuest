import { cn } from '@techquest/shared';

interface Toast {
  id: string;
  title: string;
  description?: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

interface ToastStackProps {
  toasts: Toast[];
  onRemove?(id: string): void;
  className?: string;
}

const toastColors = {
  info: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
  success: 'bg-green-500/10 border-green-500/30 text-green-400',
  warning: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
  error: 'bg-red-500/10 border-red-500/30 text-red-400',
};

export function ToastStack({ toasts, onRemove, className }: ToastStackProps) {
  return (
    <div 
      className={cn(
        'fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full',
        className
      )}
    >
      {toasts.map((toast, index) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          index={index}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}

interface ToastItemProps {
  toast: Toast;
  index: number;
  onRemove?: (id: string) => void;
}

function ToastItem({ toast, index, onRemove }: ToastItemProps) {
  return (
    <div
      className={cn(
        'p-3 rounded-lg border shadow-lg pointer-events-auto animate-slideUp',
        toastColors[toast.type],
      )}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="flex items-start gap-2">
        <div className="flex-shrink-0">
          <Icon type={toast.type} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm">{toast.title}</p>
          {toast.description && (
            <p className="text-xs mt-0.5 opacity-90">{toast.description}</p>
          )}
        </div>
        <button
          onClick={() => onRemove?.(toast.id)}
          className="text-current opacity-50 hover:opacity-100 transition-opacity"
          aria-label="Close"
        >
          ×
        </button>
      </div>
    </div>
  );
}

interface IconProps {
  type: Toast['type'];
}

function Icon({ type }: IconProps) {
  const icons = {
    info: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-2h2v2zm0-4h-2V5h2v8z" />
      </svg>
    ),
    success: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    warning: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    error: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  };

  return (
    <div className="w-5 h-5 flex items-center justify-center">
      {icons[type]}
    </div>
  );
}
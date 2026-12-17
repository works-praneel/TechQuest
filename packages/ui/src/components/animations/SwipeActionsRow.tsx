import { useState, useRef } from 'react';
import { cn } from '@techquest/shared';

interface SwipeActionsRowProps<T> {
  item: T;
  renderItem: (item: T) => React.ReactNode;
  actions?: Array<{
    label: string;
    icon?: React.ReactNode;
    onClick: (item: T) => void;
    variant?: 'default' | 'destructive';
  }>;
  className?: string;
}

export function SwipeActionsRow<T>({ 
  item, 
  renderItem, 
  actions = [],
  className
}: SwipeActionsRowProps<T>) {
  const [translateX, setTranslateX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const startDragX = useRef(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    startDragX.current = e.touches[0].clientX;
    setIsSwiping(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isSwiping) return;
    
    const deltaX = e.touches[0].clientX - startDragX.current;
    const clampedX = Math.max(-120, Math.min(0, -deltaX));
    
    setTranslateX(clampedX);
  };

  const handleTouchEnd = () => {
    if (!isSwiping) return;
    
    const threshold = 60;
    
    if (Math.abs(translateX) > threshold && actions.length > 0) {
      // Execute first action (typically delete)
      actions[0].onClick(item);
    }
    
    setTranslateX(0);
    setIsSwiping(false);
  };

  return (
    <div
      className={cn('relative overflow-hidden rounded-lg', className)}
      style={{ transform: `translateX(${Math.min(0, translateX)}px)` }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Actions (visible when swiping) */}
      <div className="absolute inset-y-0 right-0 flex items-center gap-2 pr-4 z-10">
        {actions?.map((action) => (
          <ActionBadge
            key={action.label}
            action={action}
            isActive={isSwiping && Math.abs(translateX) > 30}
          />
        ))}
      </div>

      {/* Main content */}
      <div className="bg-slate-800/50 border border-slate-700/30 rounded-lg">
        <div className="p-4 flex items-center justify-between">
          <div className="flex-1">
            {renderItem(item)}
          </div>
          {actions?.map((action) => (
            <button
              key={action.label}
              className={cn(
                'ml-4 w-8 h-8 rounded-full hover:bg-red-500/20 flex items-center justify-center transition-all duration-200',
                action.variant === 'destructive' && 'bg-red-500/20'
              )}
              onClick={() => action.onClick(item)}
              aria-label={action.label}
            >
              {action.icon || '•'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface ActionBadgeProps {
  action: {
    label: string;
    icon?: React.ReactNode;
    onClick: (item: any) => void;
    variant?: 'default' | 'destructive';
  };
  isActive: boolean;
}

function ActionBadge({ action, isActive }: ActionBadgeProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 px-3 py-2 rounded-lg',
        'transition-all duration-200',
        action.variant === 'destructive' 
          ? 'bg-red-500/20 text-red-400'
          : 'bg-blue-500/20 text-blue-400',
        isActive && 'scale-105 opacity-100'
      )}
    >
      {action.icon || <span>•</span>}
      <span className="text-xs font-medium">{action.label}</span>
    </div>
  );
}
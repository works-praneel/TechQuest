import { useState, useRef, useEffect } from 'react';
import { cn } from '@techquest/shared';

interface OriginMenuProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: 'bottom' | 'top' | 'right' | 'left';
  className?: string;
}

export function OriginMenu({ 
  trigger, 
  children, 
  open: controlledOpen,
  onOpenChange,
  placement = 'bottom',
  className
}: OriginMenuProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = (open: boolean) => {
    if (controlledOpen !== undefined) {
      onOpenChange?.(open);
    } else {
      setInternalOpen(open);
    }
  };

  useEffect(() => {
    if (isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const menuHeight = 200;
      const menuWidth = 240;
      
      let top = rect.bottom + 8;
      let left = rect.left;
      
      // Adjust position based on placement
      switch (placement) {
        case 'top':
          top = rect.top - menuHeight - 8;
          break;
        case 'right':
          left = rect.right + 8;
          top = rect.top;
          break;
        case 'left':
          left = rect.left - menuWidth - 8;
          top = rect.top;
          break;
        case 'bottom':
          top = rect.bottom + 8;
          left = rect.left;
          break;
      }
      
      // Prevent overflow
      if (top < 8) top = 8;
      if (left < 8) left = 8;
      
      setPosition({ top, left });
    }
  }, [isOpen, placement]);

  const handleClose = () => setOpen(false);

  return (
    <div className="relative inline-block">
      <button
        ref={triggerRef}
        onClick={() => setOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2 px-4 py-2 rounded-lg',
          'bg-slate-800/50 hover:bg-slate-700 text-slate-200',
          'transition-all duration-200',
          'focus:outline-none focus:ring-2 focus:ring-blue-500'
        )}
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        {trigger}
        <ChevronIcon isOpen={isOpen} />
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          className={cn(
            'absolute z-10 bg-slate-800/95 backdrop-blur-sm',
            'border border-slate-700/50 rounded-xl min-w-[240px]',
            'shadow-xl animate-slideUp',
            className
          )}
          style={{ top: position.top, left: position.left }}
          role="menu"
          aria-orientation="vertical"
          onMouseLeave={handleClose}
        >
          {children}
        </div>
      )}
    </div>
  );
}

const ChevronIcon = ({ isOpen }: { isOpen: boolean }) => (
  <svg
    className={cn('w-4 h-4 transition-transform duration-200', isOpen && 'rotate-180')}
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <path d="M7 10l5 5 5-5z" />
  </svg>
);

// Export as Menu from origin
export const Menu = OriginMenu;
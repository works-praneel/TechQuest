import { useState, useRef, useEffect } from 'react';
import { cn } from '@techquest/shared';

interface ToggleSquashProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

export function ToggleSquash({ checked, onChange, disabled = false, className, 'aria-label': ariaLabel }: ToggleSquashProps) {
  const [isPressed, setIsPressed] = useState(false);
  const knobRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (knobRef.current) {
      const parentWidth = knobRef.current.parentElement?.offsetWidth || 40;
      const knobWidth = knobRef.current.offsetWidth;
      const maxKnobLeft = parentWidth - knobWidth - 4;
      const knobLeft = checked ? maxKnobLeft : 0;
      
      knobRef.current.style.transform = `translateX(${knobLeft}px) scale(${checked ? 1 : 0.8})`;
      knobRef.current.style.opacity = checked ? '1' : '0.5';
    }
  }, [checked]);

  return (
    <button
      className={cn(
        'relative inline-flex items-center rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-primary w-14' : 'bg-secondary w-10',
        className
      )}
      onMouseDown={() => !disabled && setIsPressed(true)}
      onMouseUp={() => { !disabled && setIsPressed(false); onChange(!checked); }}
      onTouchStart={() => !disabled && setIsPressed(true)}
      onTouchEnd={() => { !disabled && setIsPressed(false); onChange(!checked); }}
      aria-label={ariaLabel || 'Toggle'}
      aria-checked={checked}
      disabled={disabled}
    >
      <div
        ref={knobRef}
        className={cn(
          'bg-background text-foreground rounded-full flex items-center justify-center transition-all duration-300',
          'transform-gpu',
          isPressed && 'scale-90',
          checked ? 'w-10 h-10' : 'w-8 h-8',
          'transition-transform'
        )}
      >
        {checked ? <CheckIcon className="w-5 h-5" /> : <XIcon className="w-4 h-4" />}
      </div>
    </button>
  );
}

const CheckIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const XIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);
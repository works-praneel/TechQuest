import { useState } from 'react';
import { cn } from '@techquest/shared';

interface ProgressButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
  'aria-label'?: string;
}

export function ProgressButton({ onClick, disabled = false, className, children, 'aria-label': ariaLabel }: ProgressButtonProps) {
  const [progress, setProgress] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleClick = () => {
    if (disabled || !onClick) return;
    
    setIsAnimating(true);
    setProgress(0);
    
    let current = 0;
    const interval = setInterval(() => {
      current += 2;
      if (current >= 100) {
        current = 100;
        clearInterval(interval);
      }
      setProgress(current);
    }, 15);

    setTimeout(() => {
      setIsAnimating(false);
      clearInterval(interval);
      setProgress(0);
    }, 1500);

    onClick();
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={cn(
        'relative inline-flex items-center justify-center rounded-lg px-6 py-3',
        'font-medium transition-all duration-200',
        disabled ? 'cursor-not-allowed opacity-50 bg-slate-600 text-slate-400' : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg hover:shadow-xl',
        isAnimating && 'hover:scale-95',
        className
      )}
      aria-label={ariaLabel}
    >
      {/* Progress bar overlay */}
      {isAnimating && (
        <div 
          className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg transition-all duration-300"
          style={{ transform: `scaleX(${progress / 100})`, transformOrigin: 'left' }}
        />
      )}
      
      {/* Button content */}
      <span className={cn('relative flex items-center gap-2', isAnimating && 'invisible')}>
        {children || 'Action Button'}
      </span>
      
      {/* Progress indicator */}
      {isAnimating && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-white">Processing...</span>
        </div>
      )}
    </button>
  );
}
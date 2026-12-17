import { cn } from '@techquest/shared';

interface CheckmarkDrawProps {
  checked?: boolean;
  indeterminate?: boolean;
  className?: string;
  'aria-label'?: string;
  size?: number;
}

export function CheckmarkDraw({ 
  checked = false, 
  indeterminate = false,
  className,
  'aria-label': ariaLabel,
  size = 48 
}: CheckmarkDrawProps) {
  return (
    <button
      className={cn(
        'rounded-full flex items-center justify-center transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
        checked ? 'bg-green-500' : 'bg-slate-700 hover:bg-slate-600',
        className
      )}
      style={{ width: size, height: size }}
      aria-label={ariaLabel || (checked ? 'Checked' : 'Unchecked')}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-white"
      >
        {/* Circle outline - draws when checked */}
        <circle
          cx="24"
          cy="24"
          r="20"
          style={{
            strokeDasharray: 50,
            strokeDashoffset: checked ? 0 : 50,
            transition: 'stroke-dashoffset 0.3s ease-in-out',
          }}
        />
        
        {/* Checkmark - draws when checked */}
        <path
          d="M14 24l8 8 16-16"
          style={{
            strokeDasharray: 24,
            strokeDashoffset: checked ? 0 : 24,
            transition: 'stroke-dashoffset 0.3s ease-in-out',
          }}
        />
        
        {/* Indeterminate bar */}
        {indeterminate && (
          <line x1="14" y1="24" x2="34" y2="24" />
        )}
      </svg>
    </button>
  );
}
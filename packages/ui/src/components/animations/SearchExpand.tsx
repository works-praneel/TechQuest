import { useState, useRef, useEffect } from 'react';
import { cn } from '@techquest/shared';

interface SearchExpandProps {
  placeholder?: string;
  className?: string;
  'aria-label'?: string;
  showIcon?: boolean;
}

const SearchIcon = () => (
  <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1116.65 16.65z" />
  </svg>
);

export function SearchExpand({ 
  placeholder = 'Search...', 
  className, 
  'aria-label': ariaLabel,
  showIcon = true 
}: SearchExpandProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isExpanded && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isExpanded]);

  return (
    <div 
      className={cn(
        'relative transition-all duration-300',
        isExpanded ? 'w-auto' : 'w-10',
        className
      )}
    >
      {/* Search icon - unrolls from edge */}
      {showIcon && !isExpanded && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center transition-all duration-300">
          <SearchIcon />
          <span 
            className={cn(
              'ml-2 text-sm transition-all duration-300',
              'w-auto opacity-100'
            )}
          >
            Search
          </span>
        </div>
      )}

      {/* Input field */}
      <input
        ref={inputRef}
        type="search"
        placeholder={placeholder}
        className={cn(
          'w-full pl-10 pr-4 py-2 rounded-lg border transition-all duration-300',
          'bg-slate-800/50 border-slate-700/50 text-white placeholder:text-slate-400',
          'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
          isExpanded ? 'w-auto opacity-100' : 'opacity-0 pointer-events-none',
          'transform-gpu'
        )}
        onFocus={() => setIsExpanded(true)}
        onBlur={() => {
          if (!inputRef.current?.value) {
            setIsExpanded(false);
          }
        }}
        aria-label={ariaLabel}
      />
    </div>
  );
}
import { useState } from 'react';
import { cn } from '@techquest/shared';

interface TabPillGlideProps {
  tabs: Array<{
    id: string;
    label: string;
  }>;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  'aria-label'?: string;
}

export function TabPillGlide({ 
  tabs, 
  value, 
  onChange,
  className,
  'aria-label': ariaLabel 
}: TabPillGlideProps) {
  const [animating, setAnimating] = useState(false);

  const handleTabClick = (id: string) => {
    if (id !== value) {
      setAnimating(true);
      setTimeout(() => {
        onChange(id);
        setAnimating(false);
      }, 150);
    }
  };

  return (
    <div 
      className={cn(
        'inline-flex items-center gap-2 p-1 bg-slate-800/50 rounded-full',
        'border border-slate-700/30',
        className
      )}
      role="tablist"
      aria-label={ariaLabel}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === value;
        
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => handleTabClick(tab.id)}
            className={cn(
              'relative px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
              isActive ? 'text-white' : 'text-slate-400 hover:text-white',
              'pointer-events-auto',
              animating && isActive && 'animate-pulse'
            )}
          >
            {isActive && (
              <div 
                className="absolute inset-0 bg-blue-500/20 rounded-full animate-fade-in"
                style={{ animationDelay: '0.2s' }}
              />
            )}
            
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
import { useState, useRef, useEffect } from 'react';
import { cn } from '@techquest/shared';

interface LiquidFillProps {
  value: number;
  maxValue?: number;
  color?: string;
  className?: string;
  'aria-label'?: string;
}

export function LiquidFill({ 
  value, 
  maxValue = 100, 
  color = '#f97316',
  className,
  'aria-label': ariaLabel 
}: LiquidFillProps) {
  const [animateValue, setAnimateValue] = useState(0);
  const fillRef = useRef<HTMLDivElement>(null);
  
  const targetPercentage = Math.min(100, Math.max(0, (value / maxValue) * 100));

  useEffect(() => {
    const start = animateValue;
    const end = targetPercentage;
    const duration = 600;
    let startTime: number | null = null;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentValue = start + (end - start) * eased;
      setAnimateValue(currentValue);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [targetPercentage]);

  useEffect(() => {
    if (fillRef.current) {
      fillRef.current.style.height = `${targetPercentage}%`;
    }
  }, [targetPercentage]);

  return (
    <div
      className={cn('relative w-full bg-slate-700/30 rounded-full overflow-hidden border border-slate-600/30', className)}
      style={{ height: '24px' }}
      aria-label={ariaLabel}
    >
      <div
        ref={fillRef}
        className="absolute bottom-0 left-0 rounded-full transition-all duration-500 transform-gpu"
        style={{
          height: `${animateValue}%`,
          backgroundColor: color,
          opacity: 0.8,
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span className="text-xs font-mono text-slate-300">
          {value < 100 ? `${Math.round(value)}%` : '100%'}
        </span>
      </div>
    </div>
  );
}
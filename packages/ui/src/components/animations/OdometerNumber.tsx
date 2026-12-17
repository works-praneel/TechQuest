import { useState, useEffect } from 'react';
import { cn } from '@techquest/shared';

interface OdometerNumberProps {
  value: number;
  className?: string;
  'aria-label'?: string;
}

export function OdometerNumber({ value, className, 'aria-label': ariaLabel }: OdometerNumberProps) {
  const [displayValue, setDisplayValue] = useState(value);
  
  useEffect(() => {
    setDisplayValue(value);
  }, [value]);

  const digits = displayValue.toString().padStart(4, '0').split('');

  return (
    <div className={cn('flex font-mono text-2xl tracking-wider', className)} aria-label={ariaLabel}>
      {digits.map((digit, index) => (
        <Digit key={index} digit={digit} />
      ))}
    </div>
  );
}

const Digit = ({ digit }: { digit: string; prevDigit?: string }) => (
  <div className="relative h-10 w-8 flex items-center justify-center text-foreground animate-textRoll">
    <span className="text-3xl font-bold leading-none">{digit}</span>
  </div>
);
import { useState, useEffect } from 'react';
import { cn } from '@techquest/shared';

interface TextDecodeProps {
  text: string;
  speed?: number;
  className?: string;
  'aria-label'?: string;
}

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()'.split('');

export function TextDecode({ text, speed = 50, className, 'aria-label': ariaLabel }: TextDecodeProps) {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < text.length) {
        let scrambled = '';
        for (let i = 0; i <= currentIndex; i++) {
          scrambled += i === currentIndex ? text[i] : CHARS[Math.floor(Math.random() * CHARS.length)];
        }
        setDisplayedText(scrambled);
        currentIndex++;
      } else {
        clearInterval(interval);
        setDisplayedText(text);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text]);

  return (
    <span className={cn('font-bold tracking-wide', className)} aria-label={ariaLabel}>
      {displayedText}
    </span>
  );
}
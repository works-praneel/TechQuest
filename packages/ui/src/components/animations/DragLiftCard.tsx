import { useState, useRef } from 'react';
import { cn } from '@techquest/shared';

interface DragLiftCardProps {
  children: React.ReactNode;
  className?: string;
  'aria-label'?: string;
}

export function DragLiftCard({ children, className, 'aria-label': ariaLabel }: DragLiftCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [shadowIntensity, setShadowIntensity] = useState(0);
  const startPos = useRef({ x: 0, y: 0 });

  return (
    <div
      className={cn(
        'rounded-xl border bg-card text-card-foreground transition-all duration-300',
        'transform-gpu cursor-grab',
        isDragging && 'cursor-grabbing',
        className
      )}
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0) scale(${1 - shadowIntensity * 0.05})`,
        boxShadow: isDragging 
          ? `0 20px 40px rgba(0,0,0,0.4), 0 ${10 + shadowIntensity * 20}px 20px rgba(0,0,0,0.3)`
          : '0 4px 6px rgba(0,0,0,0.1)',
      }}
      aria-label={ariaLabel}
      onTouchStart={(e) => {
        setIsDragging(true);
        startPos.current = {
          x: (e.touches[0] as any).clientX,
          y: (e.touches[0] as any).clientY,
        };
      }}
      onTouchMove={(e) => {
        if (!isDragging) return;
        const touch = e.touches[0] as any;
        const deltaX = touch.clientX - startPos.current.x;
        const deltaY = touch.clientY - startPos.current.y;
        setPosition({ x: deltaX, y: deltaY });
        const distance = Math.sqrt(deltaX ** 2 + deltaY ** 2);
        setShadowIntensity(Math.min(1, distance / 200));
      }}
      onTouchEnd={() => {
        setIsDragging(false);
        setPosition({ x: 0, y: 0 });
        setShadowIntensity(0);
      }}
    >
      {children}
    </div>
  );
}
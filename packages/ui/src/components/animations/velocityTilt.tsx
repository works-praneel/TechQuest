import { useState, useRef, useEffect } from 'react';
import { cn } from '@techquest/shared';

interface VelocityTiltProps {
  children: React.ReactNode;
  className?: string;
  'aria-label'?: string;
}

export function VelocityTilt({ children, className, 'aria-label': ariaLabel }: VelocityTiltProps) {
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const startPoint = useRef<{ x: number; y: number } | null>(null);
  const startTime = useRef<number>(0);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
    };
  }, []);

  const handleTouchStart = (e: React.MouseEvent | React.TouchEvent) => {
    if ('touches' in e) {
      startPoint.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
      startTime.current = performance.now();
    }
  };

  const handleTouchMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!startPoint.current) return;
    
    if ('touches' in e) {
      const deltaX = e.touches[0].clientX - startPoint.current.x;
      const deltaY = e.touches[0].clientY - startPoint.current.y;
      
      const maxTilt = 15;
      const xTilt = (deltaX / 100) * maxTilt;
      const yTilt = (deltaY / 100) * maxTilt;
      
      setRotateX(-yTilt);
      setRotateY(xTilt);
      
      const elapsed = performance.now() - startTime.current;
      const distance = Math.sqrt(deltaX ** 2 + deltaY ** 2);
      const vel = distance / Math.max(elapsed, 1);
      setVelocity(vel);
    }
  };

  const handleTouchEnd = () => {
    // Bounce back animation
    const duration = 500;
    const startX = rotateX;
    const startY = rotateY;
    const startTimeAnim = performance.now();
    
    const animateBack = (currentTime: number) => {
      const elapsed = currentTime - startTimeAnim;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      
      setRotateX(startX * (1 - ease));
      setRotateY(startY * (1 - ease));
      
      if (progress < 1) {
        requestAnimationFrame(animateBack);
      } else {
        setVelocity(0);
      }
    };
    
    startPoint.current = null;
    requestAnimationFrame(animateBack);
  };

  return (
    <div
      className={cn('transform-gpu transition-transform duration-200', className)}
      style={{
        transform: `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        filter: velocity > 0.01 ? 'brightness(1.05)' : 'brightness(1)',
      }}
      onMouseEnter={handleTouchStart}
      onMouseMove={handleTouchMove}
      onMouseLeave={handleTouchEnd}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-label={ariaLabel}
    >
      {children}
    </div>
  );
}
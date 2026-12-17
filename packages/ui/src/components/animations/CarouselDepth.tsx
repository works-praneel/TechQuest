import { useState } from 'react';
import { cn } from '@techquest/shared';

interface CarouselDepthProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
  className?: string;
}

export function CarouselDepth<T>({ 
  items, 
  renderItem, 
  className,
}: CarouselDepthProps<T>) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  return (
    <div 
      className={cn('relative overflow-hidden rounded-xl', className)}
      style={{ perspective: 1000 }}
    >
      {/* Navigation */}
      <button
        onClick={goToPrev}
        className={cn(
          'absolute left-4 top-1/2 -translate-y-1/2 z-10',
          'w-10 h-10 rounded-full bg-slate-800/70 hover:bg-slate-700',
          'flex items-center justify-center transition-all duration-200',
          'focus:outline-none focus:ring-2 focus:ring-blue-500'
        )}
        aria-label="Previous"
      >
        ←
      </button>
      
      <button
        onClick={goToNext}
        className={cn(
          'absolute right-4 top-1/2 -translate-y-1/2 z-10',
          'w-10 h-10 rounded-full bg-slate-800/70 hover:bg-slate-700',
          'flex items-center justify-center transition-all duration-200',
          'focus:outline-none focus:ring-2 focus:ring-blue-500'
        )}
        aria-label="Next"
      >
        →
      </button>

      {/* Current item */}
      <div className="relative h-full">
        <div 
          className={cn(
            'rounded-xl border transition-all duration-500',
            'border-blue-500 shadow-xl',
            items.length > 1 && 'md:scale-95'
          )}
        >
          {renderItem(items[currentIndex])}
        </div>
        
        {/* Dots indicator */}
        {items.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {items.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={cn(
                  'w-2 h-2 rounded-full transition-all duration-200',
                  i === currentIndex ? 'w-3 h-3 bg-blue-500' : 'bg-slate-500/30'
                )}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
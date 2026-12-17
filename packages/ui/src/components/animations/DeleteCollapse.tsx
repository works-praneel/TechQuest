import { useState } from 'react';
import { cn } from '@techquest/shared';

interface DeleteCollapseProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
  onDelete?: (item: T) => void;
  itemKey?: (item: T) => string | number;
}

export function DeleteCollapse<T>({ 
  items, 
  renderItem, 
  onDelete,
  itemKey = (item: any) => item.id || Math.random()
}: DeleteCollapseProps<T>) {
  const [deletedItems, setDeletedItems] = useState<Set<string>>(new Set());

  const handleDelete = (item: T) => {
    const key = String(itemKey(item));
    setDeletedItems(prev => new Set([...prev, key]));
    
    setTimeout(() => {
      onDelete?.(item);
    }, 300);
  };

  return (
    <div className="space-y-2">
      {items
        .filter(item => !deletedItems.has(String(itemKey(item))))
        .map((item) => (
        <motion.div
          key={String(itemKey(item))}
          initial={{ opacity: 1, height: 'auto' }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className={cn(
            'rounded-lg bg-slate-800/50 border border-slate-700/30',
            'overflow-hidden'
          )}
        >
          <div className="p-4 flex items-center justify-between">
            <div className="flex-1">
              {renderItem(item)}
            </div>
            <button
              className="ml-4 w-8 h-8 rounded-full hover:bg-red-500/20 flex items-center justify-center transition-all duration-200"
              onClick={() => handleDelete(item)}
              aria-label="Delete"
            >
              <TrashIcon />
            </button>
          </div>
        </motion.div>
      ))}
      
      {items.filter(item => !deletedItems.has(String(itemKey(item)))).length === 0 && (
        <div className="text-center py-8 text-slate-500 animate-fade-in">
          No items to display
        </div>
      )}
    </div>
  );
}

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.999-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

// Simple motion-like div for animations
const motion = {
  div: ({ children, initial, animate, exit, className }: any) => {
    return (
      <div 
        className={className}
        style={{ 
          animation: exit ? 'fadeOut 0.2s forwards' : (animate ? 'fadeIn 0.3s' : ''),
          ...initial
        }}
      >
        {children}
      </div>
    );
  }
};

// Add CSS for fadeOut if not exists
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes fadeOut {
      from { opacity: 1; height: var(--fade-height, 100%); }
      to { opacity: 0; height: 0; }
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `;
  document.head.appendChild(style);
}
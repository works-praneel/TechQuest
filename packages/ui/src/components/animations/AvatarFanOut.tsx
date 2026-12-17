import { useState } from 'react';
import { cn } from '@techquest/shared';

interface AvatarFanOutProps {
  avatars: Array<{
    id: string;
    name: string;
    avatarUrl?: string;
  }>;
  className?: string;
  'aria-label'?: string;
}

export function AvatarFanOut({ avatars, className, 'aria-label': ariaLabel }: AvatarFanOutProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className={cn('relative inline-flex items-center justify-center', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label={ariaLabel}
    >
      {/* Stacked avatars */}
      {avatars.map((avatar, index) => {
        return (
          <AvatarItem
            key={avatar.id}
            avatar={avatar}
            index={index}
            total={avatars.length}
            isHovered={isHovered}
          />
        );
      })}
      
      {/* View all indicator */}
      {avatars.length > 3 && (
        <span 
          className={cn(
            'absolute text-xs font-medium text-slate-400 bg-slate-800/70 px-2 py-0.5 rounded-full',
            isHovered && 'opacity-0 pointer-events-none'
          )}
        >
          +{avatars.length - 3}
        </span>
      )}
    </div>
  );
}

interface AvatarItemProps {
  avatar: { id: string; name: string; avatarUrl?: string };
  index: number;
  total: number;
  isHovered: boolean;
}

function AvatarItem({ avatar, index, total, isHovered }: AvatarItemProps) {
  return (
    <div
      className={cn(
        'absolute rounded-full overflow-hidden border-2 transition-all duration-300',
        isHovered && 'scale-110',
        'transform-gpu'
      )}
      style={{
        width: 40,
        height: 40,
        left: '50%',
        top: '50%',
        zIndex: total - index,
        transform: isHovered 
          ? `translate(-50%, -50%) rotate(${index === 0 ? 0 : (index - Math.floor(total / 2)) * 30}deg) translate(0, -40px)`
          : 'translate(-50%, -50%)',
      }}
    >
      {avatar.avatarUrl ? (
        <img 
          src={avatar.avatarUrl} 
          alt={avatar.name}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
          {avatar.name.charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}
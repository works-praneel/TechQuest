import { Heart, RotateCcw } from 'lucide-react';
import { useLivesStore } from '../store/livesStore';
import { useAuthStore } from '../store/authStore';

export function LifeHearts({ compact = false, showContinue = true }: { compact?: boolean; showContinue?: boolean }) {
  const { currentLives, continueSession } = useLivesStore();
  const { hintTokens, spendHintTokens } = useAuthStore();
  
  if (!currentLives) return null;
  
  const { current_lives, max_lives, config } = currentLives;
  const lostLives = max_lives - current_lives;
  
  const size = compact ? 'w-5 h-5' : 'w-6 h-6';
  const gap = compact ? 'gap-1' : 'gap-2';
  
  const handleContinue = () => {
    const result = continueSession(hintTokens);
    if (result.success) {
      spendHintTokens(result.hintTokens);
    }
  };
  
  return (
    <div className={`flex items-center ${gap}`} role="img" aria-label={`Lives: ${current_lives} of ${max_lives}`}>
      {/* Current lives - Liquid heart effect */}
      {Array.from({ length: current_lives }).map((_, i) => (
        <div
          key={`life-${i}`}
          className="relative group"
        >
          <Heart
            className={`${size} text-red-500 transition-all duration-300 group-hover:scale-110`}
            fill="currentColor"
            aria-hidden="true"
          />
          {/* Liquid fill effect */}
          <div 
            className="absolute bottom-0 left-0 rounded-full bg-red-400/40 pointer-events-none"
            style={{ 
              height: '70%',
              animationDelay: `${i * 0.1}s`
            }}
          />
        </div>
      ))}
      
      {/* Lost lives (empty hearts) */}
      {Array.from({ length: lostLives }).map((_, i) => (
        <Heart
          key={`lost-${i}`}
          className={`${size} text-slate-400 dark:text-slate-700 opacity-50`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      ))}
      
      {/* Continue button with squash effect */}
      {showContinue && current_lives === 0 && !compact && (
        <button
          onClick={handleContinue}
          disabled={hintTokens < config.continue_token_cost}
          className="ml-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200 dark:bg-amber-600/20 dark:text-amber-400 dark:hover:bg-amber-600/30 text-sm font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label={`Continue for ${config.continue_token_cost} hint tokens`}
        >
          <RotateCcw className="w-4 h-4" />
          <span>Continue</span>
          <span className="px-2 py-0.5 bg-amber-600 text-white text-xs rounded">
            {config.continue_token_cost} 💡
          </span>
        </button>
      )}
      
      {/* Lives count - Odometer style */}
      {!compact && (
        <span className="ml-2 text-sm text-slate-600 dark:text-slate-400 font-mono animate-fade-in">
          {current_lives}/{max_lives}
        </span>
      )}
    </div>
  );
}

export function LifeHeartIcon({ filled = true, size = 'w-6 h-6' }: { filled?: boolean; size?: string }) {
  return (
    <div className="transition-transform duration-200 hover:scale-110 active:scale-95">
      {filled ? (
        <div className="relative">
          <Heart className={`${size} text-red-500`} fill="currentColor" />
          <div 
            className="absolute -bottom-1 -left-1 w-2 h-2 bg-red-400 rounded-full animate-fade-in"
            style={{ animationDelay: '0.2s' }}
          />
        </div>
      ) : (
        <Heart className={`${size} text-slate-700 opacity-30`} strokeWidth={1.5} />
      )}
    </div>
  );
}
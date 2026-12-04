import { Heart, HeartHandshake, RotateCcw } from 'lucide-react';
import { useLivesStore } from '../store/livesStore';
import { useAuthStore } from '../store/authStore';

export function LifeHearts({ compact = false, showContinue = true }: { compact?: boolean; showContinue?: boolean }) {
  const { currentLives, gainLife, useContinue, isGameOver } = useLivesStore();
  const { hintTokens, spendHintTokens } = useAuthStore();
  
  if (!currentLives) return null;
  
  const { current_lives, max_lives, config, continues_used } = currentLives;
  const lostLives = max_lives - current_lives;
  
  const size = compact ? 'w-5 h-5' : 'w-6 h-6';
  const gap = compact ? 'gap-1' : 'gap-2';
  
  return (
    <div className={`flex items-center ${gap}`} role="img" aria-label={`Lives: ${current_lives} of ${max_lives}`}>
      {/* Current lives */}
      {Array.from({ length: current_lives }).map((_, i) => (
        <Heart
          key={`life-${i}`}
          className={`${size} text-red-500 transition-all duration-300 hover:scale-110`}
          fill="currentColor"
          aria-hidden="true"
        />
      ))}
      
      {/* Lost lives (empty hearts) */}
      {Array.from({ length: lostLives }).map((_, i) => (
        <Heart
          key={`lost-${i}`}
          className={`${size} text-slate-700 opacity-30`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      ))}
      
      {/* Continue button */}
      {showContinue && current_lives === 0 && !compact && (
        <button
          onClick={() => {
            const result = useContinue(hintTokens);
            if (result.success) {
              spendHintTokens(result.hintTokens - hintTokens);
            }
          }}
          disabled={hintTokens < config.continue_token_cost}
          className="ml-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600/20 text-amber-400 hover:bg-amber-600/30 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label={`Continue for ${config.continue_token_cost} hint tokens`}
        >
          <RotateCcw className="w-4 h-4" />
          <span>Continue</span>
          <span className="px-2 py-0.5 bg-amber-600 text-white text-xs rounded">{config.continue_token_cost} 💡</span>
        </button>
      )}
      
      {/* Lives count */}
      {!compact && (
        <span className="ml-2 text-sm text-slate-400 font-mono">
          {current_lives}/{max_lives}
        </span>
      )}
    </div>
  );
}

export function LifeHeartIcon({ filled = true, size = 'w-6 h-6' }: { filled?: boolean; size?: string }) {
  return filled ? (
    <Heart className={`${size} text-red-500`} fill="currentColor" />
  ) : (
    <Heart className={`${size} text-slate-700 opacity-30`} strokeWidth={1.5} />
  );
}
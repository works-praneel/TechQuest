import { describe, it, expect } from 'vitest';

export const calculateLevel = (totalXp: number): number => {
  const baseXp = 100;
  const exponent = 1.5;
  let level = 1;
  let requiredXp = baseXp;
  let accumulatedXp = 0;

  while (accumulatedXp + requiredXp <= totalXp) {
    accumulatedXp += requiredXp;
    level++;
    requiredXp = Math.floor(baseXp * Math.pow(level, exponent));
  }

  return level;
};

describe('XP and Level Calculation', () => {
  it('starts at level 1 with 0 XP', () => {
    expect(calculateLevel(0)).toBe(1);
  });

  it('remains level 1 with XP below the base threshold', () => {
    expect(calculateLevel(99)).toBe(1);
  });

  it('reaches level 2 at exactly 100 XP', () => {
    expect(calculateLevel(100)).toBe(2);
  });

  it('progresses smoothly without NaN or infinite loops at high XP', () => {
    const levelHigh = calculateLevel(50000);
    expect(levelHigh).toBeGreaterThan(10);
    expect(Number.isInteger(levelHigh)).toBe(true);
  });
});

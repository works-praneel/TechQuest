import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
}

export function formatXP(xp: number): string {
  if (xp >= 1000000) return `${(xp / 1000000).toFixed(1)}M`;
  if (xp >= 1000) return `${(xp / 1000).toFixed(1)}K`;
  return xp.toString();
}

export function calculateLevel(xp: number, baseXp = 100, exponent = 1.5): number {
  if (xp <= 0) return 1;
  return Math.floor(Math.pow(xp / baseXp, 1 / exponent)) + 1;
}

export function xpForLevel(level: number, baseXp = 100, exponent = 1.5): number {
  return Math.floor(baseXp * Math.pow(level, exponent));
}

export function xpForNextLevel(level: number, baseXp = 100, exponent = 1.5): number {
  return xpForLevel(level + 1, baseXp, exponent) - xpForLevel(level, baseXp, exponent);
}
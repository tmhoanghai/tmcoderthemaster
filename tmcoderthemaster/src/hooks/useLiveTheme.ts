import { useGameStore } from '../store/gameStore';
import { useShallow } from 'zustand/react/shallow';

export type TimePeriod = 'morning' | 'afternoon' | 'sunset' | 'night';

export interface ThemeConfig {
  period: TimePeriod;
  gradient: string;
  isDay: boolean;
  celestialType: 'sun' | 'moon';
  celestialPosition: { x: number; y: number }; // 0 to 100
  celestialOpacity: number;
  starsOpacity: number;
}

export function useLiveTheme() {
  const { themeMode, gameTime, isAccelerationActive } = useGameStore(useShallow(state => ({
    themeMode: state.themeMode,
    gameTime: state.gameTime,
    isAccelerationActive: state.isAccelerationActive
  })));
  const currentTime = new Date(gameTime);

  const hour = currentTime.getHours();
  const minute = currentTime.getMinutes();
  const timeInDecimal = hour + minute / 60;

  // Determine period
  let period: TimePeriod = 'night';
  if (timeInDecimal >= 6 && timeInDecimal < 12) period = 'morning';
  else if (timeInDecimal >= 12 && timeInDecimal < 17) period = 'afternoon';
  else if (timeInDecimal >= 17 && timeInDecimal < 18) period = 'sunset';
  else period = 'night';

  // Live theme logic
  let gradient = '';
  let isDay = true;
  let celestialType: 'sun' | 'moon' = 'sun';
  let celestialOpacity = 1;
  let starsOpacity = 0;

  switch (period) {
    case 'morning':
      gradient = 'from-sky-300 to-gray-100';
      isDay = true;
      celestialType = 'sun';
      break;
    case 'afternoon':
      gradient = 'from-blue-200 to-gray-100';
      isDay = true;
      celestialType = 'sun';
      break;
    case 'sunset':
      gradient = 'from-orange-400 via-purple-500 to-indigo-900';
      isDay = true;
      celestialType = 'sun';
      break;
    case 'night':
      gradient = 'from-black via-[#0f172a] to-[#020617]';
      isDay = false;
      celestialType = 'moon';
      starsOpacity = 0;
      break;
  }

  // Calculate celestial position (arc)
  // Both sun and moon follow the exact same trajectory:
  // Start at bottom-left (x=0, y=100), peak at top-center (x=50, y=10), end at bottom-right (x=100, y=100)
  let x = 0;
  let y = 0;
  let progress = 0;

  if (timeInDecimal >= 6 && timeInDecimal < 18) {
    // Day: 6:00 to 18:00 (12 hours)
    celestialType = 'sun';
    progress = (timeInDecimal - 6) / 12; // 0 to 1
  } else {
    // Night: 18:00 to 6:00 (12 hours)
    celestialType = 'moon';
    if (timeInDecimal >= 18) {
      progress = (timeInDecimal - 18) / 12;
    } else {
      progress = (timeInDecimal + 6) / 12;
    }
  }

  x = progress * 100;
  
  // Parabola equation: y = a * (x - h)^2 + k
  // Vertex at (0.5, 90) -> height is 90% of screen (top is 10%)
  // Roots at 0 and 1 -> y = 0
  // 0 = a * (0 - 0.5)^2 + 90 => a * 0.25 = -90 => a = -360
  // y = -360 * (progress - 0.5)^2 + 90
  
  const height = 90; // Peak height (90% from bottom)
  y = height - (4 * height * Math.pow(progress - 0.5, 2));
  
  // Ensure y doesn't go below 0
  if (y < 0) y = 0;
  
  // Invert for CSS top (0 is top, 100 is bottom)
  // We want it to start at top=100%, peak at top=10%, end at top=100%
  y = 100 - y;

  return {
    period,
    gradient,
    isDay,
    celestialType,
    celestialPosition: { x, y },
    celestialOpacity,
    starsOpacity,
  };
}

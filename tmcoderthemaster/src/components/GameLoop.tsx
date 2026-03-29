import React, { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

export const GameLoop: React.FC = () => {
  const setGameTime = useGameStore(state => state.setGameTime);
  const setCycleTime = useGameStore(state => state.setCycleTime);

  useEffect(() => {
    let lastTime = Date.now();

    const interval = setInterval(() => {
      const now = Date.now();
      const delta = Math.min(now - lastTime, 100); // Cap delta at 100ms to prevent huge jumps
      lastTime = now;
      
      const state = useGameStore.getState();
      
      let gameSpeed = 1;
      let cycleSpeed = 1;
      
      if (state.isTimeStopActive) {
        gameSpeed = 0;
        cycleSpeed = 0;
      } else if (state.isAccelerationActive) {
        // Made in Heaven effect: 2 real seconds = 1 in-game day (86400 seconds)
        // 86,400,000 ms / 2000 ms = 43200
        gameSpeed = 43200; 
        cycleSpeed = 1000;  
      } else {
        // When not active, we just let time flow normally (1:1 with real time)
        // No more snapping back to realTime to prevent "resetting with the sun"
      }
      
      if (gameSpeed > 0) {
        setGameTime(prev => prev + delta * gameSpeed);
      }
      setCycleTime(prev => prev + delta * cycleSpeed);

      // Update isDay based on gameTime
      const hour = new Date(state.gameTime).getHours();
      const isDayNow = hour >= 6 && hour < 18;
      if (isDayNow !== state.isDay) {
        state.setIsDay(isDayNow);
      }
    }, 33); // 30fps for smooth sun/moon movement

    return () => clearInterval(interval);
  }, [setGameTime, setCycleTime]);

  return null;
};

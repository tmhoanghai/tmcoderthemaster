import React from 'react';
import { motion } from 'motion/react';
import { useLiveTheme } from '../hooks/useLiveTheme';
import { Sun, Moon, Star } from 'lucide-react';
import { cn } from '../lib/utils';

export const LiveBackground: React.FC = () => {
  const theme = useLiveTheme();

  return (
    <div className={cn("fixed inset-0 z-0 transition-colors duration-1000 bg-gradient-to-b", theme.gradient)}>
      {/* Celestial Body (Sun/Moon) */}
      <div
        className="absolute z-10 pointer-events-none"
        style={{
          left: `${theme.celestialPosition.x}%`,
          top: `${theme.celestialPosition.y}%`,
          opacity: theme.celestialOpacity
        }}
      >
        {theme.celestialType === 'sun' ? (
          <div className="relative">
            <div className="w-16 h-16 bg-yellow-400 rounded-full shadow-[0_0_20px_rgba(250,204,21,0.8)]" />
          </div>
        ) : (
          <div className="relative">
            <div className="w-14 h-14 bg-blue-100 rounded-full shadow-[0_0_20px_rgba(219,234,254,0.8)]" />
          </div>
        )}
      </div>

      {/* Distant Mountains / Horizon */}
      <div className="absolute bottom-0 left-0 w-full h-1/3 opacity-20 pointer-events-none">
        <svg viewBox="0 0 1440 320" className="absolute bottom-0 w-full h-full preserve-3d">
          <path 
            fill={theme.isDay ? "#1e293b" : "#020617"} 
            d="M0,224L48,213.3C96,203,192,181,288,181.3C384,181,480,203,576,224C672,245,768,267,864,250.7C960,235,1056,181,1152,165.3C1248,149,1344,171,1392,181.3L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
          />
        </svg>
      </div>
    </div>
  );
};

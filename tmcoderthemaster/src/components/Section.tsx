import React from 'react';
import { cn } from '../utils/cn';

export function Section({ title, content, isCode, className, isDay }: { title: string, content: string, isCode?: boolean, className?: string, isDay?: boolean }) {
  if (!content) return null;
  return (
    <div>
      <h3 className={cn("text-lg font-bold mb-2", isDay ? "text-gray-900" : "text-white")}>{title}</h3>
      {isCode ? (
        <pre className={cn(
          "p-4 rounded-xl text-sm font-mono overflow-x-auto border transition-colors duration-1000",
          isDay 
            ? "bg-white text-gray-800 border-gray-200 shadow-sm" 
            : "bg-gray-800 text-gray-300 border-gray-700"
        )}>
          {content}
        </pre>
      ) : (
        <div className={cn(
          "leading-relaxed whitespace-pre-wrap transition-colors duration-1000", 
          isDay ? "text-gray-700" : "text-gray-400",
          className
        )}>
          {content}
        </div>
      )}
    </div>
  );
}

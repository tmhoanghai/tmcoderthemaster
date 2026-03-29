import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../store/gameStore';
import { ALL_SKILLS } from '../data/skills';
import { cn } from '../lib/utils';
import { audioManager } from '../utils/audio';

export const SkillBar: React.FC = () => {
  const {
    hasSkill,
    userName,
    kingCrimsonCooldown,
    isKingCrimsonActive,
    gerCooldown,
    isGERActive,
    theHandCooldown,
    isTheHandActive,
    accelerationCooldown,
    isAccelerationActive,
    isTimeStopActive,
    timeStopCooldown,
    triggerSkill
  } = useGameStore(useShallow(state => ({
    hasSkill: state.hasSkill,
    userName: state.userName,
    kingCrimsonCooldown: state.kingCrimsonCooldown,
    isKingCrimsonActive: state.isKingCrimsonActive,
    gerCooldown: state.gerCooldown,
    isGERActive: state.isGERActive,
    theHandCooldown: state.theHandCooldown,
    isTheHandActive: state.isTheHandActive,
    accelerationCooldown: state.accelerationCooldown,
    isAccelerationActive: state.isAccelerationActive,
    isTimeStopActive: state.isTimeStopActive,
    timeStopCooldown: state.timeStopCooldown,
    triggerSkill: state.triggerSkill
  })));

  const activeSkillIds = ['eff3', 'eff4', 'spd2', 'spd3', 'spd5'];

  return (
    <div className="fixed left-6 top-1/2 -translate-y-1/2 z-[60] flex flex-col items-center gap-4 bg-black/40 backdrop-blur-md p-4 rounded-3xl border border-white/10 shadow-2xl">
      <div className="text-[10px] font-black text-emerald-500/50 uppercase tracking-widest mb-2 [writing-mode:vertical-lr] rotate-180">Skills</div>
      {ALL_SKILLS.map((skill, index) => {
        if (!hasSkill(skill.id)) return null;
        if (!activeSkillIds.includes(skill.id)) return null;

        const skillStateMap: Record<string, { cooldown: number, max: number, active: boolean, key: string }> = {
          'eff3': { cooldown: kingCrimsonCooldown, max: 300, active: isKingCrimsonActive, key: 'R' },
          'eff4': { cooldown: gerCooldown, max: 600, active: isGERActive, key: 'T' },
          'spd2': { cooldown: theHandCooldown, max: 240, active: isTheHandActive, key: 'Y' },
          'spd3': { cooldown: accelerationCooldown, max: 900, active: isAccelerationActive, key: 'P' },
          'spd5': { cooldown: timeStopCooldown, max: 120, active: isTimeStopActive, key: 'V' }
        };

        const state = skillStateMap[skill.id];
        if (!state) return null;

        const { cooldown, max, active: isActive, key: hotkey } = state;
        const isCooldown = cooldown > 0 && userName !== 'TMkingreal';
        const progress = 1 - (cooldown / max);

        return (
          <motion.div 
            key={skill.id} 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            animate={{ 
              scale: isActive ? 1.2 : 1,
              borderColor: isActive ? "rgba(52, 211, 153, 1)" : isCooldown ? "rgba(239, 68, 68, 1)" : "rgba(55, 65, 81, 1)",
              boxShadow: isActive ? "0 0 20px rgba(52, 211, 153, 0.5)" : "none"
            }}
            className={cn(
              "relative w-16 h-16 rounded-2xl border-2 flex flex-col items-center justify-center cursor-pointer overflow-hidden shadow-xl transition-all duration-300",
              isActive ? "bg-emerald-900/50" :
              isCooldown ? "bg-gray-900/50" : 
              "bg-gray-800 hover:bg-gray-700"
            )}
            onClick={() => {
              if ((cooldown === 0 || userName === 'TMkingreal') && !isActive) {
                audioManager.playSfx('click');
                triggerSkill(skill.id);
              }
            }}
            title={`${skill.name} (${hotkey})`}
          >
            {isActive && (
              <motion.div 
                className="absolute inset-0 bg-emerald-500/20"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            )}

            {isActive && index === 6 && (
              <div className="absolute top-1 right-1 text-yellow-400 font-black text-xs z-30">
                x4
              </div>
            )}

            {isCooldown && (
              <div className="absolute bottom-0 left-0 w-full h-1.5 bg-gray-900">
                <motion.div 
                  className="h-full bg-red-500"
                  initial={{ width: `${progress * 100}%` }}
                  animate={{ width: `${progress * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            )}

            <span className="text-xl font-black relative z-10 leading-none text-white">{hotkey}</span>
            <span className="text-[9px] font-bold uppercase opacity-70 relative z-10 truncate w-full px-1 text-center text-gray-300">
              {skill.name.split(' ')[0]}
            </span>
            {isCooldown && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-20 font-mono text-lg font-bold text-white">
                {cooldown}s
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
};

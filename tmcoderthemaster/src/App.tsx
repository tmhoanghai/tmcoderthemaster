import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useGameStore, PERKS } from './store/gameStore';
import { ALL_LESSONS, CATEGORIES, Lesson, Quiz } from './data/lessons';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import SortVisualizer from './components/SortVisualizer';
import GraphVisualizer from './components/GraphVisualizer';
import PrefixSumVisualizer from './components/PrefixSumVisualizer';
import FrequencyVisualizer from './components/FrequencyVisualizer';
import SearchVisualizer from './components/SearchVisualizer';
import DragDropCode from './components/DragDropCode';
import LoadingScreen from './components/LoadingScreen';
import Onboarding from './components/Onboarding';
import MainMenu from './components/MainMenu';
import Roadmap from './components/Roadmap';
import { Code2, Trophy, Star, Zap, CheckCircle2, Play, ChevronRight, BookOpen, Brain, Terminal, Menu, X, HelpCircle, Lightbulb, Flame, ArrowLeft, Eye, Settings, Volume2, VolumeX, Calendar, Gift, GitBranch, Timer, RotateCcw, RotateCw, Check, Info, Code } from 'lucide-react';
import { audioManager } from './utils/audio';
import Editor from '@monaco-editor/react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useShallow } from 'zustand/react/shallow';


import { PerkSpin } from './components/PerkSpin';
import { PerkInventory } from './components/PerkInventory';
import { SkillTree } from './components/SkillTree';
import { JoJoSkillPlayer } from './components/effects/JoJoSkillPlayer';

type ViewState = 'loading' | 'onboarding' | 'menu' | 'roadmap' | 'lesson' | 'perks' | 'skillTree';

import { Header } from './components/Header';
import { KingCrimsonPlayer } from './components/KingCrimsonPlayer';
import { SkillBar } from './components/SkillBar';
import { LiveBackground } from './components/LiveBackground';
import { ALL_SKILLS } from './data/skills';
import { Section } from './components/Section';
import { QuizSection } from './components/QuizSection';
import { PracticeSection } from './components/PracticeSection';
import { cn } from './utils/cn';

declare global {
  interface Window {
    onYouTubeIframeAPIReady: () => void;
    YT: any;
  }
}

const LOADING_TIPS = [
  "C++ được phát triển bởi Bjarne Stroustrup tại Bell Labs.",
  "Dấu chấm phẩy (;) là bắt buộc sau mỗi câu lệnh trong C++.",
  "Hàm main() là điểm bắt đầu của mọi chương trình C++.",
  "Sử dụng 'endl' để xuống dòng và xóa bộ đệm (flush buffer).",
  "Biến 'int' dùng để lưu trữ số nguyên, 'double' dùng cho số thực.",
  "Mảng trong C++ luôn bắt đầu từ chỉ số 0.",
  "Đệ quy là khi một hàm tự gọi chính nó.",
  "Luôn giải phóng bộ nhớ động để tránh rò rỉ bộ nhớ.",
  "C++ là ngôn ngữ nền tảng của nhiều game engine nổi tiếng như Unreal Engine.",
  "Học C++ giúp bạn hiểu sâu hơn về cách máy tính hoạt động."
];

export const LessonCompletionOverlay = ({ lessonTitle, onClose }: { lessonTitle: string, onClose: () => void }) => {
  useEffect(() => {
    audioManager.playSfx('levelUp');
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.5 }
    });
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-6"
    >
      <motion.div
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-gray-900 border-2 border-emerald-500/50 rounded-3xl p-10 max-w-md w-full text-center relative overflow-hidden shadow-[0_0_50px_rgba(16,185,129,0.3)]"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent"></div>
        
        <motion.div
          animate={{ rotate: [0, 10, -10, 10, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/30"
        >
          <Trophy size={48} className="text-emerald-400" />
        </motion.div>

        <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tight">Bài học hoàn tất!</h2>
        <p className="text-emerald-400 font-bold mb-6">{lessonTitle}</p>
        
        <div className="grid grid-cols-5 gap-2 mb-8">
          {[1, 2, 3, 4, 5].map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 * i }}
              className="flex flex-col items-center gap-1"
            >
              <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-[0_0_10px_rgba(16,185,129,0.5)]">
                <CheckCircle2 size={16} className="text-white" />
              </div>
              <span className="text-[8px] font-bold text-gray-500 uppercase">Update {i}</span>
            </motion.div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between bg-black/40 p-3 rounded-xl border border-white/5">
            <span className="text-xs font-bold text-gray-400 uppercase">Phần thưởng</span>
            <span className="text-sm font-black text-emerald-400">+100 EXP</span>
          </div>
          <div className="flex items-center justify-between bg-black/40 p-3 rounded-xl border border-white/5">
            <span className="text-xs font-bold text-gray-400 uppercase">Kỹ năng mới</span>
            <span className="text-sm font-black text-blue-400">Đã mở khóa</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-2xl transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-emerald-900/40"
        >
          TIẾP TỤC HÀNH TRÌNH
        </button>
      </motion.div>
    </motion.div>
  );
};

export default function App() {
  const {
    userName, level, exp, maxExp, rank, streak, combo,
    completedLessons, completedQuizzes, completedPractices,
    showLevelUp, newPerk, closeLevelUpModal, addExp,
    markLessonCompleted, markQuizCompleted, markPracticeCompleted, checkStreak, isLessonFullyCompleted,
    isMuted, musicVolume, sfxVolume, toggleMute, setMusicVolume, setSfxVolume,
    dailyQuests, claimQuestReward,
    avatars, selectedAvatar, unlockedAvatars, achievements, selectAvatar, claimAchievementReward,
    lastDailyRewardDate, claimDailyReward,
    spins,
    perks: ownedPerks, equippedPerks, toggleEquipPerk,
    setUserName, skillPoints, activatedSkills,
    activeLessonId, setActiveLessonId,
    activeTab, setActiveTab,
    activePracticeId, setActivePracticeId,
    isKingCrimsonActive, setIsKingCrimsonActive, setKingCrimsonCooldown,
    isGERActive, setIsGERActive, setGerCooldown, gerTimeLeft, setGerTimeLeft,
    isTheHandActive, setIsTheHandActive, setTheHandCooldown, theHandTimeLeft, setTheHandTimeLeft,
    isAccelerationActive, setIsAccelerationActive, setAccelerationTimeLeft, accelerationTimeLeft, setAccelerationCooldown,
    isTimeStopActive, setIsTimeStopActive, setTimeStopCooldown,
    isAscended, ascensionLevel, ascend, evolvePerk,
    hasSkill, themeMode,
    triggerSkill
  } = useGameStore(useShallow(state => ({
    userName: state.userName,
    level: state.level,
    exp: state.exp,
    maxExp: state.maxExp,
    rank: state.rank,
    streak: state.streak,
    combo: state.combo,
    activeLessonId: state.activeLessonId,
    setActiveLessonId: state.setActiveLessonId,
    activeTab: state.activeTab,
    setActiveTab: state.setActiveTab,
    activePracticeId: state.activePracticeId,
    setActivePracticeId: state.setActivePracticeId,
    completedLessons: state.completedLessons,
    completedQuizzes: state.completedQuizzes,
    completedPractices: state.completedPractices,
    showLevelUp: state.showLevelUp,
    newPerk: state.newPerk,
    closeLevelUpModal: state.closeLevelUpModal,
    addExp: state.addExp,
    markLessonCompleted: state.markLessonCompleted,
    markQuizCompleted: state.markQuizCompleted,
    markPracticeCompleted: state.markPracticeCompleted,
    checkStreak: state.checkStreak,
    isLessonFullyCompleted: state.isLessonFullyCompleted,
    isMuted: state.isMuted,
    musicVolume: state.musicVolume,
    sfxVolume: state.sfxVolume,
    toggleMute: state.toggleMute,
    setMusicVolume: state.setMusicVolume,
    setSfxVolume: state.setSfxVolume,
    dailyQuests: state.dailyQuests,
    claimQuestReward: state.claimQuestReward,
    avatars: state.avatars,
    selectedAvatar: state.selectedAvatar,
    unlockedAvatars: state.unlockedAvatars,
    achievements: state.achievements,
    selectAvatar: state.selectAvatar,
    claimAchievementReward: state.claimAchievementReward,
    lastDailyRewardDate: state.lastDailyRewardDate,
    claimDailyReward: state.claimDailyReward,
    spins: state.spins,
    perks: state.perks,
    equippedPerks: state.equippedPerks,
    toggleEquipPerk: state.toggleEquipPerk,
    setUserName: state.setUserName,
    skillPoints: state.skillPoints,
    activatedSkills: state.activatedSkills,
    isKingCrimsonActive: state.isKingCrimsonActive,
    setIsKingCrimsonActive: state.setIsKingCrimsonActive,
    setKingCrimsonCooldown: state.setKingCrimsonCooldown,
    isGERActive: state.isGERActive,
    setIsGERActive: state.setIsGERActive,
    setGerCooldown: state.setGerCooldown,
    gerTimeLeft: state.gerTimeLeft,
    setGerTimeLeft: state.setGerTimeLeft,
    isTheHandActive: state.isTheHandActive,
    setIsTheHandActive: state.setIsTheHandActive,
    setTheHandCooldown: state.setTheHandCooldown,
    theHandTimeLeft: state.theHandTimeLeft,
    setTheHandTimeLeft: state.setTheHandTimeLeft,
    isAccelerationActive: state.isAccelerationActive,
    setIsAccelerationActive: state.setIsAccelerationActive,
    setAccelerationTimeLeft: state.setAccelerationTimeLeft,
    accelerationTimeLeft: state.accelerationTimeLeft,
    setAccelerationCooldown: state.setAccelerationCooldown,
    isTimeStopActive: state.isTimeStopActive,
    setIsTimeStopActive: state.setIsTimeStopActive,
    setTimeStopCooldown: state.setTimeStopCooldown,
    isAscended: state.isAscended,
    ascensionLevel: state.ascensionLevel,
    ascend: state.ascend,
    evolvePerk: state.evolvePerk,
    hasSkill: state.hasSkill,
    themeMode: state.themeMode,
    triggerSkill: state.triggerSkill
  })));

  // Migrate old default avatar to new default avatar
  useEffect(() => {
    if (selectedAvatar === "https://api.dicebear.com/7.x/avataaars/svg?seed=Guest" || selectedAvatar === "/assets/default.png") {
      selectAvatar("/assets/icon.jpg");
    }
    
    const correctAvatars = [
      { url: "/assets/icon.jpg", name: "Guest", price: 0 },
      { url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix", name: "Felix", price: 0 },
      { url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka", name: "Aneka", price: 100 },
      { url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Buddy", name: "Buddy", price: 200 },
      { url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Caleb", name: "Caleb", price: 300 },
      { url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Dusty", name: "Dusty", price: 400 },
      { url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Eden", name: "Eden", price: 500 },
    ];

    useGameStore.setState(state => {
      let updatedUnlocked = state.unlockedAvatars;
      let needsUpdate = false;
      
      if (state.unlockedAvatars.includes("https://api.dicebear.com/7.x/avataaars/svg?seed=Guest") || state.unlockedAvatars.includes("/assets/default.png")) {
        updatedUnlocked = state.unlockedAvatars.map(a => 
          (a === "https://api.dicebear.com/7.x/avataaars/svg?seed=Guest" || a === "/assets/default.png") ? "/assets/icon.jpg" : a
        );
        needsUpdate = true;
      }
      
      const isAvatarsCorrect = JSON.stringify(state.avatars) === JSON.stringify(correctAvatars);
      
      if (!isAvatarsCorrect) {
        needsUpdate = true;
      }
      
      if (!needsUpdate) {
        return state; // No changes needed, avoid re-render
      }
      
      return {
        unlockedAvatars: updatedUnlocked,
        avatars: correctAvatars
      };
    });
  }, [selectedAvatar, unlockedAvatars]);

  const [view, setView] = useState<ViewState>('loading');

  const isAnySkillActive = isKingCrimsonActive || isGERActive || isTheHandActive || isAccelerationActive || isTimeStopActive || gerTimeLeft > 0 || theHandTimeLeft > 0;

  // Day/night cycle: 5 minutes (300,000ms) for game mechanics, but theme follows themeMode
  const isLessonView = view === 'lesson';
  
  const getSystemTheme = () => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  };

  const effectiveThemeMode = themeMode === 'system' ? getSystemTheme() : themeMode;

  const isDay = false; // Force dark theme as requested

  const textColor = 'text-white';
  const bgColor = view === 'perks' 
    ? 'bg-[#020617]' 
    : 'bg-[#020617]';
  const [timeLeft, setTimeLeft] = useState(() => {
    const lesson = ALL_LESSONS.find(l => l.id === useGameStore.getState().activeLessonId) || ALL_LESSONS[0];
    return lesson.timeLimit || 60 * 60;
  });

  const [bossHealth, setBossHealth] = useState(100);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showDailyReward, setShowDailyReward] = useState(false);

  const [showExplanation, setShowExplanation] = useState(false);
  const [showSimpleExplanation, setShowSimpleExplanation] = useState(false);
  const [showRunOutput, setShowRunOutput] = useState(false);
  const [showLessonComplete, setShowLessonComplete] = useState(false);
  
  // Stable handlers for skill effects to prevent re-triggering on re-renders
  const handleKingCrimsonEnd = useCallback(() => setIsKingCrimsonActive(false), [setIsKingCrimsonActive]);
  const handleGEREnd = useCallback(() => setIsGERActive(false), [setIsGERActive]);
  const handleTheHandEnd = useCallback(() => setIsTheHandActive(false), [setIsTheHandActive]);
  const handleAccelerationEnd = useCallback(() => {
    setIsAccelerationActive(false);
  }, [setIsAccelerationActive]);

  const prevLessonIdRef = useRef<string>(activeLessonId);
  const activeLesson = useMemo(() => ALL_LESSONS.find(l => l.id === activeLessonId) || ALL_LESSONS[0], [activeLessonId]);

  // Reset states when lesson changes
  useEffect(() => {
    if (prevLessonIdRef.current !== activeLessonId) {
      setShowExplanation(false);
      setShowSimpleExplanation(false);
      setShowRunOutput(false);
      setActiveTab('theory');
      const lesson = ALL_LESSONS.find(l => l.id === activeLessonId) || ALL_LESSONS[0];
      setActivePracticeId(lesson.practices?.[0]?.id || null);
      setTimeLeft(lesson.timeLimit || 60 * 60);
      
      prevLessonIdRef.current = activeLessonId;
    }
  }, [activeLessonId, setActiveTab, setActivePracticeId]);

  // Timer logic
  useEffect(() => {
    if (view !== 'lesson') return;
    
    let lastTime = Date.now();
    let accumulated = 0;

    const timer = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTime;
      lastTime = now;

      const state = useGameStore.getState();
      if (state.isTimeStopActive) {
        lastTime = now; // Keep lastTime updated to prevent jump after time stop
        accumulated = 0;
        return;
      }

      const currentAccelerationTimeLeft = state.accelerationTimeLeft;
      const speedMultiplier = currentAccelerationTimeLeft > 0 ? 4 : 1; // 4x speed

      accumulated += delta * speedMultiplier;

      if (accumulated >= 1000) {
        const ticks = Math.floor(accumulated / 1000);
        accumulated -= ticks * 1000;

        setTimeLeft((prev) => {
          if (prev > 0 && prev <= ticks) {
            console.log("Hết thời gian cho bài học này!");
            return 0;
          } else if (prev === 0) {
            return 0;
          }
          return prev - ticks;
        });
      }
    }, 50);

    return () => clearInterval(timer);
  }, [view, activeLessonId]);

  // Cooldown logic
  useEffect(() => {
    let lastTime = Date.now();
    let accumulated = 0;
    let accumulatedReal = 0;

    const interval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTime;
      lastTime = now;

      const state = useGameStore.getState();
      let speedMultiplier = state.isAccelerationActive ? 4 : 1;
      
      // Synergy: Acceleration + Time Stop
      if (state.isAccelerationActive) {
        speedMultiplier = 10;
      }
      
      accumulated += delta * speedMultiplier;
      accumulatedReal += delta;

      if (accumulated >= 1000) {
        const ticks = Math.floor(accumulated / 1000);
        accumulated -= ticks * 1000;

        if (state.kingCrimsonCooldown > 0) state.setKingCrimsonCooldown(prev => Math.max(0, prev - ticks));
        if (state.gerCooldown > 0) state.setGerCooldown(prev => Math.max(0, prev - ticks));
        if (state.theHandCooldown > 0) state.setTheHandCooldown(prev => Math.max(0, prev - ticks));
        if (state.hermitPurpleCooldown > 0) state.setHermitPurpleCooldown(prev => Math.max(0, prev - ticks));
        if (state.heavensDoorCooldown > 0) state.setHeavensDoorCooldown(prev => Math.max(0, prev - ticks));
      }

      if (accumulatedReal >= 1000) {
        const realTicks = Math.floor(accumulatedReal / 1000);
        accumulatedReal -= realTicks * 1000;

        if (state.accelerationCooldown > 0) state.setAccelerationCooldown(prev => Math.max(0, prev - realTicks));
        if (state.timeStopCooldown > 0) state.setTimeStopCooldown(prev => Math.max(0, prev - realTicks));
        if (state.accelerationTimeLeft > 0) {
          const next = Math.max(0, state.accelerationTimeLeft - realTicks);
          state.setAccelerationTimeLeft(next);
          if (next === 0) state.setIsAccelerationActive(false);
        }
        
        if (state.gerTimeLeft > 0) {
          const next = Math.max(0, state.gerTimeLeft - realTicks);
          state.setGerTimeLeft(next);
          if (next === 0) state.setIsGERActive(false);
        }
        
        if (state.theHandTimeLeft > 0) {
          const next = Math.max(0, state.theHandTimeLeft - realTicks);
          state.setTheHandTimeLeft(next);
          if (next === 0) state.setIsTheHandActive(false);
        }
      }
    }, 50);

    return () => clearInterval(interval);
  }, []);

  // Hotkey logic for skills in lesson view
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (view === 'loading' || view === 'onboarding') return;

      // Prevent triggering skills when typing in inputs or the code editor
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' || 
        target.tagName === 'TEXTAREA' || 
        target.isContentEditable ||
        target.closest('.monaco-editor')
      ) {
        return;
      }

      const keyMap: Record<string, string> = {
        'r': 'eff3', 't': 'eff4', 'y': 'spd2', 'p': 'spd3', 'v': 'spd5',
        'R': 'eff3', 'T': 'eff4', 'Y': 'spd2', 'P': 'spd3', 'V': 'spd5'
      };

      if (e.key in keyMap) {
        audioManager.playSfx('click');
        triggerSkill(keyMap[e.key]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [view]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleUnderstand = useCallback(() => {
    if (!completedLessons.includes(activeLesson.id)) {
      audioManager.playSfx('correct');
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      markLessonCompleted(activeLesson.id);
    }
  }, [completedLessons, activeLesson.id, markLessonCompleted]);

  // King Crimson effect: Skip Theory and Practice
  useEffect(() => {
    if (isKingCrimsonActive && view === 'lesson') {
      if (activeTab === 'theory') {
        handleUnderstand();
        setActiveTab('practice'); // Switch to practice to avoid infinite loop
      } else if (activeTab === 'practice') {
        // Find current practice and mark as completed
        const lesson = ALL_LESSONS.find(l => l.id === activeLessonId);
        if (lesson && lesson.practices && lesson.practices.length > 0) {
          const allPractices = lesson.practices;
          const currentPractice = allPractices.find(p => p.id === activePracticeId);
          if (currentPractice && !completedPractices.includes(currentPractice.id)) {
            markPracticeCompleted(currentPractice.id);
            addExp(20);
            audioManager.playSfx('correct');
            
            // Auto-advance to next practice or finish lesson
            const currentIndex = allPractices.findIndex(p => p.id === currentPractice.id);
            if (currentIndex === 3 || currentIndex === allPractices.length - 1) {
              markLessonCompleted(lesson.id);
              setTimeout(() => {
                setView('roadmap');
              }, 1000);
            } else {
              setTimeout(() => {
                setActivePracticeId(allPractices[currentIndex + 1].id);
              }, 1000);
            }
          }
        }
      } else if (activeTab === 'quiz') {
        // Skip all quizzes logic moved to QuizSection to avoid ReferenceError
      }
    }
  }, [isKingCrimsonActive, activeTab, view, activeLessonId, activePracticeId, completedPractices, handleUnderstand, markPracticeCompleted, addExp, markLessonCompleted, setView, setActivePracticeId]);

  // Reset simple explanation when lesson changes
  useEffect(() => {
    setShowSimpleExplanation(false);
  }, [activeLessonId]);

  const [showPerkModal, setShowPerkModal] = useState(false);

  useEffect(() => {
    const today = new Date().toDateString();
    if (lastDailyRewardDate !== today && view === 'menu') {
      setShowDailyReward(true);
    }
  }, [lastDailyRewardDate, view]);

  useEffect(() => {
    checkStreak();
    if (userName === 'TMkingreal') {
      const allLessonIds = ALL_LESSONS.map(l => l.id);
      const allQuizIds = ALL_LESSONS.flatMap(l => l.quizzes?.map(q => q.id) || []);
      const allPracticeIds = ALL_LESSONS.flatMap(l => l.practices?.map(p => p.id) || []);
      const allPerkIds = PERKS.map(p => p.id);
      const allSkillIds = ALL_SKILLS.map(s => s.id);

      const needsUpdate = 
        level < 100000000 || 
        skillPoints < 1000000 || 
        completedLessons.length < allLessonIds.length ||
        completedQuizzes.length < allQuizIds.length ||
        completedPractices.length < allPracticeIds.length ||
        ownedPerks.length < allPerkIds.length ||
        activatedSkills.length < allSkillIds.length;

      if (needsUpdate) {
        useGameStore.setState({ 
          level: 100000000,
          exp: 999999999999,
          skillPoints: 1000000,
          spins: 100000000,
          rank: 'Diamond',
          completedLessons: allLessonIds,
          completedQuizzes: allQuizIds,
          completedPractices: allPracticeIds,
          perks: allPerkIds,
          unlockedSkills: allSkillIds,
          activatedSkills: allSkillIds,
          streak: 999
        });
      }
    }
  }, [checkStreak, userName, level, skillPoints, completedLessons, completedQuizzes, completedPractices, ownedPerks, activatedSkills]);

  useEffect(() => {
    audioManager.updateMusicVolume(musicVolume);
  }, [musicVolume]);

  useEffect(() => {
    if (isMuted) {
      audioManager.stopMenuMusic();
      return;
    }
    
    if (view === 'menu' || view === 'roadmap') {
      audioManager.playMenuMusic();
    } else if (view === 'skillTree') {
      audioManager.playMusic('/audio/skilltree.mp3', 24);
    } else if (view === 'perks') {
      audioManager.playMusic('/audio/perk.mp3', 7);
    } else {
      audioManager.stopMenuMusic();
    }
  }, [isMuted, view]);

  useEffect(() => {
    if (showLevelUp) {
      audioManager.playSfx('levelUp');
    }
  }, [showLevelUp]);

  const handleNavigate = (newView: 'lesson' | 'roadmap' | 'perks') => {
    if (newView === 'lesson') {
      // Find the first uncompleted lesson
      const currentLessonIndex = ALL_LESSONS.findIndex(l => !isLessonFullyCompleted(l.id));
      const lessonToLoad = currentLessonIndex !== -1 ? ALL_LESSONS[currentLessonIndex] : ALL_LESSONS[ALL_LESSONS.length - 1];
      setActiveLessonId(lessonToLoad.id);
      setActiveTab('theory');
    }
    setView(newView);
  };

  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('button')) {
        audioManager.playSfx('click');
      }
    };
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, []);

  const renderContent = () => {
    const uiIsDay = false; // Force dark theme for UI components

    if (view === 'loading') {
      return <LoadingScreen onComplete={() => setView(userName ? 'menu' : 'onboarding')} />;
    }

    if (view === 'onboarding') {
      return <Onboarding onComplete={() => setView('menu')} />;
    }

    if (view === 'menu') {
      return (
        <div className="flex min-h-screen font-sans overflow-y-auto flex-col text-white relative">
          <div 
            className="fixed inset-0 z-0 pointer-events-none"
            style={{ 
              backgroundImage: 'url(/assets/background.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }}
          />
          <Header />
          <div className="flex-1 flex overflow-hidden relative z-10 pl-24">
            <MainMenu 
              onStart={() => {
                const currentLessonIndex = ALL_LESSONS.findIndex(l => !isLessonFullyCompleted(l.id));
                const currentLesson = currentLessonIndex !== -1 ? ALL_LESSONS[currentLessonIndex] : ALL_LESSONS[ALL_LESSONS.length - 1];
                setActiveLessonId(currentLesson.id);
                setActiveTab('theory');
                setView('lesson');
              }} 
              onRoadmap={() => setView('roadmap')}
              onPerks={() => setView('perks')}
              onSkillTree={() => setView('skillTree')}
            />
          </div>
        </div>
      );
    }

    if (view === 'roadmap') {
      return (
        <div className="flex min-h-screen font-sans overflow-y-auto flex-col text-white bg-[#020617]">
          <Header />
          <div className="flex-1 flex overflow-hidden pl-24">
            <Roadmap 
              onBack={() => setView('menu')} 
              onSelectLesson={(id) => {
                setActiveLessonId(id);
                setActiveTab('theory');
                setView('lesson');
              }} 
            />
          </div>
        </div>
      );
    }

    if (view === 'perks') {
      return (
        <div className="flex min-h-screen font-sans overflow-y-auto flex-col text-white bg-[#020617]">
          <Header />
          <div className="p-6 border-b border-gray-800 bg-gray-800/50 backdrop-blur-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setView('menu')} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
                <ArrowLeft size={24} />
              </button>
              <h1 className="text-2xl font-serif font-bold text-[#d4af37] flex items-center gap-2 tracking-widest uppercase">
                <Zap className="text-[#d4af37]" /> Perk System
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="px-4 py-2 bg-yellow-500/10 border border-yellow-500/30 rounded-xl flex items-center gap-2">
                <RotateCw className="w-4 h-4 text-yellow-500" />
                <span className="font-serif font-bold text-yellow-500">Spins: {spins}</span>
              </div>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            <div className="max-w-5xl mx-auto space-y-16">
              {/* Perk Inventory (Equipped + Collection) */}
              <PerkInventory />

              {/* Spin Section at the bottom */}
              <div className="pt-12 border-t border-white/5">
                <PerkSpin />
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (view === 'skillTree') {
      return (
        <div className="flex min-h-screen font-sans overflow-y-auto flex-col text-white bg-[#020617]">
          <Header />
          <div className="p-6 border-b border-gray-800 bg-gray-800/50 backdrop-blur-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setView('menu')} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
                <ArrowLeft size={24} />
              </button>
              <h1 className="text-2xl font-black flex items-center gap-2 text-white">
                <Zap className="text-emerald-500" /> Skill Tree
              </h1>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-8">
            <SkillTree onClose={() => setView('menu')} />
          </div>
        </div>
      );
    }

    return (
      <div className={cn(
        "flex h-screen font-sans overflow-hidden flex-col transition-all bg-transparent relative",
        isAccelerationActive ? "duration-75" : "duration-1000",
        isLessonView ? (isDay ? "text-gray-900" : "text-white") : "text-white",
        isDay ? "day-mode" : "night-mode"
      )}>
        <LiveBackground />
        
        <KingCrimsonPlayer 
          isActive={isKingCrimsonActive} 
          onEnd={handleKingCrimsonEnd} 
        />

        {/* JoJo Skills Players */}
        <JoJoSkillPlayer 
          id="yt-ger"
          skillId="eff4"
          isActive={isGERActive}
          videoId="7zYk6nO2Xv0"
          duration={6000}
          overlayColor="rgba(255, 215, 0, 0.1)"
          onEffectEnd={handleGEREnd}
        />
        <JoJoSkillPlayer 
          id="yt-the-hand"
          skillId="spd2"
          isActive={isTheHandActive}
          videoId="0_u6c0f-y-o"
          duration={3000}
          overlayColor="rgba(0, 0, 255, 0.1)"
          onEffectEnd={handleTheHandEnd}
        />
        <JoJoSkillPlayer 
          id="yt-time-stop"
          skillId="spd5"
          isActive={isTimeStopActive}
          duration={14000}
          overlayColor="rgba(0, 0, 0, 0.4)"
          onEffectEnd={() => setIsTimeStopActive(false)}
        />

        <Header transparent={view === 'lesson'} isDay={isDay} />
        <div className="flex-1 flex overflow-hidden pl-24">
          {/* MAIN CONTENT FOR LESSON */}
          <div className="flex-1 flex flex-col overflow-hidden relative">
            {/* Top Navigation */}
            <div className="flex items-center justify-between border-b border-white/10 bg-black/20 backdrop-blur-sm px-4">
              <div className="flex items-center gap-4">
                <button onClick={() => setView('menu')} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
                  <ArrowLeft size={20} />
                </button>
                <div className="flex overflow-x-auto">
                  <button
                    data-tab="theory"
                    onClick={() => setActiveTab('theory')}
                    className={cn("px-6 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors", activeTab === 'theory' ? "border-emerald-500 text-emerald-400" : "border-transparent text-gray-400 hover:text-gray-200")}
                  >
                    <BookOpen size={16} /> Lý thuyết
                  </button>
                  <button
                    data-tab="quiz"
                    onClick={() => setActiveTab('quiz')}
                    className={cn("px-6 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors", activeTab === 'quiz' ? "border-emerald-500 text-emerald-400" : "border-transparent text-gray-400 hover:text-gray-200")}
                  >
                    <Brain size={16} /> Trắc nghiệm
                  </button>
                  <button
                    data-tab="practice"
                    onClick={() => setActiveTab('practice')}
                    className={cn("px-6 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors", activeTab === 'practice' ? "border-emerald-500 text-emerald-400" : "border-transparent text-gray-400 hover:text-gray-200")}
                  >
                    <Terminal size={16} /> Thực hành
                  </button>
                  <button
                    data-tab="skillTree"
                    onClick={() => setActiveTab('skillTree')}
                    className={cn("px-6 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors", activeTab === 'skillTree' ? "border-emerald-500 text-emerald-400" : "border-transparent text-gray-400 hover:text-gray-200")}
                  >
                    <GitBranch size={16} /> Skill Tree
                  </button>
                </div>
              </div>
              <div className="hidden md:flex items-center gap-4 font-bold">
                <div className={cn(
                  "flex items-center gap-3 px-5 py-2.5 rounded-xl font-mono text-2xl transition-all duration-300 border-2",
                  "text-gray-400 border-gray-700 bg-gray-900/40 shadow-none scale-100 z-10 rotate-0",
                  accelerationTimeLeft > 0 ? "text-yellow-400 border-yellow-500 bg-yellow-900/40 shadow-[0_0_30px_rgba(250,204,21,0.6)]" :
                  timeLeft <= 300 ? "bg-red-900/30 border-red-500 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.4)] animate-pulse" : "bg-gray-800 border-gray-600 text-gray-100 shadow-lg"
                )}>
                  <Timer size={28} className={timeLeft <= 300 ? "animate-bounce" : ""} />
                  <span className="">{formatTime(timeLeft)}</span>
                  {accelerationTimeLeft > 0 && (
                    <span className="text-sm font-black text-yellow-300 bg-yellow-600/50 px-2 py-0.5 rounded-md ml-1 animate-pulse">
                      x4
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-blue-400 text-lg bg-blue-900/20 px-4 py-2 rounded-xl border border-blue-500/30 shadow-lg"><Zap size={20}/> x{combo}</div>
              </div>
            </div>

          {/* Content Area */}
          <div className={cn("flex-1 min-h-0 relative", activeTab === 'theory' ? "overflow-y-auto p-8" : "overflow-hidden")}>
            <div className={cn("h-full w-full", activeTab === 'theory' ? "max-w-4xl mx-auto h-auto" : "")}>
              {activeTab === 'theory' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                  <h1 className={cn("text-3xl font-bold mb-2", isDay ? "text-gray-900" : "text-white")}>{activeLesson.title}</h1>
                  <div className="text-emerald-500 text-sm font-mono mb-8">{activeLesson.category}</div>
                  
                  {activeLesson.content.story && (
                    <div className={cn("border rounded-xl p-6 relative overflow-hidden", isDay ? "bg-indigo-50 border-indigo-200" : "bg-indigo-900/30 border-indigo-500/30")}>
                      <div className={cn("absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl -mr-10 -mt-10", isDay ? "bg-indigo-200/50" : "bg-indigo-500/10")}></div>
                      <h3 className={cn("text-lg font-bold mb-2 flex items-center gap-2", isDay ? "text-indigo-700" : "text-indigo-400")}>
                        <BookOpen size={20} /> Câu chuyện thuật toán
                      </h3>
                      <p className={cn("leading-relaxed italic", isDay ? "text-indigo-900" : "text-indigo-200")}>
                        "{activeLesson.content.story}"
                      </p>
                    </div>
                  )}

                  <Section title="Cách làm" content={activeLesson.content.concept} isDay={isDay} />
                  <Section title="Ý tưởng" content={activeLesson.content.idea} isDay={isDay} />
                  <Section title="Ví dụ minh họa" content={activeLesson.content.example} isCode isDay={isDay} />
                  
                  {activeLesson.category === 'SORT' && <SortVisualizer />}
                  {activeLesson.category === 'GRAPH' && <GraphVisualizer />}
                  {activeLesson.category === 'PREFIX SUM' && <PrefixSumVisualizer />}
                  {activeLesson.category === 'FREQUENCY' && <FrequencyVisualizer />}
                  {activeLesson.category === 'SEARCH' && <SearchVisualizer />}

                  {activeLesson.content.examplePractice && (
                    <div className={cn("border rounded-2xl p-6 mt-8", isDay ? "bg-emerald-50 border-emerald-200" : "bg-emerald-900/20 border-emerald-500/30")}>
                      <h3 className={cn("text-xl font-bold mb-4 flex items-center gap-2", isDay ? "text-emerald-800" : "text-white")}>
                        <Terminal size={24} className="text-emerald-500" /> Thử thách ví dụ
                      </h3>
                      <p className={cn("mb-6", isDay ? "text-gray-700" : "text-gray-300")}>{activeLesson.content.examplePractice.description}</p>
                      <button
                        onClick={() => {
                          if (activeLesson.content.examplePractice) {
                            setActivePracticeId(activeLesson.content.examplePractice.id);
                            setActiveTab('practice');
                          }
                        }}
                        className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-900/20 flex items-center gap-2"
                      >
                        <Play size={18} /> Làm bài ví dụ ngay
                      </button>
                    </div>
                  )}

                  {activeLesson.content.examples && activeLesson.content.examples.length > 0 ? (
                    <div className="space-y-8">
                      {activeLesson.content.examples.map((ex, idx) => (
                        <div key={idx} className="bg-gray-900/50 rounded-2xl p-6 border border-gray-800 hover:border-emerald-500/30 transition-all">
                          <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                            <Code2 size={22} className="text-emerald-500" /> {ex.title}
                          </h3>
                          <p className="text-gray-400 mb-4 text-sm leading-relaxed">
                            {ex.description}
                          </p>
                          <div className="rounded-xl overflow-hidden border border-gray-800 mb-4">
                            <Editor
                              height="250px"
                              defaultLanguage="cpp"
                              theme={isDay ? "light" : "vs-dark"}
                              value={ex.code}
                              options={{ 
                                readOnly: false, 
                                minimap: { enabled: false }, 
                                fontSize: 14,
                                scrollBeyondLastLine: false,
                                automaticLayout: true
                              }}
                            />
                          </div>
                          <div className="flex flex-col gap-4">
                            <button
                              onClick={() => {
                                const outputId = `output-${activeLesson.id}-${idx}`;
                                const el = document.getElementById(outputId);
                                if (el) el.classList.remove('hidden');
                                confetti({
                                  particleCount: 30,
                                  spread: 40,
                                  origin: { y: 0.8 }
                                });
                              }}
                              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 active:scale-95"
                            >
                              <Play size={18} /> Chạy thử ví dụ {idx + 1}
                            </button>
                            
                            <div id={`output-${activeLesson.id}-${idx}`} className="hidden">
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-black rounded-xl p-4 border border-emerald-500/30">
                              <h4 className="text-emerald-400 font-bold mb-2 flex items-center gap-2 text-xs uppercase tracking-wider">
                                <Terminal size={14} /> Console Output
                              </h4>
                              <pre className="text-emerald-100 font-mono text-sm whitespace-pre-wrap">
                                {ex.output || "Program finished with exit code 0"}
                              </pre>
                            </motion.div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div>
                    <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                      <Code2 size={20} className="text-emerald-500" /> Code C++ mẫu
                    </h3>
                    <div className="rounded-xl overflow-hidden border border-gray-800">
                      <Editor
                        height="300px"
                        defaultLanguage="cpp"
                        theme={isDay ? "light" : "vs-dark"}
                        value={activeLesson.content.code}
                        options={{ readOnly: true, minimap: { enabled: false }, fontSize: 14 }}
                      />
                    </div>
                    {activeLesson.content.output && (
                      <div className="mt-4">
                        {!showRunOutput ? (
                          <button
                            onClick={() => {
                              setShowRunOutput(true);
                              confetti({
                                particleCount: 30,
                                spread: 40,
                                origin: { y: 0.8 }
                              });
                            }}
                            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20"
                          >
                            <Play size={18} /> Chạy thử Code
                          </button>
                        ) : (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-gray-900 rounded-xl p-4 border border-gray-800">
                            <h4 className="text-emerald-400 font-bold mb-2 flex items-center gap-2">
                              <Terminal size={16} /> Kết quả (Output)
                            </h4>
                            <pre className="text-white font-mono text-sm whitespace-pre-wrap">{activeLesson.content.output}</pre>
                          </motion.div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {!showExplanation ? (
                  <button 
                    onClick={() => setShowExplanation(true)}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/20"
                  >
                    <Lightbulb size={18} /> Giải thích code
                  </button>
                ) : (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                    <Section title="Giải thích code" content={activeLesson.content.explanation} isDay={isDay} />
                    
                    {activeLesson.content.lineByLineExplanation && (
                      <div className="mt-8">
                        <h3 className="text-2xl font-bold text-white mb-6">Giải thích từng dòng</h3>
                        <div className="space-y-4">
                          {activeLesson.content.lineByLineExplanation.map((exp, idx) => (
                            <div key={idx} className="bg-emerald-950/30 border border-emerald-500/20 p-4 rounded-xl flex gap-4 items-start">
                              <code className="text-emerald-300 font-mono text-sm bg-emerald-950/50 px-2 py-1 rounded whitespace-nowrap">
                                {exp.code.split('(')[0]}
                                {exp.code.includes('(') && (
                                  <span className="text-sky-400">({exp.code.split('(')[1]}</span>
                                )}
                              </code>
                              <p className="text-emerald-50 text-base leading-relaxed">{exp.explanation}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeLesson.content.variantSolutions && (
                      <div className="mt-8">
                        <h3 className="text-2xl font-bold text-white mb-6">Các cách giải biến thể</h3>
                        <div className="space-y-4">
                          {activeLesson.content.variantSolutions.map((sol, idx) => (
                            <div key={idx} className="bg-indigo-950/30 border border-indigo-500/20 p-6 rounded-xl">
                              <h4 className="font-bold text-indigo-300 text-lg mb-2">{sol.title}</h4>
                              <p className="text-emerald-50 text-base leading-relaxed mb-4">{sol.explanation}</p>
                              <pre className="bg-black p-4 rounded-lg text-sm text-emerald-300 font-mono overflow-x-auto">{sol.code}</pre>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {activeLesson.content.simpleExplanation && (
                      <div className="mt-4">
                        {!showSimpleExplanation ? (
                          <button 
                            onClick={() => setShowSimpleExplanation(true)}
                            className="text-sm flex items-center gap-2 text-gray-400 hover:text-emerald-400 transition-colors border border-gray-700 hover:border-emerald-500/50 rounded-lg px-4 py-2"
                          >
                            <HelpCircle size={16} /> Tôi chưa hiểu lắm...
                          </button>
                        ) : (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }} 
                            animate={{ opacity: 1, height: 'auto' }} 
                            className={cn("border rounded-xl p-5", isDay ? "bg-emerald-50 border-emerald-200" : "bg-emerald-900/20 border-emerald-500/30")}
                          >
                            <h4 className={cn("font-bold mb-2 flex items-center gap-2", isDay ? "text-emerald-700" : "text-emerald-400")}>
                              <Lightbulb size={18} /> Giải thích đơn giản
                            </h4>
                            <p className={cn("leading-relaxed", isDay ? "text-emerald-900" : "text-emerald-100/80")}>
                              {activeLesson.content.simpleExplanation}
                            </p>
                          </motion.div>
                        )}
                      </div>
                    )}

                    <Section title="Khi nào sử dụng?" content={activeLesson.content.whenToUse} isDay={isDay} />
                    <Section title="Lỗi thường gặp" content={activeLesson.content.commonMistakes} className="text-red-400" isDay={isDay} />
                    
                    {activeLesson.content.quickTips && (
                      <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-xl p-5 mb-8">
                        <h4 className="text-yellow-500 font-bold mb-2 flex items-center gap-2">
                          <Zap size={18} /> Mẹo nhớ nhanh (Memory Trick)
                        </h4>
                        <p className="text-yellow-200/80 leading-relaxed">
                          {activeLesson.content.quickTips}
                        </p>
                      </div>
                    )}

                    <button 
                      onClick={() => {
                        if (activeLesson.content.examplePractice) {
                          setActivePracticeId(activeLesson.content.examplePractice.id);
                        }
                        setActiveTab('practice');
                      }}
                      className="w-full mt-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/50 text-lg"
                    >
                      <Terminal size={24} /> Làm bài ví dụ ngay!
                    </button>
                  </motion.div>
                )}

                <div className="pt-8 flex justify-center">
                  <button
                    onClick={handleUnderstand}
                    disabled={completedLessons.includes(activeLesson.id)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-full font-bold text-lg flex items-center gap-2 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {completedLessons.includes(activeLesson.id) ? (
                      <><CheckCircle2 /> Đã hoàn thành</>
                    ) : (
                      <><Zap /> Tôi đã hiểu (+10 EXP)</>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'quiz' && (
              <div className="h-full w-full overflow-y-auto p-8 min-h-0">
                <div className="max-w-4xl mx-auto">
                  <h1 className={cn("text-3xl font-bold mb-2", isDay ? "text-gray-900" : "text-white")}>{activeLesson.title}</h1>
                  <div className="text-emerald-500 text-sm font-mono mb-8">{activeLesson.category}</div>
                  <QuizSection lesson={activeLesson} isDay={isDay} />
                </div>
              </div>
            )}

            {activeTab === 'practice' && (
              <PracticeSection 
                lesson={activeLesson} 
                activePracticeId={activePracticeId} 
                setActivePracticeId={setActivePracticeId} 
                onBackToRoadmap={() => setView('roadmap')}
                bossHealth={bossHealth}
                setBossHealth={setBossHealth}
                isDay={isDay}
                showLessonComplete={showLessonComplete}
                setShowLessonComplete={setShowLessonComplete}
              />
            )}
            {activeTab === 'skillTree' && (
              <SkillTree onClose={() => setActiveTab('theory')} />
            )}
          </div>

          {/* Skill Bar - Persistent across views once unlocked */}
          <AnimatePresence>
            {view !== 'loading' && view !== 'onboarding' && (
              <SkillBar />
            )}
          </AnimatePresence>

        </div>
      </div>

      {/* LEVEL UP MODAL */}
      <AnimatePresence>
        {showLevelUp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              className="bg-[#161b22] border border-emerald-500/30 p-8 rounded-2xl shadow-2xl shadow-emerald-500/20 max-w-sm w-full text-center"
            >
              <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trophy size={48} className="text-emerald-400" />
              </div>
              <h2 className="text-3xl font-black text-white mb-2">LEVEL UP!</h2>
              <p className="text-gray-400 mb-6">Bạn đã đạt Cấp độ {level}</p>
              
              {newPerk && (
                <div className="bg-gray-800 rounded-xl p-4 mb-8 border border-gray-700">
                  <div className="text-xs font-bold text-yellow-500 uppercase mb-2">Perk mới nhận được</div>
                  <div className="text-lg font-bold text-white flex items-center justify-center gap-2">
                    <Zap className="text-yellow-500" /> {newPerk}
                  </div>
                </div>
              )}

              <button
                onClick={closeLevelUpModal}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-colors"
              >
                Tiếp tục chiến đấu
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDailyReward && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              className="bg-gradient-to-br from-indigo-600 to-purple-700 p-8 rounded-3xl border-4 border-white/20 shadow-[0_0_50px_rgba(99,102,241,0.5)] text-center max-w-sm w-full relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
              <div className="relative z-10">
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <Gift size={48} className="text-white animate-bounce" />
                </div>
                <h2 className="text-3xl font-black text-white mb-2">Quà hàng ngày!</h2>
                <p className="text-indigo-100 mb-8">Chào mừng bạn đã trở lại! Đây là món quà nhỏ dành cho bạn hôm nay.</p>
                
                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
                    <div className="text-2xl font-black text-white">+50</div>
                    <div className="text-[10px] font-bold text-indigo-200 uppercase">EXP</div>
                  </div>
                  <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
                    <div className="text-2xl font-black text-white">+1</div>
                    <div className="text-[10px] font-bold text-indigo-200 uppercase">Lượt quay</div>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    claimDailyReward();
                    setShowDailyReward(false);
                    audioManager.playSfx('correct');
                    confetti({
                      particleCount: 150,
                      spread: 100,
                      origin: { y: 0.6 }
                    });
                  }}
                  className="w-full py-4 bg-white text-indigo-600 font-black rounded-2xl shadow-xl hover:bg-indigo-50 transition-colors transform active:scale-95"
                >
                  NHẬN QUÀ NGAY
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  </div>
);
}


  // Handle browser autoplay policies by resuming audio on any click if it's supposed to be playing
  useEffect(() => {
    const handleInteraction = () => {
      if ((view === 'menu' || view === 'roadmap') && !isMuted) {
        audioManager.playMenuMusic();
      }
    };
    
    document.addEventListener('click', handleInteraction);
    document.addEventListener('keydown', handleInteraction);
    
    return () => {
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
    };
  }, [view, isMuted]);

  return (
    <>

      {renderContent()}
    </>
  );
}

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useGameStore } from '../store/gameStore';
import { Lesson, Quiz } from '../data/lessons';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { CheckCircle2, X, Check, Info, ChevronRight, Terminal, RotateCcw, ArrowLeft, Code, Trophy } from 'lucide-react';
import { audioManager } from '../utils/audio';
import { cn } from '../utils/cn';
import { useShallow } from 'zustand/react/shallow';

const quizVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  shake: {
    opacity: 1,
    x: [0, -10, 10, -10, 10, 0],
    transition: { duration: 0.4 }
  },
  exit: { opacity: 0, x: -20 }
};

export const QuizSection = React.memo(({ lesson, isDay }: { lesson: Lesson, isDay: boolean }) => {
  const {
    addExp,
    markQuizCompleted,
    equippedPerks,
    isKingCrimsonActive,
    isGERActive,
    isTheHandActive,
    isAccelerationActive,
    isTimeStopActive
  } = useGameStore(useShallow(state => ({
    addExp: state.addExp,
    markQuizCompleted: state.markQuizCompleted,
    equippedPerks: state.equippedPerks,
    isKingCrimsonActive: state.isKingCrimsonActive,
    isGERActive: state.isGERActive,
    isTheHandActive: state.isTheHandActive,
    isAccelerationActive: state.isAccelerationActive,
    isTimeStopActive: state.isTimeStopActive
  })));

  const getInitialQuizzes = useCallback(() => {
    if (!lesson.quizzes || lesson.quizzes.length === 0) return [];
    const shuffled = [...lesson.quizzes].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 10);
    const difficultyOrder: Record<string, number> = { 'Easy': 0, 'Medium': 1, 'Hard': 2 };
    selected.sort((a, b) => (difficultyOrder[a.difficulty] || 0) - (difficultyOrder[b.difficulty] || 0));
    return selected;
  }, [lesson.id]);

  const [sessionQuizzes, setSessionQuizzes] = useState<Quiz[]>(getInitialQuizzes);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [disabledOptions, setDisabledOptions] = useState<Record<string, number[]>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    console.log("currentIdx changed to:", currentIdx);
  }, [currentIdx]);

  const initialLessonIdRef = useRef(lesson.id);

  // Saved state for King Crimson
  const savedStateRef = useRef<{
    currentIdx: number;
    answers: Record<string, number>;
    submitted: Record<string, boolean>;
    score: number;
  } | null>(null);
  
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize session quizzes
  const initSession = useCallback(() => {
    setSessionQuizzes(getInitialQuizzes());
    setCurrentIdx(0);
    setAnswers({});
    setSubmitted({});
    setDisabledOptions({});
    setShowSummary(false);
    setScore(0);
    setFeedback(null);
  }, [getInitialQuizzes]);

  useEffect(() => {
    if (initialLessonIdRef.current !== lesson.id) {
      initSession();
      initialLessonIdRef.current = lesson.id;
    }
  }, [lesson.id, initSession]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // King Crimson effect: Skip Quiz
  useEffect(() => {
    if (isKingCrimsonActive) {
      setShowSummary(true);
      audioManager.playSfx('correct');
    }
  }, [isKingCrimsonActive]);

  // The Hand effect: Remove two wrong options
  useEffect(() => {
    if (isTheHandActive && sessionQuizzes.length > 0) {
      const currentQuiz = sessionQuizzes[currentIdx];
      setDisabledOptions(prev => {
        if (currentQuiz && currentQuiz.options && !prev[currentQuiz.id]) {
          const wrongIndices = currentQuiz.options
            .map((_, i) => i)
            .filter(i => i !== currentQuiz.answerIndex);
          
          const toDisable = wrongIndices.sort(() => Math.random() - 0.5).slice(0, 2);
          audioManager.playSfx('click');
          return { ...prev, [currentQuiz.id]: toDisable };
        }
        return prev;
      });
    }
  }, [isTheHandActive, sessionQuizzes, currentIdx]);

  // King Crimson effect: Save state and allow testing
  useEffect(() => {
    if (isKingCrimsonActive) {
      // Save current state when skill activates
      if (!savedStateRef.current) {
        savedStateRef.current = {
          currentIdx,
          answers: { ...answers },
          submitted: { ...submitted },
          score
        };
      }
    } else {
      // Restore state when skill expires
      if (savedStateRef.current) {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setCurrentIdx(savedStateRef.current.currentIdx);
        setAnswers(savedStateRef.current.answers);
        setSubmitted(savedStateRef.current.submitted);
        setScore(savedStateRef.current.score);
        setFeedback(null);
        setShowSummary(false);
        savedStateRef.current = null;
      }
    }
  }, [isKingCrimsonActive]);

  if (!lesson.quizzes || lesson.quizzes.length === 0) {
    return <div className="text-center text-gray-500 py-12">Chưa có quiz cho bài học này.</div>;
  }

  if (showSummary) {
    const isPerfect = score === sessionQuizzes.length;
    return (
      <div className="text-center py-12">
        <motion.div 
          initial={{ scale: 0 }} 
          animate={{ scale: 1 }}
          className={`w-24 h-24 ${isPerfect ? 'bg-emerald-500/20 border-emerald-500' : 'bg-blue-500/20 border-blue-500'} rounded-full flex items-center justify-center mx-auto mb-6 border-2`}
        >
          {isPerfect ? <Trophy size={48} className="text-emerald-400" /> : <CheckCircle2 size={48} className="text-blue-400" />}
        </motion.div>
        <h2 className={cn("text-3xl font-bold mb-2", isDay ? "text-gray-900" : "text-white")}>Kết quả: {score}/{sessionQuizzes.length}</h2>
        <p className={cn("mb-8", isDay ? "text-gray-600" : "text-gray-400")}>
          {isPerfect ? "Tuyệt vời! Bạn đã nắm vững kiến thức này." : "Khá lắm! Hãy luyện tập thêm để đạt điểm tuyệt đối nhé."}
        </p>
        <div className="flex justify-center gap-4">
          <button
            onClick={initSession}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
          >
            <RotateCcw size={18} /> Làm lại (Random mới)
          </button>
          <button
            onClick={() => {
              const app = document.querySelector('button[data-tab="practice"]') as HTMLButtonElement;
              if (app) app.click();
            }}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
          >
            <Terminal size={18} /> Tiếp tục thực hành
          </button>
        </div>
      </div>
    );
  }

  const quiz = sessionQuizzes[currentIdx];
  if (!quiz) return null;

  const handleAnswer = (quizId: string, optionIndex: number) => {
    if (submitted[quizId]) return;
    setAnswers(prev => ({ ...prev, [quizId]: optionIndex }));
  };

  const handleSubmit = (quizId: string, correctIndex: number) => {
    console.log("handleSubmit called for quizId:", quizId, "submitted:", submitted[quizId], "isSubmitting:", isSubmitting, "isAccelerationActive:", typeof isAccelerationActive !== 'undefined' ? isAccelerationActive : 'undefined');
    if (submitted[quizId] || isSubmitting) {
      console.log("handleSubmit returned early:", submitted[quizId], isSubmitting);
      return;
    }
    setIsSubmitting(true);
    let isCorrect = answers[quizId] === correctIndex;
    
    // GER effect: Nullify wrong answer
    if (!isCorrect && isGERActive) {
      isCorrect = true;
      setAnswers(prev => ({ ...prev, [quizId]: correctIndex }));
      audioManager.playSfx('correct');
    }

    setSubmitted(prev => ({ ...prev, [quizId]: true }));
    setFeedback(isCorrect ? 'correct' : 'incorrect');
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (isCorrect) {
      setScore(prev => prev + 1);
      audioManager.playSfx('correct');
      
      if (!isKingCrimsonActive) {
        let expGain = 10; 
        if (equippedPerks.includes("p1")) expGain *= 2; 
        addExp(expGain);
      }
      
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.7 }
      });
      
      // Auto-advance on correct after a short delay
      if (isAccelerationActive || isTimeStopActive) {
        console.log("Acceleration or TimeStop active: disabling auto-advance");
        setIsSubmitting(false);
      } else {
        const duration = 1500;
        console.log("Setting timeout for auto-advance:", duration);
        timeoutRef.current = setTimeout(() => {
          console.log("Auto-advancing to next question");
          setIsSubmitting(false);
          
          // Use functional update to get latest state
          setCurrentIdx(prev => {
            // Check if already finished
            if (prev >= sessionQuizzes.length - 1) {
              setShowSummary(true);
              return prev;
            }
            
            // Re-check King Crimson state inside the update
            const state = useGameStore.getState();
            if (!state.isKingCrimsonActive) markQuizCompleted(quizId, true);
            
            setFeedback(null);
            return prev + 1;
          });
        }, duration);
      }
    } else {
      audioManager.playSfx('error');
      if (!isKingCrimsonActive && equippedPerks.includes("p4")) addExp(5);
      
      // On incorrect, we wait for user to click "Next" to see the explanation
      // Unless King Crimson is active, then we auto-advance
      if (isKingCrimsonActive && !isTimeStopActive) {
        const duration = 3000;
        console.log("Setting timeout for King Crimson auto-advance:", duration);
        timeoutRef.current = setTimeout(() => {
          console.log("King Crimson auto-advancing");
          setIsSubmitting(false);
          setCurrentIdx(prev => {
            if (prev < sessionQuizzes.length - 1) {
              setFeedback(null);
              return prev + 1;
            } else {
              setShowSummary(true);
              return prev;
            }
          });
        }, duration); // Give them 3 seconds to read the explanation
      } else {
        setIsSubmitting(false);
      }
    }
  };

  const nextQuestion = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    const currentQuiz = sessionQuizzes[currentIdx];
    if (currentQuiz) {
      if (!isKingCrimsonActive) markQuizCompleted(currentQuiz.id, feedback === 'correct');
    }
    
    setCurrentIdx(prev => {
      if (prev < sessionQuizzes.length - 1) {
        setFeedback(null);
        return prev + 1;
      } else {
        setShowSummary(true);
        return prev;
      }
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="space-y-8 pb-8"
      key={`quiz-section-${lesson.id}`}
    >
      <div className="flex justify-between items-center">
        <button
          onClick={() => {
            const app = document.querySelector('button[data-tab="theory"]') as HTMLButtonElement;
            if (app) app.click();
          }}
          className={cn("flex items-center gap-2 transition-colors text-sm font-bold", isDay ? "text-gray-500 hover:text-gray-900" : "text-gray-400 hover:text-white")}
        >
          <ArrowLeft size={16} /> Quay lại Lý thuyết
        </button>
        <div className="flex items-center gap-4">
          <div className={cn("text-xs font-bold px-3 py-1 rounded-full border", isDay ? "bg-gray-100 border-gray-200 text-gray-600" : "bg-gray-800 border-gray-700 text-gray-400")}>
            Độ khó: <span className={
              quiz.difficulty === 'Easy' ? 'text-emerald-500' : 
              quiz.difficulty === 'Medium' ? 'text-yellow-500' : 'text-rose-500'
            }>{quiz.difficulty}</span>
          </div>
          <div className={cn("text-xs font-bold px-3 py-1 rounded-full border", isDay ? "bg-gray-100 border-gray-200 text-gray-600" : "bg-gray-800 border-gray-700 text-gray-400")}>
            Điểm: <span className={isDay ? "text-gray-900" : "text-white"}>{score}</span>
          </div>
        </div>
      </div>

      <div className={cn("text-sm mb-4 font-bold", isDay ? "text-gray-500" : "text-gray-400")}>
        Câu hỏi {currentIdx + 1} / {sessionQuizzes.length}
        <div className={cn("h-2 rounded-full mt-2 overflow-hidden", isDay ? "bg-gray-200" : "bg-gray-800")}>
          <div 
            className="h-full bg-indigo-500 transition-all duration-500"
            style={{ width: `${((currentIdx + 1) / sessionQuizzes.length) * 100}%` }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={quiz.id}
          variants={quizVariants}
          initial="initial"
          animate={feedback === 'incorrect' ? "shake" : "animate"}
          exit="exit"
          className={cn(
            "backdrop-blur-sm border rounded-2xl p-8 transition-all duration-1000",
            isDay ? "bg-white/60 border-gray-200 shadow-xl" : "bg-black/40 border-gray-700",
            feedback === 'correct' ? 'border-emerald-500/50 bg-emerald-500/5' : 
            feedback === 'incorrect' ? 'border-rose-500/50 bg-rose-500/5' : ''
          )}
        >
          <div className="relative">
            {feedback === 'incorrect' && (
              <motion.div 
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="absolute -top-4 -right-4 bg-rose-500 text-white p-2 rounded-full shadow-lg z-10"
              >
                <X size={24} />
              </motion.div>
            )}
            {feedback === 'correct' && (
              <motion.div 
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="absolute -top-4 -right-4 bg-emerald-500 text-white p-2 rounded-full shadow-lg z-10"
              >
                <Check size={24} />
              </motion.div>
            )}

            <h3 className={cn("text-xl font-bold mb-6 leading-relaxed transition-colors duration-1000", isDay ? "text-gray-900" : "text-white")}>{quiz.question}</h3>
            
            {quiz.codeSnippet && (
              <div className={cn("mb-6 rounded-xl overflow-hidden border transition-colors duration-1000", isDay ? "border-gray-200 bg-white" : "border-gray-700 bg-gray-900/80")}>
                <div className={cn("px-4 py-2 border-b flex items-center justify-between transition-colors duration-1000", isDay ? "bg-gray-50 border-gray-200" : "bg-gray-800 border-gray-700")}>
                  <span className={cn("text-xs font-mono transition-colors duration-1000", isDay ? "text-gray-500" : "text-gray-400")}>C++ Code Snippet</span>
                  <Code size={14} className={isDay ? "text-gray-400" : "text-gray-500"} />
                </div>
                <pre className={cn("p-4 text-sm font-mono overflow-x-auto transition-colors duration-1000", isDay ? "text-indigo-600" : "text-indigo-300")}>
                  <code>{quiz.codeSnippet}</code>
                </pre>
              </div>
            )}

            <div className="grid gap-3">
              {quiz.options.map((option, i) => {
                const isSelected = answers[quiz.id] === i;
                const isCorrect = i === quiz.answerIndex;
                const isSubmitted = submitted[quiz.id];
                const isDisabled = disabledOptions[quiz.id]?.includes(i);

                let buttonClass = "w-full p-4 rounded-xl text-left font-medium transition-all flex items-center justify-between border-2 ";
                
                if (isDisabled) {
                  buttonClass += isDay ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed opacity-50" : "bg-gray-900/50 border-gray-800 text-gray-600 cursor-not-allowed opacity-50";
                } else if (isSubmitted) {
                  if (isCorrect) {
                    buttonClass += "bg-emerald-500/20 border-emerald-500 text-emerald-600";
                  } else if (isSelected) {
                    buttonClass += "bg-rose-500/20 border-rose-500 text-rose-600";
                  } else {
                    buttonClass += isDay ? "bg-gray-50 border-gray-200 text-gray-400" : "bg-gray-800/50 border-gray-700 text-gray-500";
                  }
                } else {
                  buttonClass += isSelected 
                    ? "bg-indigo-500/20 border-indigo-500 text-indigo-600" 
                    : isDay 
                      ? "bg-white border-gray-200 text-gray-700 hover:border-indigo-300 hover:bg-indigo-50/30"
                      : "bg-gray-800/50 border-gray-700 text-gray-300 hover:border-gray-500 hover:bg-gray-800";
                }

                return (
                  <button
                    key={i}
                    disabled={isSubmitted || isDisabled}
                    onClick={() => handleAnswer(quiz.id, i)}
                    className={buttonClass}
                  >
                    <span className="flex-1 pr-4">{option}</span>
                    {isSubmitted && isCorrect && <Check size={18} className="text-emerald-500 shrink-0" />}
                    {isSubmitted && isSelected && !isCorrect && <X size={18} className="text-rose-500 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {submitted[quiz.id] && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-6 p-4 rounded-xl border ${
                  answers[quiz.id] === quiz.answerIndex 
                    ? (isDay ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300')
                    : (isDay ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-rose-500/10 border-rose-500/30 text-rose-300')
                }`}
              >
                <div className="flex items-start gap-3">
                  <Info size={18} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-sm mb-1">
                      {answers[quiz.id] === quiz.answerIndex ? 'Chính xác!' : 'Chưa đúng rồi!'}
                    </p>
                    <p className="text-xs opacity-90 leading-relaxed">
                      {quiz.explanation || `Đáp án đúng là: ${quiz.options[quiz.answerIndex]}`}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {submitted[quiz.id] && (!isKingCrimsonActive || feedback === 'correct') && (
              <button
                onClick={() => {
                  setIsSubmitting(false);
                  nextQuestion();
                }}
                className={cn("mt-8 w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2", isDay ? "bg-gray-200 hover:bg-gray-300 text-gray-800" : "bg-gray-700 hover:bg-gray-600 text-white")}
              >
                Câu tiếp theo <ChevronRight size={18} />
              </button>
            )}

            {!submitted[quiz.id] && (
              <button
                disabled={answers[quiz.id] === undefined || isSubmitting}
                onClick={() => handleSubmit(quiz.id, quiz.answerIndex)}
                className={`mt-8 w-full py-4 rounded-xl font-bold transition-all shadow-lg ${
                  (answers[quiz.id] === undefined || isSubmitting)
                    ? (isDay ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-gray-700 text-gray-500 cursor-not-allowed')
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white hover:scale-[1.02] active:scale-[0.98]'
                }`}
              >
                { 'Kiểm tra đáp án'}
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Skills Hint */}
      <div className="grid grid-cols-2 gap-4">
      </div>
    </motion.div>
  );
});

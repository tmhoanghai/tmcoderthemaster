import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useGameStore } from '../store/gameStore';
import { Lesson } from '../data/lessons';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { CheckCircle2, X, Check, Info, ChevronRight, Terminal, Play, Eye, RotateCcw, ArrowLeft, Code, Trophy, BookOpen, Zap, Code2 } from 'lucide-react';
import { audioManager } from '../utils/audio';
import { cn } from '../utils/cn';
import { useShallow } from 'zustand/react/shallow';
import Editor from '@monaco-editor/react';
import { LessonCompletionOverlay } from '../App';

export const PracticeSection = React.memo(({ 
  lesson, 
  activePracticeId, 
  setActivePracticeId,
  onBackToRoadmap,
  bossHealth,
  setBossHealth,
  isDay,
  showLessonComplete,
  setShowLessonComplete
}: { 
  lesson: Lesson | undefined;
  activePracticeId: string | null;
  setActivePracticeId: (id: string | null) => void;
  onBackToRoadmap: () => void;
  bossHealth: number;
  setBossHealth: (val: number | ((prev: number) => number)) => void;
  isDay: boolean;
  showLessonComplete: boolean;
  setShowLessonComplete: (val: boolean) => void;
}) => {
  if (!lesson) return null;
  const {
    addExp,
    markPracticeCompleted,
    markLessonCompleted,
    completedPractices,
    equippedPerks,
    code,
    setCode,
    output,
    setOutput,
    status,
    setStatus,
    passedTests,
    setPassedTests,
    resetPractice,
    isAccelerationActive
  } = useGameStore(useShallow(state => ({
    addExp: state.addExp,
    markPracticeCompleted: state.markPracticeCompleted,
    markLessonCompleted: state.markLessonCompleted,
    completedPractices: state.completedPractices,
    equippedPerks: state.equippedPerks,
    code: state.practiceCode,
    setCode: state.setPracticeCode,
    output: state.practiceOutput,
    setOutput: state.setPracticeOutput,
    status: state.practiceStatus,
    setStatus: state.setPracticeStatus,
    passedTests: state.practicePassedTests,
    setPassedTests: state.setPracticePassedTests,
    resetPractice: state.resetPractice,
    isAccelerationActive: state.isAccelerationActive
  })));
  
  // Combine regular practices with example practice if it exists
  const allPractices = useMemo(() => {
    const practices = [...(lesson.practices || [])];
    if (lesson.content && lesson.content.examplePractice && !practices.find(p => p.id === lesson.content.examplePractice?.id)) {
      practices.unshift(lesson.content.examplePractice);
    }
    return practices;
  }, [lesson.id, lesson.practices, lesson.content]);

  const currentPracticeId = useMemo(() => {
    if (allPractices.some(p => p.id === activePracticeId)) {
      return activePracticeId;
    }
    return allPractices.length > 0 ? allPractices[0].id : null;
  }, [activePracticeId, allPractices]);

  useEffect(() => {
    console.log("PracticeSection mounted", { lessonId: lesson?.id, activePracticeId, allPractices });
  }, [lesson, activePracticeId, allPractices]);

  const activePractice = allPractices.find(p => p.id === currentPracticeId);
  const [showHint, setShowHint] = useState(false);
  const prevPracticeIdRef = useRef<string | null>(null);

  const formatCode = () => {
    // Very basic auto-formatter
    let formatted = code
      .replace(/;(?!\s)/g, '; ')
      .replace(/\{(?!\s)/g, ' { ')
      .replace(/\}(?!\s)/g, ' } ')
      .replace(/\s+/g, ' ')
      .replace(/;\s/g, ';\n  ')
      .replace(/\{\s/g, '{\n  ')
      .replace(/\}\s/g, '\n}\n')
      .trim();
    setCode(formatted);
  };

  useEffect(() => {
    console.log("Boss fight useEffect", { currentPracticeId, activePractice });
    if (activePractice && prevPracticeIdRef.current !== currentPracticeId) {
      resetPractice(activePractice.template);
      if (activePractice.isBoss) {
        setBossHealth(100);
      }
      prevPracticeIdRef.current = currentPracticeId;
    }
  }, [currentPracticeId, activePractice, setBossHealth, resetPractice]);

  if (allPractices.length === 0) {
    return <div className="text-center text-gray-500 py-12">Chưa có bài thực hành cho bài học này.</div>;
  }

  const handleRun = async () => {
    if (!activePractice) return;
    setStatus('running');
    setOutput('Đang biên dịch...\n');
    
    try {
      // C++ Validation
      const validation = (() => {
        // 1. Check for balanced braces
        let balance = 0;
        for (const char of code) {
          if (char === '{') balance++;
          if (char === '}') balance--;
          if (balance < 0) return { valid: false, error: "Lỗi cú pháp: Thừa dấu ngoặc nhọn đóng '}'." };
        }
        if (balance !== 0) return { valid: false, error: "Lỗi cú pháp: Thiếu dấu ngoặc nhọn đóng '}'." };

        // 2. Check for main function
        const hasMain = code.includes('int main') || code.includes('void main') || code.includes('main()');
        if (!hasMain) {
          return { valid: false, error: "Lỗi: Code của bạn thiếu hàm main()." };
        }

        // 3. Check for basic headers if using common functions
        if ((code.includes('cout') || code.includes('cin')) && !code.includes('#include <iostream>')) {
          return { valid: false, error: "Lỗi: Bạn đang dùng cin/cout nhưng thiếu #include <iostream>." };
        }

        return { valid: true };
      })();

      if (!validation.valid) {
        setStatus('error');
        setOutput(prev => prev + '\n--------------------------------\n');
        setOutput(prev => prev + (validation.error || 'Lỗi không xác định') + '\n');
        return;
      }

      const hasInputFunctions = code.includes('cin') || code.includes('scanf') || code.includes('getline');
      const testCases = activePractice.testCases || [];
      const requiresInput = testCases.some(tc => tc.input.trim() !== '');

      if (requiresInput && !hasInputFunctions) {
        setStatus('error');
        setOutput(prev => prev + '\n--------------------------------\n');
        setOutput(prev => prev + 'Lỗi: Bài toán yêu cầu nhập dữ liệu (input), nhưng code của bạn không có lệnh cin, scanf hoặc getline.\n');
        return;
      }

      let allPassed = true;
      let passedCount = 0;

      if (testCases.length === 0) {
        // Fallback if no test cases
        setTimeout(() => {
          setStatus('success');
          audioManager.playSfx('correct');
          setOutput(prev => prev + 'Chương trình kết thúc thành công.\nTiến trình hoàn tất! 🎉');
        }, 1000);
        return;
      }

      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        setOutput(prev => prev + `Đang chạy Test Case ${i + 1}...\n`);
        
        const response = await fetch('https://wandbox.org/api/compile.json', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            compiler: 'gcc-head',
            code: code,
            stdin: tc.input
          })
        });

        const result = await response.json();

        if (result.status !== '0') {
          allPassed = false;
          setStatus('error');
          setOutput(prev => prev + `\nLỗi biên dịch hoặc Runtime Error ở Test Case ${i + 1}:\n${result.compiler_error || result.program_error}\n`);
          break;
        }

        const normalizeOutput = (str: string) => {
          return str.replace(/\r\n/g, '\n')
                    .split('\n')
                    .map(line => line.trimEnd())
                    .join('\n')
                    .trim();
        };

        const actualOutput = normalizeOutput(result.program_output || '');
        const expectedOutput = normalizeOutput(tc.expectedOutput);

        if (actualOutput !== expectedOutput) {
          allPassed = false;
          setStatus('error');
          setOutput(prev => prev + `\nTest Case ${i + 1} Thất bại!\nInput:\n${tc.input}\n\nOutput của bạn:\n${actualOutput}\n\nOutput dự kiến:\n${expectedOutput}\n`);
          break;
        } else {
          passedCount++;
          setOutput(prev => prev + `Test Case ${i + 1} Thành công!\n`);
        }
      }

      setPassedTests(passedCount);

      if (allPassed) {
        setStatus('success');
        audioManager.playSfx('correct');
        setOutput(prev => prev + '\n--------------------------------\n');
        
        if (activePractice.isBoss) {
          setBossHealth(prev => Math.max(0, prev - 25));
          setOutput(prev => prev + 'Đòn tấn công chí mạng! Boss mất 25% máu!\n');
          if (bossHealth <= 25) {
            setOutput(prev => prev + 'BOSS ĐÃ BỊ TIÊU DIỆT! 🎉\n');
          } else {
            setStatus('idle'); // Allow running again to finish boss
            return;
          }
        }

        setOutput(prev => prev + 'Tất cả Test Cases đều chính xác!\n');
        setOutput(prev => prev + 'Tiến trình hoàn tất! 🎉');
        
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
        
        if (!completedPractices.includes(activePractice.id)) {
          let expGain = 10;
          if (activePractice.id.startsWith('boss')) {
            expGain = 20;
            if (equippedPerks.includes("p9")) expGain += 50;
          }
          if (equippedPerks.includes("p2")) expGain *= 2;
          addExp(expGain);
          markPracticeCompleted(activePractice.id);

          // Progression logic: 4th or last practice unlocks next lesson
          const currentIndex = allPractices.findIndex(p => p.id === activePractice.id);
          if (currentIndex === 3 || currentIndex === allPractices.length - 1) {
            markLessonCompleted(lesson.id);
            setShowLessonComplete(true);
            setOutput(prev => prev + '\n\n🎉 CHÚC MỪNG! BẠN ĐÃ MỞ KHÓA BÀI HỌC TIẾP THEO!');
            
            // Exit practice view after a delay to show unlock animation
            if (isAccelerationActive) {
              console.log("Acceleration active: skipping auto-advance to roadmap");
            } else {
              setTimeout(() => {
                onBackToRoadmap();
              }, 3000);
            }
          }
        }

        // Auto-advance to next practice after 2 seconds
        const currentIndex = allPractices.findIndex(p => p.id === activePractice.id);
        if (currentIndex < allPractices.length - 1 && currentIndex !== 3) {
          if (isAccelerationActive) {
            console.log("Acceleration active: skipping auto-advance to next practice");
          } else {
            setTimeout(() => {
              setActivePracticeId(allPractices[currentIndex + 1].id);
            }, 2000);
          }
        }
      }
    } catch (error) {
      console.error("Compilation error:", error);
      setStatus('error');
      setOutput(prev => prev + '\nLỗi kết nối đến máy chủ biên dịch. Vui lòng thử lại sau.\n');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={cn("flex flex-col h-full border rounded-xl overflow-hidden backdrop-blur-sm min-h-0", isDay ? "bg-white/40 border-gray-200" : "bg-black/20 border-white/10")}>
      {activePractice?.isBoss && (
        <div className="bg-red-950/40 p-4 border-b border-red-900/50">
          <div className="flex justify-between items-center mb-2">
            <span className="text-red-400 font-black text-sm uppercase tracking-widest flex items-center gap-2">
              <Zap size={16} className="fill-red-400" /> BOSS FIGHT: {activePractice.title}
            </span>
            <span className="text-red-400 font-mono font-bold">{bossHealth}%</span>
          </div>
          <div className="h-4 bg-gray-900 rounded-full overflow-hidden border border-red-900/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
            <motion.div 
              initial={{ width: "100%" }}
              animate={{ width: `${bossHealth}%` }}
              className="h-full bg-gradient-to-r from-red-600 to-orange-500"
            />
          </div>
        </div>
      )}
      <div className={cn("px-4 py-2 border-b flex justify-between items-center transition-colors duration-1000", isDay ? "bg-white/80 border-gray-200" : "bg-black/40 border-white/10")}>
        <button
          onClick={onBackToRoadmap}
          className={cn("flex items-center gap-2 transition-colors text-xs font-bold", isDay ? "text-gray-500 hover:text-gray-900" : "text-gray-400 hover:text-white")}
        >
          <ArrowLeft size={14} /> Quay lại Lộ trình
        </button>
        <div className="flex gap-2">
          <button
            onClick={formatCode}
            className={cn("px-3 py-1 text-xs font-bold rounded-lg transition-colors flex items-center gap-1", isDay ? "bg-gray-100 hover:bg-gray-200 text-gray-700" : "bg-gray-800 hover:bg-gray-700 text-gray-300")}
          >
            <Code2 size={14} /> Format
          </button>
          <button
            onClick={() => setShowHint(true)}
            className={cn("px-3 py-1 text-xs font-bold rounded-lg transition-colors flex items-center gap-1", isDay ? "bg-indigo-100 hover:bg-indigo-200 text-indigo-700" : "bg-indigo-900/50 hover:bg-indigo-800 text-indigo-300")}
          >
            <Eye size={14} /> Gợi ý
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showHint && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={cn("border-b p-4 flex justify-between items-start", isDay ? "bg-indigo-50 border-indigo-200" : "bg-indigo-900/20 border-indigo-500/30")}
          >
            <div className="flex gap-3">
              <div className={cn("mt-1", isDay ? "text-indigo-600" : "text-indigo-400")}><Zap size={16} /></div>
              <div>
                <h4 className={cn("text-sm font-bold", isDay ? "text-indigo-800" : "text-indigo-300")}>Gợi ý từ Hệ thống</h4>
                <p className={cn("text-xs mt-1", isDay ? "text-indigo-700" : "text-indigo-200/70")}>
                  {activePractice?.hint || (activePractice?.difficulty === 'Easy' 
                    ? "Hãy thử sử dụng cout << để in kết quả ra màn hình. Đừng quên dấu chấm phẩy ở cuối câu lệnh nhé!" 
                    : activePractice?.difficulty === 'Medium'
                    ? "Bạn có thể cần sử dụng vòng lặp for hoặc while để xử lý mảng. Hãy chú ý điều kiện dừng của vòng lặp."
                    : "Đây là bài toán khó. Hãy thử chia nhỏ vấn đề và sử dụng các cấu trúc dữ liệu như Map hoặc Set nếu cần.")}
                </p>
              </div>
            </div>
            <button onClick={() => setShowHint(false)} className={cn("hover:opacity-80", isDay ? "text-indigo-600" : "text-indigo-400 hover:text-white")}>
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLessonComplete && (
          <LessonCompletionOverlay 
            lessonTitle={lesson.title} 
            onClose={() => {
              setShowLessonComplete(false);
              onBackToRoadmap();
            }} 
          />
        )}
      </AnimatePresence>

      {/* Practice Tabs */}
      <div className={cn("flex border-b overflow-x-auto transition-colors duration-1000", isDay ? "bg-white/60 border-gray-200" : "bg-black/40 border-white/10")}>
        {allPractices.map(p => (
          <button
            key={p.id}
            onClick={() => {
              setActivePracticeId(p.id);
              resetPractice(p.template);
            }}
            className={cn(
              "px-4 py-3 text-sm font-medium whitespace-nowrap border-r lg:border-r-0 lg:border-b flex items-center gap-2 transition-all duration-1000",
              isDay ? "border-gray-200" : "border-white/10",
              activePracticeId === p.id || currentPracticeId === p.id 
                ? (isDay ? "bg-white text-emerald-600" : "bg-black/60 text-emerald-400") 
                : (isDay ? "text-gray-500 hover:text-gray-900 hover:bg-gray-50" : "text-gray-400 hover:text-white hover:bg-white/5")
            )}
          >
            {p.id.includes('ex') ? "Ví dụ" : p.title} 
            {completedPractices.includes(p.id) && <CheckCircle2 size={14} className="text-emerald-500" />}
            <span className={cn(
              "ml-2 text-xs px-1.5 py-0.5 rounded",
              p.difficulty === 'Easy' ? "bg-green-500/20 text-green-600" : 
              p.difficulty === 'Medium' ? "bg-yellow-500/20 text-yellow-600" : 
              "bg-red-500/20 text-red-600"
            )}>
              {p.difficulty}
            </span>
          </button>
        ))}
      </div>

      {activePractice && (
        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
          {/* Problem Description */}
          <div className={cn("w-full lg:w-1/3 lg:h-full max-h-[40%] lg:max-h-none border-b lg:border-b-0 lg:border-r p-6 overflow-y-auto transition-colors duration-1000", isDay ? "bg-white/40 border-gray-200" : "bg-black/20 border-white/10")}>
            <h2 className={cn("text-xl font-bold mb-4 transition-colors duration-1000", isDay ? "text-gray-900" : "text-white")}>{activePractice.title}</h2>
            <div className={cn("prose prose-sm", isDay ? "" : "prose-invert")}>
              <p className={cn("transition-colors duration-1000", isDay ? "text-gray-700" : "text-gray-300")}>{activePractice.description}</p>
            </div>
            
            {/* Input/Output Examples */}
            <div className="mt-8 space-y-6">
              <h3 className={cn("text-sm font-bold uppercase tracking-wider transition-colors duration-1000", isDay ? "text-gray-500" : "text-gray-400")}>Ví dụ</h3>
              {activePractice.testCases.map((tc, idx) => (
                <div key={idx} className={cn("space-y-3 p-4 rounded-lg border transition-colors duration-1000", isDay ? "bg-gray-50 border-gray-200" : "bg-black/30 border-gray-800")}>
                  <div>
                    <div className="text-[10px] font-bold text-gray-500 uppercase mb-1">Input</div>
                    <pre className={cn("text-xs font-mono p-2 rounded transition-colors duration-1000", isDay ? "bg-white text-green-600 border border-gray-100" : "bg-black/50 text-green-400")}>{tc.input}</pre>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-gray-500 uppercase mb-1">Output dự kiến</div>
                    <pre className={cn("text-xs font-mono p-2 rounded transition-colors duration-1000", isDay ? "bg-white text-green-600 border border-gray-100" : "bg-black/50 text-green-400")}>{tc.expectedOutput}</pre>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Editor & Terminal */}
          <div className={cn("flex-1 flex flex-col backdrop-blur-sm border-l transition-colors duration-1000", isDay ? "bg-white/60 border-gray-200" : "bg-black/40 border-white/10")}>
            <div className="flex-1 relative">
              <Editor
                height="100%"
                defaultLanguage="cpp"
                theme={isDay ? "light" : "vs-dark"}
                value={code}
                onChange={(val) => setCode(val || "")}
                loading={<div className={cn("flex items-center justify-center h-full font-mono", isDay ? "bg-white text-emerald-600" : "bg-gray-900 text-emerald-500")}></div>}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  padding: { top: 16 }
                }}
              />
            </div>
            
            {/* Terminal / Output */}
            <div className={cn("h-64 border-t backdrop-blur-sm flex flex-col transition-colors duration-1000", isDay ? "bg-white/80 border-gray-200" : "bg-black/40 border-white/10")}>
              <div className={cn("flex items-center justify-between px-4 py-2 border-b transition-colors duration-1000", isDay ? "bg-gray-50 border-gray-200" : "bg-black/60 border-white/10")}>
                <span className={cn("text-sm font-bold transition-colors duration-1000", isDay ? "text-gray-600" : "text-gray-400")}>Terminal</span>
                <button
                  onClick={handleRun}
                  disabled={status === 'running'}
                  className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-4 py-1.5 rounded text-sm font-bold flex items-center gap-2 transition-colors"
                >
                  <Play size={14} /> {'RUN CODE'}
                </button>
              </div>
              <div className="flex-1 p-4 overflow-y-auto font-mono text-sm relative">
                {status === 'idle' && <span className={isDay ? "text-gray-400" : "text-gray-500"}>Nhấn RUN CODE để chạy thử...</span>}
                {status === 'running' && <span className={cn("animate-pulse whitespace-pre-wrap", isDay ? "text-yellow-600" : "text-yellow-400")}>{output}</span>}
                {status === 'success' && <span className={cn("whitespace-pre-wrap", isDay ? "text-green-600" : "text-green-500")}>{output}</span>}
                {status === 'error' && (
                  <div className="flex flex-col gap-4">
                    <span className={cn("whitespace-pre-wrap", isDay ? "text-red-600" : "text-red-500")}>{output}</span>
                    {activePractice.solution && (
                      <button
                        onClick={() => {
                          setCode(activePractice.solution || "");
                          setStatus('idle');
                          setOutput('Đã tải lời giải mẫu. Bạn có thể nhấn RUN CODE để kiểm tra.');
                        }}
                        className={cn("w-fit px-4 py-2 rounded text-xs font-bold transition-colors flex items-center gap-2", isDay ? "bg-blue-100 text-blue-700 hover:bg-blue-200" : "bg-blue-600 hover:bg-blue-500 text-white")}
                      >
                        <Eye size={14} /> XEM LỜI GIẢI MẪU
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
});
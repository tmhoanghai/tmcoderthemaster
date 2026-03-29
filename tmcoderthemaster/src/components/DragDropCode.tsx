import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, XCircle, RotateCcw, Undo2 } from 'lucide-react';

interface DragDropCodeProps {
  codeTemplate: string; // Use ___ for blanks
  options: string[];
  correctAnswers: string[];
  onComplete: (isCorrect: boolean) => void;
}

export default function DragDropCode({ codeTemplate, options, correctAnswers, onComplete }: DragDropCodeProps) {
  const [blanks, setBlanks] = useState<string[]>(Array(correctAnswers.length).fill(''));
  const [availableOptions, setAvailableOptions] = useState<string[]>(options);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [draggedOverIndex, setDraggedOverIndex] = useState<number | null>(null);
  const [history, setHistory] = useState<string[][]>([]);
  const [shakeIndex, setShakeIndex] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, option: string, sourceIndex?: number) => {
    e.dataTransfer.setData('text/plain', option);
    if (sourceIndex !== undefined) {
      e.dataTransfer.setData('sourceIndex', sourceIndex.toString());
    }
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    setDraggedOverIndex(null);
    if (isSubmitted) return;

    const option = e.dataTransfer.getData('text/plain');
    const sourceIndexStr = e.dataTransfer.getData('sourceIndex');

    // Basic validation: Is the dropped item even one of our options?
    if (!options.includes(option)) {
      console.warn("Invalid item dropped:", option);
      setShakeIndex(targetIndex);
      setTimeout(() => setShakeIndex(null), 500);
      return;
    }

    setHistory([...history, [...blanks]]);

    const newBlanks = [...blanks];
    const newAvailable = [...availableOptions];

    // If dropping from another blank
    if (sourceIndexStr !== '') {
      const sIdx = parseInt(sourceIndexStr);
      if (isNaN(sIdx) || sIdx < 0 || sIdx >= blanks.length) {
        console.error("Invalid source index:", sourceIndexStr);
        return;
      }
      const temp = newBlanks[targetIndex];
      newBlanks[targetIndex] = option;
      newBlanks[sIdx] = temp;
    } else {
      // Dropping from available options
      if (newBlanks[targetIndex] !== '') {
        newAvailable.push(newBlanks[targetIndex]);
      }
      newBlanks[targetIndex] = option;
      const optionIndex = newAvailable.indexOf(option);
      if (optionIndex > -1) {
        newAvailable.splice(optionIndex, 1);
      }
    }

    setBlanks(newBlanks);
    setAvailableOptions(newAvailable);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (!isSubmitted && draggedOverIndex !== index) {
      setDraggedOverIndex(index);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggedOverIndex(null);
  };

  const handleRemoveBlank = (index: number) => {
    if (isSubmitted || blanks[index] === '') return;
    setHistory([...history, [...blanks]]);
    const option = blanks[index];
    const newBlanks = [...blanks];
    newBlanks[index] = '';
    setBlanks(newBlanks);
    setAvailableOptions([...availableOptions, option]);
  };

  const handleUndo = () => {
    if (history.length > 0) {
      const prevBlanks = history[history.length - 1];
      setBlanks(prevBlanks);
      setHistory(history.slice(0, -1));
      
      const newAvailable = [...options];
      prevBlanks.forEach(b => {
        if (b !== '') {
          const idx = newAvailable.indexOf(b);
          if (idx > -1) newAvailable.splice(idx, 1);
        }
      });
      setAvailableOptions(newAvailable);
    }
  };

  const handleReset = () => {
    setBlanks(Array(correctAnswers.length).fill(''));
    setAvailableOptions(options);
    setHistory([]);
    setIsSubmitted(false);
    setIsCorrect(false);
  };

  const handleSubmit = () => {
    if (blanks.includes('')) return;
    const correct = blanks.every((val, idx) => val === correctAnswers[idx]);
    setIsCorrect(correct);
    setIsSubmitted(true);
    onComplete(correct);

    if (!correct) {
      setTimeout(() => {
        setIsSubmitted(false);
        setIsCorrect(false);
        // Removed the reset logic here so options are not "pulled back"
      }, 1500);
    }
  };

  const renderedCode = React.useMemo(() => {
    const parts = codeTemplate.split('___');
    return (
      <div className="font-mono text-sm leading-loose text-gray-300">
        {parts.map((part, idx) => (
          <span key={idx}>
            {part}
            {idx < parts.length - 1 && (
              <motion.span
                onDrop={(e) => handleDrop(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDragLeave={handleDragLeave}
                onClick={() => handleRemoveBlank(idx)}
                draggable={blanks[idx] !== '' && !isSubmitted}
                onDragStart={(e: any) => handleDragStart(e, blanks[idx], idx)}
                animate={shakeIndex === idx ? { x: [-5, 5, -5, 5, 0] } : {}}
                className={`inline-block min-w-[80px] h-8 mx-2 px-3 rounded text-center align-middle cursor-pointer transition-colors ${
                  draggedOverIndex === idx
                    ? 'bg-blue-900/80 border-2 border-blue-400 text-blue-200 shadow-[0_0_10px_rgba(59,130,246,0.5)]'
                    : blanks[idx] === ''
                    ? 'bg-blue-900/30 border-2 border-dashed border-blue-500 text-blue-300' // Blue for empty blanks
                    : isSubmitted
                    ? blanks[idx] === correctAnswers[idx]
                      ? 'bg-emerald-900/50 border-2 border-emerald-500 text-emerald-400'
                      : 'bg-red-900/50 border-2 border-red-500 text-red-400'
                    : 'bg-gray-700 border-2 border-gray-500 text-gray-300' // Gray for filled blanks
                }`}
              >
                {blanks[idx]}
              </motion.span>
            )}
          </span>
        ))}
      </div>
    );
  }, [codeTemplate, blanks, isSubmitted, shakeIndex, draggedOverIndex, correctAnswers]);

  return (
    <div className="bg-black border border-gray-800 rounded-xl p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-white">Kéo thả code vào chỗ trống</h3>
        <div className="flex gap-2">
          <button 
            onClick={handleUndo}
            disabled={history.length === 0 || isSubmitted}
            className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            title="Hoàn tác"
          >
            <Undo2 size={18} />
          </button>
          <button 
            onClick={handleReset}
            disabled={(history.length === 0 && blanks.every(b => b === '')) || isSubmitted}
            className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            title="Làm mới"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </div>
      
      <div className="bg-black p-6 rounded-xl border border-gray-800 mb-6 overflow-x-auto">
        {renderedCode}
      </div>

      {!isSubmitted && (
        <div 
          className="mb-6"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const sourceIndex = e.dataTransfer.getData('sourceIndex');
            if (sourceIndex !== '') {
              handleRemoveBlank(parseInt(sourceIndex));
            }
          }}
        >
          <h4 className="text-sm font-bold text-gray-400 mb-3">Các đoạn code (kéo thả hoặc click để xóa):</h4>
          <div className="flex flex-wrap gap-3 min-h-[40px] p-2 -m-2 rounded-lg border border-transparent hover:border-gray-800/50 transition-colors">
            {options.map((opt, idx) => {
              // Count occurrences to handle duplicates correctly
              const countInOptions = options.slice(0, idx + 1).filter(o => o === opt).length;
              const countInBlanks = blanks.filter(b => b === opt).length;
              const isUsed = countInBlanks >= countInOptions;

              return (
                <motion.div
                  key={idx}
                  draggable={!isUsed}
                  onDragStart={(e: any) => !isUsed && handleDragStart(e, opt)}
                  whileHover={!isUsed ? { scale: 1.05 } : {}}
                  whileTap={!isUsed ? { scale: 0.95 } : {}}
                  className={`px-4 py-2 rounded-lg font-mono text-sm transition-all ${
                    isUsed 
                      ? 'bg-gray-800/50 border border-gray-700/50 text-gray-500 cursor-not-allowed opacity-50' 
                      : 'bg-emerald-900/40 border border-emerald-600 text-emerald-400 cursor-grab active:cursor-grabbing hover:bg-emerald-800/60 hover:border-emerald-400'
                  }`}
                >
                  {opt}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {isSubmitted && (
        <div className={`p-4 rounded-lg flex items-center gap-3 mb-6 ${isCorrect ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-500/30' : 'bg-red-900/30 text-red-400 border border-red-500/30'}`}>
          {isCorrect ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
          <span className="font-bold">{isCorrect ? 'Chính xác! Bạn đã hiểu bài.' : 'Chưa đúng rồi. Hãy xem lại logic nhé.'}</span>
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={blanks.includes('') || isSubmitted}
        className="w-full py-3 rounded-lg font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-indigo-600 hover:bg-indigo-500 text-white"
      >
        {isSubmitted ? 'Đã nộp' : 'Kiểm tra'}
      </button>
    </div>
  );
}

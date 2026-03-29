import fs from 'fs';

const code = fs.readFileSync('src/App.tsx', 'utf-8');
const lines = code.split('\n');

const sectionStart = lines.findIndex(l => l.startsWith('function Section('));
const quizStart = lines.findIndex(l => l.startsWith('const quizVariants = {'));
const practiceStart = lines.findIndex(l => l.startsWith('const PracticeSection = React.memo('));
let practiceEnd = -1;
for (let i = practiceStart; i < lines.length; i++) {
  if (lines[i] === '});' && lines[i-1] === '  );') {
    practiceEnd = i;
    break;
  }
}

let sectionCode = lines.slice(sectionStart, quizStart).join('\n');
let quizCode = lines.slice(quizStart, practiceStart).join('\n');
let practiceCode = lines.slice(practiceStart, practiceEnd + 1).join('\n');

sectionCode = sectionCode.replace('function Section', 'export function Section');
quizCode = quizCode.replace('const QuizSection', 'export const QuizSection');
practiceCode = practiceCode.replace('const PracticeSection', 'export const PracticeSection');

const imports = `import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useGameStore } from '../store/gameStore';
import { Lesson, Quiz } from '../data/lessons';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { CheckCircle2, X, Check, Info, ChevronRight, Terminal, RotateCcw, ArrowLeft, Code, Trophy } from 'lucide-react';
import { audioManager } from '../utils/audio';
import { cn } from '../utils/cn';
import { useShallow } from 'zustand/react/shallow';
`;

const practiceImports = `import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useGameStore } from '../store/gameStore';
import { Lesson } from '../data/lessons';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { CheckCircle2, X, Check, Info, ChevronRight, Terminal, Play, Eye, RotateCcw, ArrowLeft, Code, Trophy, BookOpen } from 'lucide-react';
import { audioManager } from '../utils/audio';
import { cn } from '../utils/cn';
import { useShallow } from 'zustand/react/shallow';
import Editor from '@monaco-editor/react';
`;

fs.writeFileSync('src/components/Section.tsx', `import React from 'react';\nimport { cn } from '../utils/cn';\n\n${sectionCode}`);
fs.writeFileSync('src/components/QuizSection.tsx', `${imports}\n${quizCode}`);
fs.writeFileSync('src/components/PracticeSection.tsx', `${practiceImports}\n${practiceCode}`);

// Remove from App.tsx
const newAppLines = [
  ...lines.slice(0, sectionStart),
  ...lines.slice(practiceEnd + 1)
];

// Add imports to App.tsx
const importIdx = newAppLines.findIndex(l => l.includes('import { ALL_SKILLS }'));
newAppLines.splice(importIdx + 1, 0, 
  "import { Section } from './components/Section';",
  "import { QuizSection } from './components/QuizSection';",
  "import { PracticeSection } from './components/PracticeSection';",
  "import { cn } from './utils/cn';"
);

// Create cn utility
if (!fs.existsSync('src/utils')) fs.mkdirSync('src/utils');
const cnCode = `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`;
fs.writeFileSync('src/utils/cn.ts', cnCode);

// Remove cn from App.tsx
const cnStart = newAppLines.findIndex(l => l.startsWith('function cn('));
if (cnStart !== -1) {
  newAppLines.splice(cnStart, 3);
}

fs.writeFileSync('src/App.tsx', newAppLines.join('\n'));

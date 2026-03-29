import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useShallow } from 'zustand/react/shallow';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import { 
  arrayMove, 
  SortableContext, 
  sortableKeyboardCoordinates, 
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CheckCircle2, Circle, GripVertical, Trash2, Plus } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import clsx from 'clsx';

interface SortableItemProps {
  id: string;
  text: string;
  completed: boolean;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

const SortableItem: React.FC<SortableItemProps> = ({ id, text, completed, onToggle, onRemove }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={clsx(
        "group flex items-center gap-3 p-4 bg-gray-900/50 border border-gray-800 rounded-xl mb-2 transition-all",
        isDragging ? "opacity-50 scale-105 shadow-2xl border-emerald-500/50" : "hover:border-gray-700",
        completed && "bg-emerald-500/5 border-emerald-500/20"
      )}
    >
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing text-gray-600 hover:text-gray-400">
        <GripVertical size={18} />
      </div>

      <button
        onClick={() => onToggle(id)}
        className="flex-shrink-0 transition-transform active:scale-90"
      >
        <AnimatePresence mode="wait">
          {completed ? (
            <motion.div
              key="completed"
              initial={{ scale: 0.5, opacity: 0, rotate: -45 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.5, opacity: 0, rotate: 45 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="text-emerald-500"
            >
              <CheckCircle2 size={24} />
            </motion.div>
          ) : (
            <motion.div
              key="uncompleted"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="text-gray-600"
            >
              <Circle size={24} />
            </motion.div>
          )}
        </AnimatePresence>
      </button>

      <span className={clsx(
        "flex-1 text-sm font-medium transition-all",
        completed ? "text-gray-500 line-through" : "text-gray-200"
      )}>
        {text}
      </span>

      <button
        onClick={() => onRemove(id)}
        className="opacity-0 group-hover:opacity-100 p-2 text-gray-600 hover:text-red-400 transition-all"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
};

export default function TaskList() {
  const { tasks, setTasks, toggleTask, addTask, removeTask } = useGameStore(useShallow(state => ({
    tasks: state.tasks,
    setTasks: state.setTasks,
    toggleTask: state.toggleTask,
    addTask: state.addTask,
    removeTask: state.removeTask
  })));
  const [newTaskText, setNewTaskText] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = tasks.findIndex((t) => t.id === active.id);
      const newIndex = tasks.findIndex((t) => t.id === over.id);
      setTasks(arrayMove(tasks, oldIndex, newIndex));
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskText.trim()) {
      addTask(newTaskText.trim());
      setNewTaskText('');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <form onSubmit={handleAddTask} className="flex gap-2 mb-6">
        <input
          type="text"
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          placeholder="Thêm nhiệm vụ mới..."
          className="flex-1 bg-gray-900 border border-gray-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
        />
        <button
          type="submit"
          disabled={!newTaskText.trim()}
          className="p-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:hover:bg-emerald-600 text-white rounded-xl transition-all"
        >
          <Plus size={20} />
        </button>
      </form>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={tasks.map(t => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-1">
            {tasks.map((task) => (
              <SortableItem
                key={task.id}
                id={task.id}
                text={task.text}
                completed={task.completed}
                onToggle={toggleTask}
                onRemove={removeTask}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {tasks.length === 0 && (
        <div className="text-center py-8 text-gray-500 italic text-sm">
          Chưa có nhiệm vụ nào. Hãy thêm nhiệm vụ mới!
        </div>
      )}
    </div>
  );
}

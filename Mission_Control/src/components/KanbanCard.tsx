import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';

import type { Task } from '../shared/types';

interface CardProps {
  task: Task;
  isOverlay?: boolean;
}

export const Card: React.FC<CardProps> = ({ task, isOverlay }) => {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task,
    },
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging) {
    return (
      <div 
        ref={setNodeRef} 
        style={style} 
        className="opacity-50 bg-surfaceHover border-2 border-primary/50 rounded-lg h-[100px]"
      />
    );
  }

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, boxShadow: '0 0 20px rgba(139, 92, 246, 0.4)' }}
      whileTap={{ scale: 0.98 }}
      className={`relative overflow-hidden glass-panel p-3 cursor-grab active:cursor-grabbing group ${
        isOverlay ? 'shadow-glow border-primary scale-105 rotate-2 z-50' : 'hover:border-primary/50 transition-all duration-300'
      }`}
    >
      <div className="absolute -right-6 -top-6 w-16 h-16 bg-primary/20 blur-xl rounded-full group-hover:bg-primary/30 transition-colors" />
      <p className="text-sm text-textMain mb-3 font-medium">{task.content}</p>
      
      <div className="flex flex-col gap-2">
        {task.targetFile && (
          <div className="flex items-center gap-1 text-xs text-textMuted bg-surfaceHover w-max px-2 py-1 rounded">
            <span className="font-mono">{task.targetFile}</span>
          </div>
        )}
        
        {task.source && (
          <div className="flex items-center gap-1 text-[10px] text-textMuted bg-surface/50 border border-border w-max px-2 py-1 rounded truncate max-w-full" title={task.source}>
            <span className="truncate">Source: {task.source}</span>
          </div>
        )}

        <div className="flex items-center justify-between mt-1">
          <div className="flex flex-wrap gap-1">
            {task.tags?.map(tag => (
              <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-cyan/10 text-cyan border border-cyan/20">
                {tag}
              </span>
            ))}
          </div>
          {task.agent && (
            <div className="w-6 h-6 rounded-full bg-emerald/20 flex items-center justify-center border border-emerald/30 text-[10px] text-emerald font-bold shadow-glowEmerald" title={task.agent}>
              {task.agent.substring(0, 1)}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

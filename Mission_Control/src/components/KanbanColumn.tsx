import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Card } from './KanbanCard';
import type { Task } from '../shared/types';

interface ColumnProps {
  id: string;
  title: string;
  tasks: Task[];
}

export const Column: React.FC<ColumnProps> = ({ id, title, tasks }) => {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: {
      type: 'Column',
    },
  });

  return (
    <div className={`flex flex-col flex-shrink-0 w-80 glass-panel p-3 h-full overflow-hidden transition-all duration-500 ${isOver ? 'shadow-glow border-primary/50 bg-primary/5' : ''}`}>
      <div className="flex items-center justify-between mb-4 px-2">
        <h3 className={`font-semibold transition-colors ${isOver ? 'text-primary' : 'text-white'}`}>{title}</h3>
        <span className="text-xs font-medium bg-surfaceHover px-2 py-1 rounded-full text-textMuted">
          {tasks.length}
        </span>
      </div>
      <div 
        ref={setNodeRef} 
        className="flex-1 flex flex-col gap-3 overflow-y-auto min-h-[150px] p-1"
      >
        <SortableContext id={id} items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <Card key={task.id} task={task} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};

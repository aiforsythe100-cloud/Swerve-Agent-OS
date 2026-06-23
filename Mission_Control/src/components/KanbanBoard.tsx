import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MoreHorizontal, Calendar, MessageSquare } from 'lucide-react';

interface Task {
  id: string;
  content: string;
  agent: string;
  agentColor: string;
}

interface ColumnData {
  id: string;
  title: string;
  tasks: Task[];
}

const initialData: ColumnData[] = [
  {
    id: 'column-1',
    title: 'Keyword Backlog',
    tasks: [
      { id: 'seo-101', content: 'Extract "AI Agent OS" Ahrefs keywords', agent: 'Trend Fetcher', agentColor: 'bg-amber-500' },
      { id: 'seo-102', content: 'Scrape competitor sitemaps (Devin, AutoGPT)', agent: 'Trend Fetcher', agentColor: 'bg-amber-500' },
      { id: 'seo-103', content: 'Seed keyword: "How to build Programmatic SEO OS"', agent: 'Trend Fetcher', agentColor: 'bg-amber-500' },
    ],
  },
  {
    id: 'column-2',
    title: 'Scraping & Drafting',
    tasks: [
      { id: 'seo-104', content: 'Draft "Why Swerve OS is the ultimate n8n alternative"', agent: 'Content Generator', agentColor: 'bg-blue-500' },
      { id: 'seo-105', content: 'Generate Swerve UI architecture diagrams in Leonardo', agent: 'Visual Illustrator', agentColor: 'bg-purple-500' },
    ],
  },
  {
    id: 'column-3',
    title: 'Awaiting Review',
    tasks: [
      { id: 'seo-106', content: 'Review H2 tags for "Swerve OS WebGPU guide"', agent: 'Content Generator', agentColor: 'bg-blue-500' },
    ],
  },
  {
    id: 'column-4',
    title: 'Publishing (n8n)',
    tasks: [
      { id: 'seo-107', content: 'Post "Swerve OS 1.0 Release Notes" to WordPress', agent: 'Publisher Node', agentColor: 'bg-emerald-500' },
    ],
  },
  {
    id: 'column-5',
    title: 'Live / Indexing',
    tasks: [
      { id: 'seo-108', content: 'Ping Google Indexing API for Swerve OS landing page', agent: 'Publisher Node', agentColor: 'bg-emerald-500' },
    ],
  },
];

export default function KanbanBoard() {
  const [columns, setColumns] = useState<ColumnData[]>(initialData);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);

  useEffect(() => {
    // Connect to the Express server WebSocket
    const ws = new WebSocket('ws://localhost:4000');
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'SEO_PIPELINE_UPDATE') {
          const payload = data.payload;
          
          setColumns(prevColumns => {
            const newCols = [...prevColumns];
            const targetColIndex = newCols.findIndex(c => c.title === payload.status);
            
            if (targetColIndex !== -1) {
              const taskExists = newCols[targetColIndex].tasks.some(t => t.id === payload.id);
              if (!taskExists) {
                let newAgentColor = 'bg-emerald-500';
                if (payload.type === 'dev') newAgentColor = 'bg-cyan-500';
                else if (payload.agent === 'Trend Fetcher') newAgentColor = 'bg-amber-500';
                
                newCols[targetColIndex].tasks.push({
                  id: payload.id,
                  content: payload.content,
                  agent: payload.agent,
                  agentColor: newAgentColor
                });
              }
            }
            return newCols;
          });
        } else if (data.type === 'TRIAGE_ALERT') {
          const payload = data.payload;
          
          setColumns(prevColumns => {
            const newCols = [...prevColumns];
            const targetColIndex = newCols.findIndex(c => c.title === payload.status);
            
            if (targetColIndex !== -1) {
              const taskExists = newCols[targetColIndex].tasks.some(t => t.id === payload.id);
              if (!taskExists) {
                newCols[targetColIndex].tasks.push({
                  id: payload.id,
                  content: payload.content,
                  agent: payload.agent,
                  agentColor: 'bg-rose-500' // Emergency Triage Task
                });
              }
            }
            return newCols;
          });
        }
      } catch (err) {
        console.error('WebSocket parse error:', err);
      }
    };

    return () => {
      // In React Strict Mode, the component unmounts immediately before the WS connects.
      // Closing it during CONNECTING state throws a noisy but harmless browser console error.
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      } else {
        ws.onopen = () => ws.close();
      }
    };
  }, []);

  const handleDragStart = (task: Task) => {
    setDraggedTask(task);
  };

  const handleDrop = (columnId: string) => {
    if (!draggedTask) return;

    let sourceColumnIndex = -1;
    let sourceTaskIndex = -1;

    columns.forEach((col, cIndex) => {
      const tIndex = col.tasks.findIndex(t => t.id === draggedTask.id);
      if (tIndex !== -1) {
        sourceColumnIndex = cIndex;
        sourceTaskIndex = tIndex;
      }
    });

    if (sourceColumnIndex === -1) return;

    const destColumnIndex = columns.findIndex(col => col.id === columnId);
    if (sourceColumnIndex === destColumnIndex) return;

    const newColumns = [...columns];
    const sourceTasks = [...newColumns[sourceColumnIndex].tasks];
    const [removed] = sourceTasks.splice(sourceTaskIndex, 1);
    
    const destTasks = [...newColumns[destColumnIndex].tasks];
    destTasks.push(removed);

    newColumns[sourceColumnIndex] = { ...newColumns[sourceColumnIndex], tasks: sourceTasks };
    newColumns[destColumnIndex] = { ...newColumns[destColumnIndex], tasks: destTasks };

    setColumns(newColumns);
    setDraggedTask(null);
  };

  return (
     <div className="flex flex-col h-full p-8 overflow-hidden relative z-10">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-zinc-100">Kanban Orchestration</h1>
        <p className="text-zinc-500 text-sm mt-1">Tactile spring-driven orchestration.</p>
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="flex h-full items-start space-x-6 pb-4">
          {columns.map((column) => (
            <motion.div 
              key={column.id} 
              layout
              className="flex flex-col flex-shrink-0 w-80 max-h-full bg-zinc-900/80 backdrop-blur-md rounded-xl border border-zinc-800"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(column.id)}
            >
              <div className="p-4 flex items-center justify-between border-b border-zinc-800/50">
                <h2 className="font-medium text-zinc-200">{column.title}</h2>
                <span className="text-xs font-mono text-zinc-500 bg-zinc-800/50 px-2 py-0.5 rounded-full">{column.tasks.length}</span>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[150px]">
                {column.tasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    layoutId={task.id}
                    draggable
                    onDragStart={() => handleDragStart(task)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                    className="bg-zinc-900 p-4 rounded-lg border border-zinc-800 shadow-sm cursor-grab active:cursor-grabbing hover:border-zinc-700 relative z-20"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-xs font-mono text-zinc-500">{task.id}</span>
                      <MoreHorizontal className="w-4 h-4 text-zinc-600 hover:text-zinc-400 cursor-pointer" />
                    </div>
                    <p className="text-sm text-zinc-200 mb-4">{task.content}</p>
                    
                    <div className="flex items-center justify-between pt-3 border-t border-zinc-800/50">
                      <div className="flex items-center text-xs text-zinc-400">
                        <div className={`w-2 h-2 rounded-full ${task.agentColor} mr-2`}></div>
                        {task.agent}
                      </div>
                      <div className="flex space-x-2 text-zinc-500">
                        <MessageSquare className="w-3.5 h-3.5" />
                        <Calendar className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

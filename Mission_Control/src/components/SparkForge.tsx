import React, { useState } from 'react';
import { Sparkles, Send, Bot, Plus } from 'lucide-react';

export default function SparkForge() {
  const [inputText, setInputText] = useState('');
  const [brainstormLogs, setBrainstormLogs] = useState<string[]>([]);
  const [stagedIdeas, setStagedIdeas] = useState([
    { id: 1, title: 'Dynamic Toll Cost Calculator', status: 'Pending Approval' }
  ]);

  const handleAnalyze = () => {
    if (!inputText.trim()) return;
    setBrainstormLogs(prev => [...prev, `> Analyzing concept: ${inputText}...`, '> Model indicates high feasibility. Generated draft architecture.']);
    setStagedIdeas(prev => [...prev, { id: Date.now(), title: inputText, status: 'Newly Generated' }]);
    setInputText('');
  };

  const handlePushToKanban = (id: number) => {
    setStagedIdeas(prev => prev.filter(idea => idea.id !== id));
    // In a real app, this would add the item to the Kanban store/context
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 p-8 overflow-hidden">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-zinc-100">Content Forge (Topical Clustering)</h1>
        <p className="text-zinc-500 text-sm mt-1">Brainstorm with agents and drop new keyword clusters directly into the scraping pipeline.</p>
      </div>

      <div className="flex gap-6 h-full">
        {/* Agent Brainstorming Input Area */}
        <div className="flex-1 flex flex-col bg-zinc-900 rounded-xl border border-zinc-800 p-6">
          <h2 className="text-lg font-medium text-zinc-200 mb-4 flex items-center">
            <Bot className="w-5 h-5 mr-2 text-emerald-400" />
            Agent Brainstorming
          </h2>
          
          <div className="flex-1 bg-zinc-950 rounded-lg border border-zinc-800 p-4 mb-4 text-zinc-400 font-mono text-sm flex flex-col gap-2 overflow-y-auto">
            <p className="text-emerald-500/70">{'>'} System ready for new topical seed keywords...</p>
            {brainstormLogs.map((log, i) => (
              <p key={i} className="text-zinc-300">{log}</p>
            ))}
          </div>
          
          <div className="flex gap-3">
            <input 
              type="text" 
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAnalyze()}
              placeholder="Enter seed keyword (e.g., 'Agent OS architecture')..." 
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-zinc-100 focus:outline-none focus:border-emerald-500 transition-colors" 
            />
            <button onClick={handleAnalyze} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg flex items-center transition-colors shadow-lg shadow-emerald-900/20">
              <Send className="w-4 h-4 mr-2" />
              Generate Map
            </button>
          </div>
        </div>

        {/* Pipeline Staging Area */}
        <div className="w-80 bg-zinc-900 rounded-xl border border-zinc-800 p-6 flex flex-col">
          <h2 className="text-lg font-medium text-zinc-200 mb-4">Pipeline Staging</h2>
          
          <div className="flex-1 space-y-3 overflow-y-auto">
            {stagedIdeas.length === 0 && <p className="text-zinc-500 text-sm">No clusters staged.</p>}
            {stagedIdeas.map(idea => (
              <div key={idea.id} className="bg-zinc-800/50 border border-zinc-700 p-4 rounded-lg">
                <p className="text-sm text-zinc-200">{idea.title}</p>
                <p className="text-xs text-zinc-500 mt-2 flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-2"></span>
                  {idea.status}
                </p>
                <button onClick={() => handlePushToKanban(idea.id)} className="w-full mt-4 bg-zinc-700 hover:bg-zinc-600 text-zinc-200 px-3 py-2 rounded text-sm flex items-center justify-center transition-colors">
                  <Plus className="w-4 h-4 mr-1" /> Push to Scraper Queue
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

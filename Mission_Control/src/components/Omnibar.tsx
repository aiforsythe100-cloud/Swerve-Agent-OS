import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal } from 'lucide-react';

export const Omnibar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    try {
      if (input.startsWith('/dev ')) {
        const task = input.replace('/dev ', '');
        await fetch('http://localhost:4000/api/webhook/n8n', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            keyword: `[DEV TASK] ${task}`, 
            status: 'Keyword Backlog', // Drops into the Kanban backlog
            agent: 'Lead Architect',
            type: 'dev'
          }),
        });
      } else {
        await fetch('http://localhost:4000/api/fetch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ seedKeyword: input.replace('/seo ', '') }),
        });
      }
      setInput('');
      setIsOpen(false);
    } catch (err) {
      console.error('Failed to dispatch intent', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed top-6 right-8 z-40 hidden md:flex items-center gap-2 text-sm text-textMuted bg-surfaceHover px-3 py-1.5 rounded-full border border-border shadow-sm">
        <span>Omnibar</span>
        <kbd className="font-mono bg-surface px-1.5 rounded text-xs">⌘K</kbd>
      </div>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsOpen(false)}
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
              className="relative w-full max-w-2xl bg-surface border border-border rounded-2xl shadow-glass overflow-hidden"
            >
              <form onSubmit={handleSubmit} className="flex items-center px-4 py-4 border-b border-border">
                <Terminal className="text-primary mr-3" size={24} />
                <input
                  autoFocus
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Swarm: '/seo [keyword]' or '/dev [feature request]'"
                  className="flex-1 bg-transparent border-none outline-none text-xl text-white placeholder-textMuted"
                  disabled={loading}
                />
                {loading && (
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin ml-3" />
                )}
              </form>
              <div className="p-4 bg-background text-sm text-textMuted flex gap-6">
                <div className="flex items-center gap-1">
                  <kbd className="bg-surfaceHover px-1.5 rounded font-mono text-xs text-white">↵</kbd>
                  <span>to dispatch intent</span>
                </div>
                <div className="flex items-center gap-1">
                  <kbd className="bg-surfaceHover px-1.5 rounded font-mono text-xs text-white">ESC</kbd>
                  <span>to close</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

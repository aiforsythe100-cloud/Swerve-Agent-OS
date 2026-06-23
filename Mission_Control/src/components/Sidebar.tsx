import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, KanbanSquare, Users, Database, Settings } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'kanban', label: 'SEO Pipeline', icon: KanbanSquare },
    { id: 'swarm', label: 'Agent Swarm', icon: Users },
    { id: 'memory', label: 'Keyword Galaxy', icon: Database },
  ];

  return (
    <motion.aside 
      initial={{ x: -250 }}
      animate={{ x: 0 }}
      className="w-64 h-screen bg-surface backdrop-blur-glass border-r border-border flex flex-col p-4 z-10 shadow-glass"
    >
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center shadow-glow">
          <span className="text-white font-bold text-lg">S</span>
        </div>
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-400">
          Swerve OS
        </h1>
      </div>

      <nav className="flex-1 space-y-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 relative group ${
                isActive ? 'text-white' : 'text-textMuted hover:text-white'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute inset-0 bg-primary/20 rounded-xl border border-primary/30"
                  initial={false}
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}
              <Icon size={20} className="relative z-10" />
              <span className="font-medium relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-border">
        <button className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-textMuted hover:text-white hover:bg-surfaceHover transition-all">
          <Settings size={20} />
          <span className="font-medium">Settings</span>
        </button>
      </div>
    </motion.aside>
  );
};

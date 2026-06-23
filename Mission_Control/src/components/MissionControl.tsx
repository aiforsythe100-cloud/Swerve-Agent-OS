import React, { useState, useRef } from 'react';
import { 
  Terminal, Database, Network, Sparkles, LayoutDashboard, 
  KanbanSquare, Activity, Truck, Flame, Cpu, Waves, Shield, Map
} from 'lucide-react';

import KanbanBoard from './KanbanBoard';
import AgentSwarm from './AgentSwarm';
import MemoryGalaxy from './MemoryGalaxy';
import SparkForge from './SparkForge';
import BackgroundSwarm from './BackgroundSwarm';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import { createXRStore, XRButton, XR } from '@react-three/xr';
import * as THREE from 'three';
import { useSpring } from '../hooks/useSpring';

import GlobalHeatmap from './GlobalHeatmap';

const xrStore = createXRStore({ emulate: true });

const DraggableCard = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => {
  const { ref, setTarget, jumpTo } = useSpring({ stiffness: 200, damping: 20, mass: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const handlePointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    jumpTo({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    setIsDragging(false);
    setTarget({ x: 0, y: 0 }); // Snap back
  };

  return (
    <div 
      ref={ref}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative cursor-grab active:cursor-grabbing transition-shadow ${isDragging ? 'z-50 shadow-[0_0_30px_rgba(16,185,129,0.3)] scale-[1.02]' : 'z-10'} ${className}`}
    >
      {children}
    </div>
  );
};

function OrbitalAgents({ agents, setActiveAgent, warMode, themeAccent }: any) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (groupRef.current) groupRef.current.rotation.z = state.clock.elapsedTime * 0.5;
  });
  return (
    <group ref={groupRef}>
      {agents.map((agent: any, i: number) => {
        const angle = (i / agents.length) * Math.PI * 2;
        const radius = 3;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        return (
          <group key={agent.id} position={[x, y, 0]} rotation={[0, 0, -angle]}>
            <mesh onClick={() => setActiveAgent(agent)} className="cursor-pointer">
              <sphereGeometry args={[0.4, 32, 32]} />
              <meshStandardMaterial 
                color={agent.type === 'purple' ? '#a855f7' : agent.type === 'blue' ? '#3b82f6' : agent.type === 'amber' ? '#f59e0b' : '#10b981'} 
                emissive={agent.type === 'purple' ? '#a855f7' : agent.type === 'blue' ? '#3b82f6' : agent.type === 'amber' ? '#f59e0b' : '#10b981'}
                emissiveIntensity={2} toneMapped={false}
              />
            </mesh>
            <Html distanceFactor={15} center>
              <div className="bg-zinc-900/80 backdrop-blur-md px-3 py-1 rounded-full border border-zinc-700/50 text-xs font-mono text-zinc-100 shadow-xl whitespace-nowrap pointer-events-none">
                {agent.name}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

export default function MissionControl() {
  const [activeView, setActiveView] = useState('dashboard');
  const [warMode, setWarMode] = useState(false);
  const [activeAgent, setActiveAgent] = useState<any>(null);
  const [activeSurface, setActiveSurface] = useState<string | null>(null);

  const [workflows, setWorkflows] = useState([
    { id: 1, title: 'Extract Competitor Sitemap (Ahrefs)', agent: 'Trend Fetcher', agentColor: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]', status: 'Backlog', type: 'amber' },
    { id: 2, title: 'Draft "Best AI Tools 2026" Guide', agent: 'Content Generator', agentColor: 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]', status: 'Drafting', type: 'blue' },
    { id: 3, title: 'Auto-publish to WordPress', agent: 'Publisher Node', agentColor: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]', status: 'Review', type: 'emerald' },
  ]);

  const handleAction = (id: number, action: string) => {
    setWorkflows(prev => prev.map(w => {
      if (w.id === id) {
        if (action === 'Approve') return { ...w, status: 'Approved', type: 'emerald' };
        if (action === 'Rollback') return { ...w, status: 'Reverted', type: 'rose' };
        if (action === 'Override') return { ...w, status: 'Manual Override', type: 'zinc' };
      }
      return w;
    }));
  };

  const themeAccent = warMode ? 'text-rose-500' : 'text-emerald-500';
  const themeBorder = warMode ? 'border-rose-500/50 shadow-[0_0_15px_rgba(244,63,94,0.2)]' : 'border-zinc-800';
  const themeBg = warMode ? 'bg-rose-950/20' : 'bg-zinc-900';

  const agents = [
    { id: 'fetcher', name: 'Trend Fetcher', type: 'amber', role: 'Apify Scraper', task: 'Mining Competitor Sitemaps', logs: ['Connecting to Apify...', 'Extracting URL nodes.', 'Found 421 low-competition targets.'] },
    { id: 'content', name: 'Content Generator', type: 'blue', role: 'ChatGPT API', task: 'Drafting Programmatic SEO', logs: ['Generating H2 structure.', 'Injecting LSI keywords.', 'Awaiting review.'] },
    { id: 'illustrator', name: 'Visual Illustrator', type: 'purple', role: 'Leonardo AI', task: 'Generating Hero Images', logs: ['Prompting Leonardo.', 'Upscaling to 4K.', 'Pushing to WP Media.'] },
    { id: 'publisher', name: 'Publisher Node', type: 'emerald', role: 'n8n Workflow', task: 'Distributing Content', logs: ['Listening for Webhook.', 'Formatting Markdown.', 'Pipeline active.'] }
  ];

  const renderContent = () => {
    if (activeView === 'kanban') return <KanbanBoard />;
    if (activeView === 'swarm') return <AgentSwarm />;
    if (activeView === 'memory') return <MemoryGalaxy />;
    if (activeView === 'spark') return <SparkForge />;
    if (activeView === 'heatmap') return <GlobalHeatmap />;
    
    return (
      <div className="p-8 flex flex-col lg:flex-row gap-8 h-full animate-in fade-in duration-500 overflow-y-auto">
        <div className="flex-1 space-y-8">
          {/* PHASE 1: The Reactor Core & Orbit */}
          <DraggableCard className={`relative overflow-hidden rounded-2xl border ${themeBorder} ${themeBg} p-12 flex flex-col items-center justify-center transition-all duration-700 min-h-[400px]`}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.05)_0%,transparent_70%)]"></div>
            
            <h2 className="absolute top-6 left-6 text-xl font-bold text-zinc-100 tracking-tight">Mission Control Reactor</h2>
            
            <div className="relative w-full h-96 rounded-xl overflow-hidden bg-zinc-950/50 mt-4 border border-zinc-800">
              {/* True WebGL/WebGPU 3D Canvas replacement for CSS orbit */}
              <Canvas camera={{ position: [0, 0, 8] }}>
                <XR store={xrStore}>
                  <ambientLight intensity={0.5} />
                  <pointLight position={[10, 10, 10]} intensity={1} color={warMode ? '#f43f5e' : '#10b981'} />
                  
                  {/* Central Core */}
                  <mesh>
                    <sphereGeometry args={[1, 32, 32]} />
                    <meshStandardMaterial color={warMode ? '#f43f5e' : '#10b981'} emissive={warMode ? '#f43f5e' : '#10b981'} emissiveIntensity={2} toneMapped={false} />
                  </mesh>
                  
                  {/* Physical Orbital Agents */}
                  <OrbitalAgents agents={agents} setActiveAgent={setActiveAgent} warMode={warMode} themeAccent={themeAccent} />
                  <OrbitControls enableZoom={false} />
                </XR>
              </Canvas>
            </div>
          </DraggableCard>
        {/* Hero Section: The Animated Core */}
        <div className={`relative overflow-hidden rounded-2xl border ${themeBorder} ${themeBg} p-8 flex items-center justify-between transition-all duration-700`}>
          <div className="z-10">
            <h2 className="text-2xl font-bold text-zinc-100 mb-2 tracking-tight">Swerve OS: Autonomous Fusion Engine</h2>
            <p className="text-zinc-400 flex items-center">
              Current Performance Pulse: <span className={`ml-2 font-mono font-medium animate-pulse ${themeAccent}`}>Dynamic</span>
            </p>
          </div>
          
          <div className="relative flex items-center justify-center w-24 h-24">
            <div className={`absolute inset-0 rounded-full border border-dashed ${warMode ? 'border-rose-500' : 'border-emerald-500'} animate-[spin_4s_linear_infinite]`}></div>
            <div className={`absolute inset-2 rounded-full border border-dashed ${warMode ? 'border-rose-400' : 'border-emerald-400'} animate-[spin_3s_linear_infinite_reverse]`}></div>
            <div className={`w-12 h-12 rounded-full ${warMode ? 'bg-rose-500 shadow-[0_0_30px_rgba(244,63,94,0.6)]' : 'bg-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.6)]'} animate-pulse flex items-center justify-center`}>
              <Cpu className="w-6 h-6 text-zinc-950" />
            </div>
          </div>
        </div>

        {/* Telemetry Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <DraggableCard className={`p-6 rounded-xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-md shadow-lg transition-colors ${warMode ? 'hover:border-rose-500/50' : 'hover:border-emerald-500/50'}`}>
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-zinc-400 font-medium">Publishing & Commits</h3>
              <KanbanSquare className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="flex gap-4">
              <div className="flex flex-col">
                <span className="text-3xl font-bold text-emerald-400 font-mono">142</span>
                <span className="text-xs text-zinc-500 mt-1">Posts</span>
              </div>
              <div className="flex flex-col border-l border-zinc-800 pl-4">
                <span className="text-3xl font-bold text-cyan-400 font-mono">31</span>
                <span className="text-xs text-zinc-500 mt-1">Commits</span>
              </div>
            </div>
          </DraggableCard>
          
          <DraggableCard className={`p-6 rounded-xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-md shadow-lg border-l-4 ${warMode ? 'border-l-rose-500' : 'border-l-emerald-500'}`}>
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-zinc-400 font-medium">Nav-Core Swarm</h3>
              <Network className={`w-5 h-5 ${themeAccent}`} />
            </div>
            <div className="flex items-center space-x-2">
               <Waves className={`w-5 h-5 ${themeAccent} animate-pulse`} />
               <p className="text-3xl font-bold text-zinc-100">Live</p>
            </div>
            <p className="text-sm text-zinc-500 mt-2 font-mono">Asynchronous execution</p>
          </DraggableCard>

          <DraggableCard className={`p-6 rounded-xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-md shadow-lg transition-colors ${warMode ? 'hover:border-rose-500/50' : 'hover:border-emerald-500/50'}`}>
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-zinc-400 font-medium">Memory Vault</h3>
              <Database className="w-5 h-5 text-amber-400" />
            </div>
            <p className="text-3xl font-bold text-zinc-100">842</p>
            <p className="text-sm text-zinc-500 mt-2">Indexed entries</p>
          </DraggableCard>
        </div>

        {/* PHASE 1: Click-to-Inspect Panel */}
        <div className={`w-full lg:w-96 rounded-2xl border ${themeBorder} bg-zinc-900/80 backdrop-blur-md p-6 flex flex-col transition-all duration-300 ${activeAgent ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8 pointer-events-none'}`}>
          {activeAgent && (
            <>
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-zinc-800">
                <div className={`w-12 h-12 rounded-xl bg-${activeAgent.type}-500/20 border border-${activeAgent.type}-500 flex items-center justify-center shadow-[0_0_15px_rgba(0,0,0,0.5)]`}>
                  <Shield className={`w-6 h-6 text-${activeAgent.type}-400`} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-zinc-100">{activeAgent.name}</h3>
                  <p className={`text-xs font-mono text-${activeAgent.type}-400 uppercase tracking-wider`}>{activeAgent.role}</p>
                </div>
              </div>

              <div className="space-y-6 flex-1">
                <div>
                  <p className="text-sm text-zinc-500 mb-1">Current Task Execution</p>
                  <div className="bg-zinc-950 rounded-lg p-3 border border-zinc-800 flex items-center gap-3">
                    <Activity className={`w-4 h-4 text-${activeAgent.type}-500 animate-pulse`} />
                    <span className="text-sm font-medium text-zinc-200">{activeAgent.task}</span>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-zinc-500 mb-2">Infinite Context Memory Vault</p>
                  <div className="bg-zinc-950 rounded-lg p-4 border border-zinc-800 font-mono text-xs text-zinc-400 space-y-2 h-48 overflow-y-auto">
                    {activeAgent.logs.map((log: string, i: number) => (
                      <p key={i} className="border-l-2 border-zinc-700 pl-2">
                        <span className={`text-${activeAgent.type}-500 mr-2`}>{'>'}</span>
                        {log}
                      </p>
                    ))}
                    <p className="border-l-2 border-emerald-500 pl-2 text-emerald-400 animate-pulse">
                      <span className="mr-2">{'>'}</span>Awaiting delegation...
                    </p>
                  </div>
                </div>
              </div>
              
              <button onClick={() => setActiveAgent(null)} className="mt-6 w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-sm font-medium transition-colors border border-zinc-700">
                Close Inspection
              </button>
            </>
          )}
        </div>
      </div>
      
      {/* Julian Goldie OS Pattern: Production Surfaces */}
      {/* PHASE 2: SPATIAL WEBXR INTEGRATION (Solar-Tier) */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-zinc-300 flex items-center pt-2">
          <Sparkles className="w-5 h-5 mr-2 text-zinc-400" />
          Spatial Production Surfaces (WebXR)
        </h2>
        
        <div className="relative w-full h-64 mt-4 bg-zinc-950 rounded-xl border border-zinc-800 overflow-hidden shadow-inner flex items-center justify-center">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIi8+PC9zdmc+')] opacity-50 pointer-events-none"></div>
          
          <div className="z-10 text-center space-y-4">
             <p className="text-zinc-500 font-mono text-sm">WebXR Spatial Computing Environment Ready</p>
             <button 
               className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold rounded-lg shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all flex items-center mx-auto"
               onClick={() => xrStore.enterVR()}
             >
               Enter Immersive Spatial Mode
             </button>
             <p className="text-xs text-zinc-600 max-w-md mx-auto">
               Utilizes native @react-three/xr bindings. 6DoF hand-tracking maps clusters directly to LCP Baumgarte stabilization vectors for jitter-free physical grabbing.
             </p>
          </div>
        </div>
      </div>

        {/* Live Workload with Human-in-the-Loop */}
        <h2 className="text-lg font-semibold text-zinc-300 flex items-center pt-4">
          <Truck className="w-5 h-5 mr-2 text-zinc-400" />
          Autonomous Workflow Oversight
        </h2>
        <div className="bg-zinc-900/50 backdrop-blur-md rounded-xl border border-zinc-800 overflow-hidden shadow-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-800/30 border-b border-zinc-800 text-sm font-medium text-zinc-400">
                <th className="px-6 py-4">Task Delegation</th>
                <th className="px-6 py-4">Assigned Sub-Agent</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Human-in-the-Loop</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-zinc-800/50">
              {workflows.map(workflow => (
                <tr key={workflow.id} className="hover:bg-zinc-800/40 transition-colors group">
                  <td className="px-6 py-4 font-medium text-zinc-200">{workflow.title}</td>
                  <td className="px-6 py-4 text-zinc-400 flex items-center">
                    <div className={`w-2 h-2 rounded-full mr-2 ${workflow.agentColor}`}></div>
                    {workflow.agent}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 text-xs rounded-md border bg-${workflow.type}-500/10 text-${workflow.type}-400 border-${workflow.type}-500/20`}>
                      {workflow.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    {workflow.status === 'Building' || workflow.status === 'Review' ? (
                      <>
                        <button onClick={() => handleAction(workflow.id, 'Approve')} className="px-3 py-1 text-xs rounded border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100">Approve</button>
                        <button onClick={() => handleAction(workflow.id, 'Rollback')} className="px-3 py-1 text-xs rounded border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100">Rollback</button>
                      </>
                    ) : workflow.status === 'Triage' ? (
                      <button onClick={() => handleAction(workflow.id, 'Override')} className="px-3 py-1 text-xs rounded border border-zinc-600 text-zinc-400 hover:bg-zinc-800 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100">Override</button>
                    ) : (
                      <span className="text-zinc-500 text-xs italic opacity-0 group-hover:opacity-100">Locked</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen w-full bg-zinc-950 text-zinc-100 font-sans overflow-hidden selection:bg-emerald-500/30 relative">
      <BackgroundSwarm />
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-zinc-900/80 backdrop-blur-xl border-r border-zinc-800 flex flex-col z-20">
        <div className="h-16 flex items-center justify-between px-6 border-b border-zinc-800">
          <div className="flex items-center">
            <div className={`w-3 h-3 rounded-full mr-3 animate-pulse ${warMode ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]' : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]'}`}></div>
            <span className="font-bold text-lg tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-zinc-100 to-zinc-400">Swerve OS</span>
          </div>
        </div>
        
        <nav className="flex-1 py-6 px-4 space-y-2">
          <button onClick={() => setActiveView('dashboard')} className={`w-full flex items-center px-3 py-2.5 rounded-lg transition-all ${activeView === 'dashboard' ? `bg-zinc-800 ${themeAccent} shadow-md` : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'}`}>
            <LayoutDashboard className="w-5 h-5 mr-3" />
            <span className="font-medium">Mission Control</span>
          </button>
          <button onClick={() => setActiveView('spark')} className={`w-full flex items-center px-3 py-2.5 rounded-lg transition-all ${activeView === 'spark' ? `bg-zinc-800 ${themeAccent} shadow-md` : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'}`}>
            <Sparkles className="w-5 h-5 mr-3" />
            <span className="font-medium">Spark Forge</span>
          </button>
          <button onClick={() => setActiveView('kanban')} className={`w-full flex items-center px-3 py-2.5 rounded-lg transition-all ${activeView === 'kanban' ? `bg-zinc-800 ${themeAccent} shadow-md` : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'}`}>
            <KanbanSquare className="w-5 h-5 mr-3" />
            <span className="font-medium">Kanban Orchestration</span>
          </button>
          <button onClick={() => setActiveView('swarm')} className={`w-full flex items-center px-3 py-2.5 rounded-lg transition-all ${activeView === 'swarm' ? `bg-zinc-800 ${themeAccent} shadow-md` : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'}`}>
            <Network className="w-5 h-5 mr-3" />
            <span className="font-medium">Agent Swarm</span>
          </button>
          <button onClick={() => setActiveView('memory')} className={`w-full flex items-center px-3 py-2.5 rounded-lg transition-all ${activeView === 'memory' ? `bg-zinc-800 ${themeAccent} shadow-md` : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'}`}>
            <Database className="w-5 h-5 mr-3" />
            <span className="font-medium">Memory Galaxy</span>
          </button>
          <button onClick={() => setActiveView('heatmap')} className={`w-full flex items-center px-3 py-2.5 rounded-lg transition-all ${activeView === 'heatmap' ? `bg-zinc-800 ${themeAccent} shadow-md` : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'}`}>
            <Map className="w-5 h-5 mr-3" />
            <span className="font-medium">Global Heatmap</span>
          </button>
        </nav>

        <div className="p-4 border-t border-zinc-800">
          <div className="flex items-center justify-between px-3 py-2 text-sm text-zinc-500">
            <div className="flex items-center">
               <Terminal className="w-4 h-4 mr-2" />
               <span>v2.0.4-stable</span>
            </div>
            <button 
              onClick={() => setWarMode(!warMode)}
              className={`p-1.5 rounded-md transition-colors ${warMode ? 'bg-rose-500/20 text-rose-500' : 'hover:bg-zinc-800 text-zinc-400'}`}
              title="Toggle War Mode"
            >
              <Flame className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Command Deck */}
      <main className="flex-1 flex flex-col h-full relative">
        <header className="h-16 flex items-center justify-between px-8 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl sticky top-0 z-10">
          <h1 className="text-xl font-semibold tracking-tight text-zinc-200">System Telemetry</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-zinc-400">Active Hive: <span className={`font-mono font-medium ${themeAccent}`}>4 Sub-Agents</span></span>
            <div className={`h-8 w-8 rounded-md flex items-center justify-center border transition-colors ${warMode ? 'bg-rose-950/30 border-rose-500/50' : 'bg-zinc-900 border-zinc-700'}`}>
              <Activity className={`w-4 h-4 ${warMode ? 'text-rose-400 animate-pulse' : 'text-zinc-300'}`} />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto overflow-x-hidden relative">
           {/* Abstract Background Glow */}
           <div className={`absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full blur-[120px] opacity-20 pointer-events-none transition-colors duration-1000 ${warMode ? 'bg-rose-600' : 'bg-emerald-600'}`}></div>
           <div className="relative z-10 h-full">
             {renderContent()}
           </div>
        </div>
      </main>
    </div>
  );
}

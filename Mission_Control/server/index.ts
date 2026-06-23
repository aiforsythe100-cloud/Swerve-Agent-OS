import express, { Request, Response } from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path, { dirname } from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer } from 'http';
import { spawn } from 'child_process';
import chokidar from 'chokidar';

import type { WsMessage, DeploymentHook, AgentTriagePayload } from '../src/shared/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Strict TypeScript Interfaces
interface ResearchPayload {
  query: string;
}

const app = express();
const PORT = process.env.PORT || 4000;
const VAULT_PATH = path.resolve(__dirname, '../../Obsidian_Vault');

app.use(cors());
app.use(express.json());

const server = createServer(app);
const wss = new WebSocketServer({ server });

interface ExtWebSocket extends WebSocket {
  isAlive: boolean;
}

const clients = new Set<ExtWebSocket>();
wss.on('connection', (ws: ExtWebSocket, req) => {
  console.log(`[WebSocket] Client connected from ${req.socket.remoteAddress}`);
  ws.isAlive = true;
  clients.add(ws);
  
  ws.on('pong', () => {
    ws.isAlive = true;
  });

  ws.on('close', () => {
    console.log('[WebSocket] Client disconnected');
    clients.delete(ws);
  });
  
  ws.on('error', (err) => {
    console.error('[WebSocket] Connection Error:', err);
  });

  let lastTriageTime = 0;
  const telemetryCache = new Map<string, any>();

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());
      
      if (data.type === 'TELEMETRY_STREAM') {
        const incomingAgents = data.payload;
        
        // Merge incoming agents into the centralized cache
        incomingAgents.forEach((agent: any) => {
          telemetryCache.set(agent.id, agent);
        });
        
        // Convert map back to array for the frontend
        const allAgents = Array.from(telemetryCache.values());
        
        // Broadcast telemetry to clients that need it (GlobalHeatmap)
        broadcast({
          type: 'TELEMETRY_UPDATE',
          payload: allAgents
        });

        // Triage check for hazards
        const now = Date.now();
        if (now - lastTriageTime > 10000) { // Throttle triage to once every 10s max
          const hazardAgent = allAgents.find((a: any) => a.hazard !== 'none');
          if (hazardAgent) {
            lastTriageTime = now;
            console.log(`[Nav-Core] Triage Alert triggered by hazard: ${hazardAgent.hazard}`);
            broadcast({
              type: 'TRIAGE_ALERT',
              payload: {
                id: `tri_${Date.now()}`,
                hazard: hazardAgent.hazard,
                lat: hazardAgent.lat,
                lng: hazardAgent.lng,
                content: `Emergency Reroute: Zone 4 ${hazardAgent.hazard.replace('_', ' ')}`,
                status: 'Keyword Backlog', // Drops into first Kanban column
                agent: 'Lead Architect',
                type: 'dev'
              }
            });
          }
        }
      }
    } catch (e) {
      // Ignore parse errors from non-json messages
    }
  });
});

setInterval(() => {
  wss.clients.forEach((ws) => {
    const extWs = ws as ExtWebSocket;
    if (extWs.isAlive === false) return extWs.terminate();
    extWs.isAlive = false;
    extWs.ping();
  });
}, 30000);

const broadcast = (data: WsMessage) => {
  const payload = JSON.stringify(data);
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
};

const watcher = chokidar.watch(VAULT_PATH, {
  ignored: /(^|[/\\])\../,
  persistent: true,
  ignoreInitial: true,
});

watcher.on('add', async (filePath) => {
  if (!filePath.endsWith('.md')) return;
  try {
    const filename = path.basename(filePath);
    
    // Distinguish between Market Intelligence and general files
    if (filePath.includes('Market_Intelligence')) {
      broadcast({
        type: 'NEW_INTELLIGENCE',
        payload: {
          id: `res_${Date.now()}`,
          content: `Market Intelligence: ${filename.replace('.md', '')}`,
          status: 'Idea Pipeline',
          agent: 'ResearchAgent',
          tags: ['Intelligence', 'Market Data'],
          source: `Obsidian_Vault/Market_Intelligence/${filename}`
        }
      });
    } else {
      broadcast({
        type: 'VAULT_FILE_ADDED',
        payload: {
          id: `t_${Date.now()}`,
          content: `Scrape Report: ${filename}`,
          status: 'Idea Pipeline',
          agent: 'ScrapeAgent',
          tags: ['Scraped', 'Research']
        }
      });
    }
  } catch (error) {
    console.error(`Error reading new file ${filePath}:`, error);
  }
});

app.get('/api/memory', async (req, res) => {
  try {
    try {
      await fs.access(VAULT_PATH);
    } catch {
      await fs.mkdir(VAULT_PATH, { recursive: true });
    }
    const getMdFiles = async (dir: string): Promise<{name: string, content: string, tags: string[], links: string[]}[]> => {
      let results: {name: string, content: string, tags: string[], links: string[]}[] = [];
      try {
        const list = await fs.readdir(dir, { withFileTypes: true });
        for (const dirent of list) {
          const resPath = path.join(dir, dirent.name);
          if (dirent.isDirectory()) {
            results = results.concat(await getMdFiles(resPath));
          } else if (dirent.isFile() && dirent.name.endsWith('.md')) {
            const content = await fs.readFile(resPath, 'utf-8');
            const tags = Array.from(content.matchAll(/#([a-zA-Z0-9_]+)/g)).map(m => m[1]);
            const links = Array.from(content.matchAll(/\[\[(.*?)\]\]/g)).map(m => m[1].split('|')[0]);
            results.push({ 
              name: dirent.name.replace('.md', ''), 
              content: content.slice(0, 150) + (content.length > 150 ? '...' : ''),
              tags: [...new Set(tags)],
              links: [...new Set(links)]
            });
          }
        }
      } catch {
        // Ignore if dir doesn't exist
      }
      return results;
    };
    
    const memoryData = await getMdFiles(VAULT_PATH);
    res.json({ files: memoryData });
  } catch (error) {
    console.error('Error reading memory vault:', error);
    res.status(500).json({ error: 'Failed to read memory vault' });
  }
});

app.post('/api/intent', (req, res) => {
  const { intent } = req.body;
  if (!intent) return res.status(400).json({ error: 'Intent required' });

  const scriptPath = path.resolve(__dirname, 'scraper.py');
  const pythonProcess = spawn('python3', [scriptPath, intent]);

  let stderrData = '';
  pythonProcess.stderr.on('data', (data) => stderrData += data.toString());

  pythonProcess.on('close', (code) => {
    if (code !== 0) {
      broadcast({
        type: 'WORKER_FAILED',
        payload: {
          id: `err_${Date.now()}`,
          content: `Failed intent: "${intent}"`,
          status: 'Agent Triage',
          agent: 'System',
          tags: ['Error', 'Triage Required']
        }
      });
    }
  });

  res.json({ message: 'Intent dispatched to Python worker pool.' });
});

app.post('/api/research', (req: Request<unknown, unknown, ResearchPayload>, res: Response) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: 'Query required' });

  const scriptPath = path.resolve(__dirname, 'research_worker.py');
  const pythonProcess = spawn('python3', [scriptPath, query]);

  pythonProcess.on('close', (code) => {
    if (code !== 0) {
      broadcast({
        type: 'WORKER_FAILED',
        payload: {
          id: `err_${Date.now()}`,
          content: `Research Failed: "${query}"`,
          status: 'Agent Triage',
          agent: 'System',
          tags: ['Error', 'Triage Required']
        }
      });
    }
  });

  res.json({ message: 'Research worker deployed.' });
});

app.post('/api/webhook/n8n', (req: Request, res: Response) => {
  const { keyword, url, status } = req.body;
  
  console.log(`[n8n Webhook] Received status for keyword: ${keyword} -> ${status}`);

  if (status === 'published') {
    broadcast({
      type: 'SEO_PIPELINE_UPDATE',
      payload: {
        id: `seo_${Date.now()}`,
        content: `Published: ${keyword}`,
        status: 'Live / Indexing',
        agent: 'Publisher Node',
        tags: ['Published', 'n8n']
      }
    });
  }

  res.json({ message: 'Webhook received successfully', received: true });
});

app.post('/api/fetch', (req: Request, res: Response) => {
  const { seedKeyword } = req.body;
  if (!seedKeyword) return res.status(400).json({ error: 'Seed keyword required for Apify' });

  console.log(`[Apify Integration] Dispatching scraping job for seed keyword: ${seedKeyword}`);

  // Simulate an Apify scraping delay
  setTimeout(() => {
    broadcast({
      type: 'SEO_PIPELINE_UPDATE',
      payload: {
        id: `seo_api_${Date.now()}`,
        content: `Extracted LSI variants for: ${seedKeyword}`,
        status: 'Keyword Backlog',
        agent: 'Trend Fetcher',
        tags: ['Scraped', 'Apify']
      }
    });
  }, 2500);

  res.json({ message: 'Apify job deployed. Results will stream via WebSocket.' });
});

app.post('/api/agent-triage', async (req: Request<unknown, unknown, AgentTriagePayload>, res: Response) => {
  const { task } = req.body;
  if (!task || !task.id) return res.status(400).json({ error: 'Task required' });

  let workerType = 'GeneralWorker';
  if (task.tags?.includes('Review')) workerType = 'CriticAgent';
  if (task.tags?.includes('Research')) workerType = 'ResearchAgent';

  console.log(`[Agent Swarm] Spawning ${workerType} for task ${task.id}...`);

  try {
    try {
      await fs.access(VAULT_PATH);
    } catch {
      await fs.mkdir(VAULT_PATH, { recursive: true });
    }
    // Write initial stub to vault
    const reportPath = path.join(VAULT_PATH, `TriageReport_${task.id}.md`);
    await fs.writeFile(reportPath, `# Triage Report: ${task.id}\nWorker: ${workerType}\nStatus: Initializing...`);

    // Simulate worker execution then writing final report
    setTimeout(async () => {
      await fs.writeFile(reportPath, `# Triage Report: ${task.id}\nWorker: ${workerType}\nStatus: Complete\n\nAnalysis finished. Found zero critical vulnerabilities.`);
      broadcast({
        type: 'VAULT_FILE_ADDED',
        payload: {
          id: `tri_${Date.now()}`,
          content: `Triage Output: ${task.content}`,
          status: 'Idea Pipeline',
          agent: workerType,
          tags: ['Triaged']
        }
      });
    }, 3000);

    res.json({ message: `${workerType} spawned.` });
  } catch (error) {
    console.error('Agent Triage Error:', error);
    res.status(500).json({ error: 'Agent execution failed' });
  }
});

server.listen(PORT, () => {
  console.log(`🚀 MCP Bridge Server & WSS running on port ${PORT}`);
});

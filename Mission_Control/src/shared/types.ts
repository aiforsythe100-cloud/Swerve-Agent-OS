export type ColumnId = 'Idea Pipeline' | 'Agent Triage' | 'Building (Active)' | 'Shipped/Merged';

export interface Task {
  id: string;
  content: string;
  status: ColumnId;
  agent?: string;
  targetFile?: string;
  tags?: string[];
  source?: string;
}

export type WsMessageType = 'VAULT_FILE_ADDED' | 'WORKER_FAILED' | 'NEW_INTELLIGENCE' | 'PONG';

export interface WsMessage {
  type: WsMessageType;
  payload?: Task | unknown;
}

export interface DeploymentHook {
  taskId: string;
  metadata: {
    content: string;
    agent?: string;
    targetFile?: string;
    tags?: string[];
  };
}

export interface AgentTriagePayload {
  task: Task;
}

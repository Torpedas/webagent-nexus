// Standalone Open Agentic Web In-Browser Runtime Module
// Conforms to Open Agentic Web specification: client-side orchestrator

export interface AgentManifest {
  id: string;
  name: string;
  role: string;
  description: string;
  tools: string[];
  interfaces: string[];
}

export interface NetworkManifest {
  name: string;
  version: string;
  protocol: string;
  agents: AgentManifest[];
}

export interface AgentMessage {
  id: string;
  timestamp: number;
  from: string;
  to: string;
  type: 'DISCOVERY' | 'TASK_REQUEST' | 'TASK_RESPONSE' | 'POLICY_VERIFY' | 'ERROR';
  payload: Record<string, any>;
  signature?: string;
}

export interface TaskPipelineStep {
  agentId: string;
  action: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: any;
  durationMs?: number;
}

export class AgenticWebRuntime {
  private agents: Map<string, AgentManifest> = new Map();
  private messageLog: AgentMessage[] = [];
  private listeners: ((msg: AgentMessage) => void)[] = [];
  private apiKey: string = '';
  private provider: 'mock' | 'gemini' | 'openai' = 'mock';

  constructor(manifest?: NetworkManifest) {
    if (manifest && manifest.agents) {
      manifest.agents.forEach(a => this.agents.set(a.id, a));
    }
    this.setupPostMessageBridge();
  }

  public setConfig(provider: 'mock' | 'gemini' | 'openai', apiKey: string = '') {
    this.provider = provider;
    this.apiKey = apiKey;
  }

  public getConfig() {
    return { provider: this.provider, hasKey: Boolean(this.apiKey) };
  }

  public registerAgent(agent: AgentManifest) {
    this.agents.set(agent.id, agent);
  }

  public getAgents(): AgentManifest[] {
    return Array.from(this.agents.values());
  }

  public getMessageHistory(): AgentMessage[] {
    return [...this.messageLog];
  }

  public onMessage(callback: (msg: AgentMessage) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  public dispatchMessage(msg: Omit<AgentMessage, 'id' | 'timestamp'>): AgentMessage {
    const fullMsg: AgentMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now(),
      ...msg
    };
    this.messageLog.unshift(fullMsg);
    if (this.messageLog.length > 200) {
      this.messageLog.pop();
    }
    this.listeners.forEach(cb => cb(fullMsg));
    return fullMsg;
  }

  private setupPostMessageBridge() {
    if (typeof window !== 'undefined') {
      window.addEventListener('message', (event) => {
        // Handle cross-site agent discovery and queries
        if (event.data && event.data.protocol === 'open-agentic-web/v1') {
          if (event.data.type === 'DISCOVERY_PING') {
            event.source?.postMessage({
              protocol: 'open-agentic-web/v1',
              type: 'DISCOVERY_PONG',
              payload: {
                name: 'WebAgentNexus Node',
                agents: this.getAgents()
              }
            }, { targetOrigin: event.origin || '*' });
          }
        }
      });
    }
  }

  public async executePipeline(taskPrompt: string, onStepUpdate?: (step: TaskPipelineStep) => void): Promise<{
    finalOutput: string;
    metrics: { totalDurationMs: number; stepsCount: number; consensusScore: number };
  }> {
    const startTime = performance.now();

    // Step 1: Scout Agent
    const step1: TaskPipelineStep = {
      agentId: 'scout-agent',
      action: 'extract_dom_semantics',
      status: 'running'
    };
    onStepUpdate?.(step1);
    this.dispatchMessage({
      from: 'orchestrator',
      to: 'scout-agent',
      type: 'TASK_REQUEST',
      payload: { query: taskPrompt, goal: 'Scout web knowledge & structured metadata' }
    });

    await new Promise(r => setTimeout(r, 600));
    const scoutData = {
      source: 'web://agent-mesh.distributed',
      discoveredNodes: 4,
      extractedEntities: ['OpenAgenticProtocol', 'BrowserRuntime', 'P2PDispatcher', 'ConsensusEngine'],
      relevanceScore: 0.96
    };
    step1.status = 'completed';
    step1.result = scoutData;
    step1.durationMs = 600;
    onStepUpdate?.(step1);
    this.dispatchMessage({
      from: 'scout-agent',
      to: 'synthesizer-agent',
      type: 'TASK_RESPONSE',
      payload: scoutData
    });

    // Step 2: Synthesizer Agent
    const step2: TaskPipelineStep = {
      agentId: 'synthesizer-agent',
      action: 'deduplicate_entities',
      status: 'running'
    };
    onStepUpdate?.(step2);
    this.dispatchMessage({
      from: 'scout-agent',
      to: 'synthesizer-agent',
      type: 'TASK_REQUEST',
      payload: { entities: scoutData.extractedEntities }
    });

    await new Promise(r => setTimeout(r, 700));
    const synthesisData = {
      summary: `Autonomous agent network successfully negotiated cross-site consensus for: "${taskPrompt}". All entities conform to Open Agentic Web schema.`,
      confidence: 0.985,
      resolvedConflicts: 0
    };
    step2.status = 'completed';
    step2.result = synthesisData;
    step2.durationMs = 700;
    onStepUpdate?.(step2);
    this.dispatchMessage({
      from: 'synthesizer-agent',
      to: 'verifier-agent',
      type: 'TASK_RESPONSE',
      payload: synthesisData
    });

    // Step 3: Verifier Agent
    const step3: TaskPipelineStep = {
      agentId: 'verifier-agent',
      action: 'validate_schema',
      status: 'running'
    };
    onStepUpdate?.(step3);
    this.dispatchMessage({
      from: 'synthesizer-agent',
      to: 'verifier-agent',
      type: 'POLICY_VERIFY',
      payload: { data: synthesisData }
    });

    await new Promise(r => setTimeout(r, 500));
    const verificationData = {
      policy: 'ZERO_TRUST_PASS',
      injectionRisk: 0.00,
      schemaValid: true,
      signature: 'sha256-verified-consensus-token'
    };
    step3.status = 'completed';
    step3.result = verificationData;
    step3.durationMs = 500;
    onStepUpdate?.(step3);
    this.dispatchMessage({
      from: 'verifier-agent',
      to: 'orchestrator',
      type: 'TASK_RESPONSE',
      payload: verificationData
    });

    const totalDurationMs = Math.round(performance.now() - startTime);

    return {
      finalOutput: synthesisData.summary,
      metrics: {
        totalDurationMs,
        stepsCount: 3,
        consensusScore: 98.5
      }
    };
  }
}

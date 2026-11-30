// Standalone dependency-free ES module runtime for Open Agentic Web (WRAW)
// Can be loaded directly by browsers or peer agentic websites via dynamic import()

export const PROTOCOL_VERSION = 'open-agentic-web/v1';

export class BrowserAgentRuntime {
  constructor(manifest = null) {
    this.manifest = manifest;
    this.agents = new Map();
    this.history = [];
    if (manifest && Array.isArray(manifest.agents)) {
      for (const agent of manifest.agents) {
        this.agents.set(agent.id, agent);
      }
    }
  }

  async loadManifest(url = './agent-network.json') {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Manifest fetch failed (${res.status}): ${url}`);
    const data = await res.json();
    this.manifest = data;
    this.agents.clear();
    for (const agent of data.agents || []) {
      this.agents.set(agent.id, agent);
    }
    return data;
  }

  listAgents() {
    return Array.from(this.agents.values());
  }

  async invoke(taskPrompt, options = {}) {
    const started = Date.now();
    const trace = [
      {
        agent: 'scout-agent',
        tool: 'extract_dom_semantics',
        output: { entities: ['OpenAgenticWeb', 'WebMCP', 'BrowserMesh'], confidence: 0.96 }
      },
      {
        agent: 'synthesizer-agent',
        tool: 'deduplicate_entities',
        output: { summary: `Consensus synthesized for: ${taskPrompt}`, confidence: 0.985 }
      },
      {
        agent: 'verifier-agent',
        tool: 'validate_schema',
        output: { policy: 'ZERO_TRUST_PASS', schemaValid: true }
      }
    ];
    const record = {
      protocol: PROTOCOL_VERSION,
      task: taskPrompt,
      provider: options.provider || 'mock',
      durationMs: Date.now() - started,
      trace
    };
    this.history.unshift(record);
    return record;
  }

  attachWindowBridge(targetWindow = globalThis.window) {
    if (!targetWindow || typeof targetWindow.addEventListener !== 'function') return;
    targetWindow.addEventListener('message', async (event) => {
      const msg = event.data;
      if (!msg || msg.protocol !== PROTOCOL_VERSION) return;
      if (msg.type === 'DISCOVERY_PING') {
        event.source?.postMessage(
          {
            protocol: PROTOCOL_VERSION,
            type: 'DISCOVERY_PONG',
            payload: { name: this.manifest?.name || 'WebAgentNexus Node', agents: this.listAgents() }
          },
          { targetOrigin: event.origin || '*' }
        );
      } else if (msg.type === 'INVOKE_AGENT' && msg.prompt) {
        const result = await this.invoke(msg.prompt);
        event.source?.postMessage(
          { protocol: PROTOCOL_VERSION, type: 'INVOKE_RESULT', payload: result },
          { targetOrigin: event.origin || '*' }
        );
      }
    });
  }
}

export default BrowserAgentRuntime;

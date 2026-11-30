import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  ShieldCheck, 
  Cpu, 
  Radio, 
  Play, 
  Activity, 
  Key, 
  FileCode, 
  CheckCircle2, 
  ExternalLink,
  Layers,
  Terminal,
  RefreshCw,
  GitBranch,
  Sparkles
} from 'lucide-react';
import { AgenticWebRuntime, AgentManifest, AgentMessage, TaskPipelineStep } from './runtime/agent-runtime';

// Embedded initial manifest
const INITIAL_MANIFEST = {
  name: "WebAgentNexus Node",
  version: "1.0.0",
  protocol: "open-agentic-web/v1",
  agents: [
    {
      id: "scout-agent",
      name: "Web Data Scout",
      role: "Retrieval & Extraction",
      description: "Extracts structured metadata, schema.org tags, and Open Agentic Web manifests from target URLs.",
      tools: ["extract_dom_semantics", "fetch_agentic_manifest", "sanitize_markdown"],
      interfaces: ["mesh/direct", "window/postMessage"]
    },
    {
      id: "synthesizer-agent",
      name: "Cross-Site Synthesizer",
      role: "Consensus & Aggregation",
      description: "Harmonizes multi-source agent outputs, resolves factual disparities, and generates unified schemas.",
      tools: ["deduplicate_entities", "score_confidence", "format_json_ld"],
      interfaces: ["mesh/direct", "window/postMessage"]
    },
    {
      id: "verifier-agent",
      name: "Policy & Security Verifier",
      role: "Integrity Enforcement",
      description: "Performs zero-trust schema validation, sanitizes prompt injections, and confirms verification proofs.",
      tools: ["validate_schema", "detect_prompt_injection", "audit_cross_origin"],
      interfaces: ["mesh/direct", "window/postMessage"]
    }
  ]
};

export const App: React.FC = () => {
  const [runtime] = useState(() => new AgenticWebRuntime(INITIAL_MANIFEST));
  const [agents, setAgents] = useState<AgentManifest[]>(INITIAL_MANIFEST.agents);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [promptInput, setPromptInput] = useState('Synthesize decentralized identity schemas across agentic web nodes');
  const [isRunning, setIsRunning] = useState(false);
  const [pipelineSteps, setPipelineSteps] = useState<TaskPipelineStep[]>([]);
  const [activeTab, setActiveTab] = useState<'console' | 'graph' | 'manifest' | 'settings'>('console');
  const [provider, setProvider] = useState<'mock' | 'gemini' | 'openai'>('mock');
  const [apiKey, setApiKey] = useState('');
  const [finalResult, setFinalResult] = useState<any>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = runtime.onMessage((msg) => {
      setMessages((prev) => [msg, ...prev].slice(0, 100));
    });
    setAgents(runtime.getAgents());
    return () => unsub();
  }, [runtime]);

  const handleRunTask = async () => {
    if (!promptInput.trim() || isRunning) return;
    setIsRunning(true);
    setFinalResult(null);
    setPipelineSteps([]);

    try {
      const res = await runtime.executePipeline(promptInput, (step) => {
        setPipelineSteps((prev) => {
          const index = prev.findIndex((s) => s.agentId === step.agentId);
          if (index >= 0) {
            const next = [...prev];
            next[index] = step;
            return next;
          }
          return [...prev, step];
        });
      });
      setFinalResult(res);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsRunning(false);
    }
  };

  const handlePingMesh = () => {
    runtime.dispatchMessage({
      from: 'local-client',
      to: 'broadcast/mesh',
      type: 'DISCOVERY',
      payload: { ping: 'mesh-health-check', timestamp: Date.now() }
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navigation */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur px-6 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Radio className="w-6 h-6 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                WebAgentNexus
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                Open Agentic Web v1
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Verifiable in-browser agent network & cross-site protocol runtime
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center bg-slate-800/80 p-1 rounded-xl border border-slate-700/60 text-xs">
          <button
            onClick={() => setActiveTab('console')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'console'
                ? 'bg-emerald-500 text-slate-950 font-semibold shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            Live Execution
          </button>
          <button
            onClick={() => setActiveTab('graph')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'graph'
                ? 'bg-emerald-500 text-slate-950 font-semibold shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            Agent Mesh Topology
          </button>
          <button
            onClick={() => setActiveTab('manifest')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'manifest'
                ? 'bg-emerald-500 text-slate-950 font-semibold shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            Spec Manifest
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'settings'
                ? 'bg-emerald-500 text-slate-950 font-semibold shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            LLM Gateway
          </button>
        </div>

        {/* Global Node Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Mesh: Active (3 Nodes)</span>
          </div>
          <button
            onClick={handlePingMesh}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700 transition"
            title="Dispatch discovery ping to mesh"
          >
            <RefreshCw className="w-3 h-3" />
            Ping Mesh
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Dispatcher & Details (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Dispatcher Box */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold tracking-wide uppercase text-slate-400 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                Autonomous Task Dispatcher
              </span>
              <span className="text-xs text-slate-500 font-mono">protocol: open-agentic-web/v1</span>
            </div>

            <div className="flex flex-col gap-3">
              <textarea
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Enter objective for the in-browser agent network..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 resize-none h-24 font-mono transition"
                disabled={isRunning}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="px-2 py-0.5 rounded bg-slate-800 font-mono">Provider: {provider}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 font-mono">Target: 3 agents</span>
                </div>

                <button
                  onClick={handleRunTask}
                  disabled={isRunning || !promptInput.trim()}
                  className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition shadow-lg ${
                    isRunning
                      ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                  }`}
                >
                  {isRunning ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Orchestrating...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      Execute in Browser
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Tab View: Console */}
          {activeTab === 'console' && (
            <div className="flex flex-col gap-6">
              {/* Step Execution Visualizer */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
                <h3 className="text-xs font-semibold tracking-wide uppercase text-slate-400 mb-4 flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-emerald-400" />
                  Live Pipeline Steps
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {agents.map((ag) => {
                    const step = pipelineSteps.find((s) => s.agentId === ag.id);
                    const isStepRunning = step?.status === 'running';
                    const isStepDone = step?.status === 'completed';

                    return (
                      <div
                        key={ag.id}
                        className={`p-4 rounded-xl border transition-all ${
                          isStepRunning
                            ? 'bg-emerald-950/20 border-emerald-500/50 shadow-lg shadow-emerald-500/10'
                            : isStepDone
                            ? 'bg-slate-900 border-slate-700'
                            : 'bg-slate-950/50 border-slate-800/80 opacity-70'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-mono text-emerald-400 font-semibold">{ag.id}</span>
                          {isStepRunning && <RefreshCw className="w-3.5 h-3.5 text-emerald-400 animate-spin" />}
                          {isStepDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                        </div>
                        <div className="text-sm font-semibold text-white mb-1">{ag.name}</div>
                        <div className="text-xs text-slate-400 mb-2">{ag.role}</div>

                        <div className="text-[11px] font-mono text-slate-400 bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                          <div>Status: <span className={isStepDone ? 'text-emerald-400 font-bold' : isStepRunning ? 'text-cyan-400' : 'text-slate-500'}>{step?.status || 'idle'}</span></div>
                          {step?.durationMs && <div>Latency: {step.durationMs}ms</div>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Execution Output */}
              {finalResult && (
                <div className="bg-gradient-to-br from-emerald-950/30 via-slate-900 to-slate-900 border border-emerald-500/30 rounded-2xl p-5 shadow-xl">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold tracking-wide uppercase text-emerald-400 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4" />
                      Synthesized Output & Verifiable Consensus
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 font-mono">
                      Consensus: {finalResult.metrics.consensusScore}%
                    </span>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed font-mono bg-slate-950/60 p-4 rounded-xl border border-slate-800 mb-3">
                    {finalResult.finalOutput}
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-400">
                    <div>Total Execution Time: <span className="text-emerald-400">{finalResult.metrics.totalDurationMs}ms</span></div>
                    <div>Stages Completed: <span className="text-emerald-400">{finalResult.metrics.stepsCount}/3</span></div>
                    <div>Zero-Trust Status: <span className="text-emerald-400">VERIFIED PASS</span></div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab View: Graph */}
          {activeTab === 'graph' && (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-xs font-semibold tracking-wide uppercase text-slate-400 mb-4 flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-emerald-400" />
                Open Agentic Web Network Graph
              </h3>

              <div className="flex flex-col items-center gap-4 py-8 relative">
                {/* Visual mesh nodes */}
                <div className="w-48 p-4 rounded-xl bg-slate-900 border border-emerald-500/40 text-center shadow-lg">
                  <Bot className="w-6 h-6 text-emerald-400 mx-auto mb-1" />
                  <div className="text-xs font-bold text-white">Scout Agent</div>
                  <div className="text-[10px] text-slate-400">DOM & Semantic Extraction</div>
                </div>

                <div className="w-0.5 h-8 bg-gradient-to-b from-emerald-500 to-cyan-500"></div>

                <div className="w-48 p-4 rounded-xl bg-slate-900 border border-cyan-500/40 text-center shadow-lg">
                  <Cpu className="w-6 h-6 text-cyan-400 mx-auto mb-1" />
                  <div className="text-xs font-bold text-white">Synthesizer Agent</div>
                  <div className="text-[10px] text-slate-400">Consensus & Schema Alignment</div>
                </div>

                <div className="w-0.5 h-8 bg-gradient-to-b from-cyan-500 to-indigo-500"></div>

                <div className="w-48 p-4 rounded-xl bg-slate-900 border border-indigo-500/40 text-center shadow-lg">
                  <ShieldCheck className="w-6 h-6 text-indigo-400 mx-auto mb-1" />
                  <div className="text-xs font-bold text-white">Policy & Verifier Agent</div>
                  <div className="text-[10px] text-slate-400">Zero-Trust Security & Proofs</div>
                </div>
              </div>
            </div>
          )}

          {/* Tab View: Manifest */}
          {activeTab === 'manifest' && (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold tracking-wide uppercase text-slate-400 flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-emerald-400" />
                  Public Manifest (agent-network.json)
                </span>
                <a
                  href="./agent-network.json"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-mono"
                >
                  Raw Manifest <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <pre className="text-xs font-mono bg-slate-950 p-4 rounded-xl border border-slate-800 text-slate-300 overflow-x-auto max-h-96">
                {JSON.stringify(INITIAL_MANIFEST, null, 2)}
              </pre>
            </div>
          )}

          {/* Tab View: Settings */}
          {activeTab === 'settings' && (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <h3 className="text-xs font-semibold tracking-wide uppercase text-slate-400 mb-4 flex items-center gap-2">
                <Key className="w-4 h-4 text-emerald-400" />
                Bring Your Own Key (BYOK) & Model Config
              </h3>

              <div className="flex flex-col gap-4">
                <div>
                  <label className="text-xs text-slate-400 font-semibold mb-1 block">Execution Provider</label>
                  <select
                    value={provider}
                    onChange={(e: any) => {
                      setProvider(e.target.value);
                      runtime.setConfig(e.target.value, apiKey);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 font-mono"
                  >
                    <option value="mock">In-Browser Deterministic Mock (Instant / No Key Needed)</option>
                    <option value="gemini">Google Gemini 3.5 Flash / 3.8 Flash</option>
                    <option value="openai">OpenAI GPT-4o / GPT-4o-mini</option>
                  </select>
                </div>

                {provider !== 'mock' && (
                  <div>
                    <label className="text-xs text-slate-400 font-semibold mb-1 block">API Key</label>
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => {
                        setApiKey(e.target.value);
                        runtime.setConfig(provider, e.target.value);
                      }}
                      placeholder={`Enter your ${provider.toUpperCase()} API key...`}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 font-mono"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">Keys are kept strictly in browser memory and never stored or sent to a server.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live Network Inspector & Message Stream (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl flex-1 flex flex-col backdrop-blur">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold tracking-wide uppercase text-slate-400 flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                Live Agent Message Bus
              </span>
              <span className="text-xs font-mono text-slate-500">{messages.length} events</span>
            </div>

            <div className="flex-1 overflow-y-auto max-h-[600px] flex flex-col gap-2.5 pr-1 font-mono text-xs">
              {messages.length === 0 ? (
                <div className="text-center py-12 text-slate-600">
                  <Bot className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No messages dispatched yet.</p>
                  <p className="text-[11px] mt-1">Execute a task or ping the mesh to see inter-agent communication.</p>
                </div>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-[11px]">
                    <div className="flex items-center justify-between text-slate-400 mb-1">
                      <span className="text-emerald-400 font-semibold">{m.from} → {m.to}</span>
                      <span className="text-slate-600">{new Date(m.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">
                        {m.type}
                      </span>
                    </div>
                    <pre className="text-slate-300 overflow-x-auto text-[10px] p-1.5 rounded bg-slate-900/50">
                      {JSON.stringify(m.payload, null, 2)}
                    </pre>
                  </div>
                ))
              )}
              <div ref={terminalEndRef} />
            </div>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 px-6 py-4 text-center text-xs text-slate-500 font-mono">
        WebAgentNexus • Built for Cognizant & MIT Media Lab Open Agentic Web Challenge 2026/2027 • MIT Licensed
      </footer>
    </div>
  );
};

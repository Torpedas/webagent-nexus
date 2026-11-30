# WebAgentNexus

> **Open Agentic Web Node & In-Browser Multi-Agent Runtime Mesh**  
> Built for the **Open Agentic Web Challenge** hosted by **Cognizant AI Labs**, **MIT Media Lab NANDA**, **Mozilla (Otari)**, and **AWS**.

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)
[![Spec: Open Agentic Web v1](https://img.shields.io/badge/Spec-Open%20Agentic%20Web%20v1-blue.svg)](public/agent-network.json)
[![In-Browser Runtime](https://img.shields.io/badge/Runtime-In--Browser%20Zero--Backend-purple.svg)](src/runtime/agent-runtime.ts)

---

## 🌟 Overview

**WebAgentNexus** is an open-source, client-side reference implementation of an **Open Agentic Web** node. It provides:
1. **Conforming Discovery Spec (`agent-network.json`)**: An interoperable manifest declaring agent roles, tools, cryptographic security signatures, and cross-origin interfaces.
2. **In-Browser Multi-Agent Runtime**: Executes full agent orchestration pipelines (Scout → Synthesizer → Policy Verifier) directly inside the user's browser with zero mandatory server dependencies.
3. **Cross-Site & P2P PostMessage Bridge**: Listens for and dispatches inter-agent discovery pings and queries across independent domains via standard browser event APIs.
4. **Interactive Studio & Visual Topology**: Live message bus inspector, agent mesh graph, latency & consensus metrics, and zero-trust schema verification.
5. **BYOK + Deterministic Simulator**: Allows judges and users to test immediately with an in-browser deterministic mock, or plug in their own Gemini / OpenAI API keys securely in memory.

---

## 🏛️ Architecture & Open Agentic Web Spec

```
[ Open Agentic Web Client / User ]
               │
               ▼
   [ WebAgentNexus Mesh Node ]
   ┌─────────────────────────────────────────────────────────┐
   │                                                         │
   │  1. Web Data Scout Agent                                │
   │     • extract_dom_semantics • fetch_agentic_manifest    │
   │               │                                         │
   │               ▼                                         │
   │  2. Cross-Site Synthesizer Agent                        │
   │     • deduplicate_entities  • score_confidence          │
   │               │                                         │
   │               ▼                                         │
   │  3. Policy & Security Verifier Agent                    │
   │     • zero_trust_validation • prompt_injection_guard    │
   │                                                         │
   └─────────────────────────────────────────────────────────┘
               │
               ▼
[ Cryptographically Verified Consensus Output ]
```

---

## 🚀 Quick Start

### 1. Run Locally
```bash
# Clone the repository
git clone https://github.com/Torpedas/webagent-nexus.git
cd webagent-nexus

# Install dependencies
npm install

# Run automated tests and build verification
npm run verify

# Start development server
npm run dev
```

### 2. Live Demo
Visit the live interactive deployment on GitHub Pages:  
👉 **[https://torpedas.github.io/webagent-nexus/](https://torpedas.github.io/webagent-nexus/)**

---

## 🧪 Automated Testing

WebAgentNexus includes automated unit tests verifying runtime dispatch, message bus pub/sub, and the complete 3-stage agent pipeline:
```bash
npm test
```

---

## 📜 License

MIT License — see [LICENSE](LICENSE) for details.

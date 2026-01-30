# Comprehensive Guide to Building a Powerful AI Agent for Software Development
> **Devplex AI Agent Architecture & Implementation Master Guide**

This guide provides a complete framework for the high-performance AI agent system within Devplex. It details the architecture, implementation steps, agentic workflows, and optimization strategies used to maximize output quality while minimizing token consumption.

---

## 📚 Table of Contents
1. [Overview](#overview)
2. [Core Architecture](#core-architecture)
3. [System Components & Directory Structure](#system-components--directory-structure)
4. [Implementation Guide](#implementation-guide)
   - [Phase 1: Foundation Setup](#phase-1-foundation-setup)
   - [Phase 2: Workflow Implementation](#phase-2-workflow-implementation)
   - [Phase 3: Prompt Engineering](#phase-3-prompt-engineering)
   - [Phase 4: Cost Management](#phase-4-cost-management)
5. [Advanced Features](#advanced-features)
6. [Best Practices](#best-practices)

---

## Overview

The Devplex AI Agent is designed as an autonomous software engineer capable of understanding complex requirements, planning execution steps, writing code, and self-correcting. The system implements **agentic workflows**, **intelligent pipelining**, and **optimized prompt engineering**.

### Key Capabilities
- **Multi-Step Reasoning**: Analyzes intent before acting (Reasoning -> Planning -> Execution).
- **Self-Reflection**: Reviews generated code for errors and fixes them automatically.
- **Cost Awareness**: Tracks token usage in real-time per user and project.
- **Context Awareness**: Utilizes project files and conversation history for accurate generation.

---

## Core Architecture

The system follows a modular "Agentic" architecture where specialized components handle different stages of the development lifecycle.

### 1. System Components
- **Agent Orchestrator (`UnifiedAgentV2.js`)**: The central controller that manages the lifecycle of a request. It coordinates between reasoning, planning, and execution engines.
- **Specialized Agents**:
  - **Reasoning Engine**: Analyzes user intent and technical requirements.
  - **Planning Service**: Breaks down tasks into atomic execution steps.
  - **Execution Engine**: Generates code based on the plan.
  - **Reflection Service**: Reviews code quality and fixes syntax/logic errors.
- **Knowledge Base**: Stores project context and file structure.
- **Cost Monitor**: Real-time token tracking via `TokenManagementService`.

### 2. Technology Stack
- **Runtime**: Node.js
- **AI Integration**: OpenRouter API (Accessing DeepSeek, Claude 3.5 Sonnet, GPT-4o)
- **Database**: MongoDB (for logs, users, projects)
- **State Management**: In-memory context passing during workflow execution

---

## System Components & Directory Structure

The agent system is located in `backend/services/agent/`.

```plaintext
backend/services/agent/
├── agents/                 # Specialized Agent Classes (Planned)
│   ├── BaseAgent.js        # Foundation class for LLM interaction
│   ├── CodeAnalysisAgent.js# Requirement analysis
│   └── ImplementationAgent.js # Code generation
├── ExecutionEngine.js      # Handles the actual code writing/modification
├── PlanningService.js      # Creates step-by-step execution plans
├── ReasoningEngine.js      # Analyzes intent (New Project vs Bug Fix vs Refactor)
├── ReflectionService.js    # Quality assurance and self-correction
├── UnifiedAgentV2.js       # Main entry point/Orchestrator
└── README.md               # This documentation
```

---

## Implementation Guide

### Phase 1: Foundation Setup

The foundation relies on a robust `BaseAgent` class that handles standardized communication with the LLM provider (OpenRouter), error handling, and token logging.

#### Base Agent Architecture
The `BaseAgent` encapsulates:
- **LLM Communication**: Standardized `callLLM` method.
- **Token Tracking**: Automatic calls to `TokenManagementService`.
- **Error Handling**: Graceful degradation and error logging.

```javascript
// Example: BaseAgent.js Pattern
class BaseAgent {
  async callLLM(messages, options) {
    // 1. Prepare payload
    // 2. Call OpenRouter API
    // 3. Log Token Usage via TokenManagementService
    // 4. Return content
  }
}
```

### Phase 2: Workflow Implementation

The core workflow follows a strictly defined pipeline to ensure quality.

#### 1. Reasoning (Intent Analysis)
**File:** `ReasoningEngine.js`
- Inputs: User prompt, Conversation history.
- Outputs: `intent` (generation/modification), `complexity`, `technical_requirements`.
- **Goal**: Don't write code until we know *what* to build.

#### 2. Planning (Task Decomposition)
**File:** `PlanningService.js`
- Inputs: Analysis from Reasoning step.
- Outputs: JSON Plan containing steps (e.g., "Create file X", "Update file Y").
- **Goal**: Break complex tasks into small, manageable chunks to avoid LLM context limits.

#### 3. Execution (Implementation)
**File:** `ExecutionEngine.js`
- Inputs: Plan.
- Actions: Generates file content using "Stream" mode or "One-shot" mode.
- **Format**: Uses strict markers `FILE_START: filename` and `FILE_END: filename` to reliably parse output.

#### 4. Reflection (Quality Assurance)
**File:** `ReflectionService.js`
- Inputs: Generated code.
- Actions: Scans for missing imports, syntax errors, or hallucinated dependencies.
- **Self-Correction**: If errors are found, it triggers a fix loop before returning result to user.

### Phase 3: Prompt Engineering

We use a modular prompt template system (`backend/utils/promptTemplateV2.js`) to ensure consistency.

**Optimization Strategies:**
- **Context Window Management**: Only send relevant file snippets, not the entire codebase if not needed.
- **Output Structuring**: Forcing JSON or specific Delimiters (`<FILE_START>`) to make parsing deterministic.
- **System Prompts**: assigning specific personas ("You are a Senior React Developer...") to prime the model.

### Phase 4: Cost Management

**File:** `backend/services/TokenManagementService.js`

Real-time cost tracking is integrated into every LLM call.

- **Data Tracked**:
  - `promptTokens`: Input size.
  - `completionTokens`: Output size.
  - `model`: The specific model used (pricing varies).
  - `userId` & `projectId`: For billing and usage quotas.
- **Budgeting**: The system checks user balance/subscription before initiating expensive agent loops.

---

## Advanced Features

### Intelligent Task Routing
The `UnifiedAgentV2` acts as a router.
- **Simple Tasks**: Routed to faster/cheaper models (e.g., 7B parameter models).
- **Complex Tasks**: Routed to reasoning models (e.g., DeepSeek R1, Claude 3.5 Sonnet).

### Web Cloning & Scraping
**Service:** `WebCloneService.js`
- Capability to scrape a URL, analyze its structure, and attempt to replicate the UI/UX using the agent's coding capabilities.

### Service Health & Monitoring
The system monitors API latency and failure rates. If a specific LLM provider is down, the `BaseAgent` can be configured to fallback to alternative models.

---

## Best Practices for Development

1. **Start Simple**: When adding a new agent capability, start with a rigid prompt and loosen it as the model proves capable.
2. **Iterate Quickly**: Use the `ReflectionService` to catch errors early.
3. **Monitor Closely**: Watch the `TokenUsageLog` to identify expensive loops or inefficient prompts.
4. **Test Thoroughly**: Agent outputs can be non-deterministic. Test with vague prompts vs specific prompts.
5. **Document Everything**: Keep this README updated as new agents are added.

---

## Security Considerations

- **API Key Storage**: Keys are stored in `.env.production` and never exposed to the frontend.
- **Input Sanitization**: User prompts are sanitized to prevent prompt injection attacks.
- **Rate Limiting**: Integrated at the route level to prevent abuse.
- **Audit Trails**: Every interaction is logged in `ChatMessageSchema` and `TokenUsageLog`.

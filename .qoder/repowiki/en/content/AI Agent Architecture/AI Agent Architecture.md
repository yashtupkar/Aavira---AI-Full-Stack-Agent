# AI Agent Architecture

<cite>
**Referenced Files in This Document**
- [UnifiedAgentV2.js](file://backend/services/agent/UnifiedAgentV2.js)
- [ReasoningEngine.js](file://backend/services/agent/ReasoningEngine.js)
- [PlanningService.js](file://backend/services/agent/PlanningService.js)
- [ExecutionEngine.js](file://backend/services/agent/ExecutionEngine.js)
- [ReflectionService.js](file://backend/services/agent/ReflectionService.js)
- [README.md](file://backend/services/agent/README.md)
- [openrouterRoute.js](file://backend/routes/openrouterRoute.js)
- [openrouterPricing.js](file://backend/config/openrouterPricing.js)
- [TokenManagementService.js](file://backend/services/TokenManagementService.js)
- [promptTemplates.js](file://backend/utils/promptTemplates.js)
- [UnifiedAgentService.js](file://backend/services/UnifiedAgentService.js)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)
10. [Appendices](#appendices)

## Introduction
This document describes the Unified Agent V2 system, an AI-driven orchestrator that transforms natural language prompts into production-ready full-stack applications. The agent follows a multi-phase workflow: Reasoning, Planning, Execution, and Reflection. It integrates with external AI models via OpenRouter, streams real-time updates to clients, and maintains robust error handling and token usage tracking. The documentation targets both beginners learning AI workflow orchestration and experts who want to extend or optimize the system.

## Project Structure
The agent resides in the backend under services/agent and coordinates with OpenRouter integrations, token management, and prompt templates.

```mermaid
graph TB
subgraph "Agent Services"
UA["UnifiedAgentV2.js"]
RE["ReasoningEngine.js"]
PS["PlanningService.js"]
EE["ExecutionEngine.js"]
RS["ReflectionService.js"]
end
subgraph "External Integrations"
OR["OpenRouter API"]
PR["openrouterPricing.js"]
TR["openrouterRoute.js"]
end
subgraph "Supporting Services"
TM["TokenManagementService.js"]
PT["promptTemplates.js"]
UAS["UnifiedAgentService.js"]
end
UA --> RE
UA --> PS
UA --> EE
UA --> RS
RE --> OR
PS --> OR
EE --> OR
RS --> OR
EE --> TM
UA --> TM
PS --> PR
TR --> OR
PT --> UAS
UAS --> OR
```

**Diagram sources**
- [UnifiedAgentV2.js](file://backend/services/agent/UnifiedAgentV2.js#L1-L350)
- [ReasoningEngine.js](file://backend/services/agent/ReasoningEngine.js#L1-L253)
- [PlanningService.js](file://backend/services/agent/PlanningService.js#L1-L407)
- [ExecutionEngine.js](file://backend/services/agent/ExecutionEngine.js#L1-L507)
- [ReflectionService.js](file://backend/services/agent/ReflectionService.js#L1-L413)
- [openrouterRoute.js](file://backend/routes/openrouterRoute.js#L1-L416)
- [openrouterPricing.js](file://backend/config/openrouterPricing.js#L1-L155)
- [TokenManagementService.js](file://backend/services/TokenManagementService.js#L1-L200)
- [promptTemplates.js](file://backend/utils/promptTemplates.js#L1-L200)
- [UnifiedAgentService.js](file://backend/services/UnifiedAgentService.js#L1-L200)

**Section sources**
- [UnifiedAgentV2.js](file://backend/services/agent/UnifiedAgentV2.js#L1-L350)
- [README.md](file://backend/services/agent/README.md#L1-L200)

## Core Components
- ReasoningEngine: Interprets user intent, complexity, and technical requirements from prompts and existing project context. It calls OpenRouter to produce structured JSON for downstream planning.
- PlanningService: Converts reasoning into a detailed, validated execution plan with steps, dependencies, and token estimates.
- ExecutionEngine: Executes the plan step-by-step with streaming, parsing file markers, and emitting granular progress events.
- ReflectionService: Reviews generated code for quality, correctness, and best practices, producing a structured reflection report.
- UnifiedAgentV2: Orchestrates the four-stage workflow, handles special cases (error fixes, web cloning), streams progress, aggregates metrics, and logs token usage.

**Section sources**
- [ReasoningEngine.js](file://backend/services/agent/ReasoningEngine.js#L1-L253)
- [PlanningService.js](file://backend/services/agent/PlanningService.js#L1-L407)
- [ExecutionEngine.js](file://backend/services/agent/ExecutionEngine.js#L1-L507)
- [ReflectionService.js](file://backend/services/agent/ReflectionService.js#L1-L413)
- [UnifiedAgentV2.js](file://backend/services/agent/UnifiedAgentV2.js#L1-L350)

## Architecture Overview
The agent is a pipeline that transforms user prompts into code through four coordinated stages, each interacting with OpenRouter and emitting structured events for real-time updates.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Agent as "UnifiedAgentV2"
participant RE as "ReasoningEngine"
participant PS as "PlanningService"
participant EE as "ExecutionEngine"
participant RS as "ReflectionService"
participant OR as "OpenRouter API"
Client->>Agent : "userPrompt, project, conversationHistory, model, onStream"
Agent->>RE : "analyzeIntent(...)"
RE->>OR : "POST /chat/completions (JSON response)"
OR-->>RE : "reasoning JSON"
RE-->>Agent : "reasoning result"
Agent->>PS : "createExecutionPlan(reasoning)"
PS->>OR : "POST /chat/completions (JSON response)"
OR-->>PS : "plan JSON"
PS-->>Agent : "validated plan"
Agent->>EE : "executeStep(step, plan, reasoning, ...)"
EE->>OR : "POST /chat/completions (stream)"
OR-->>EE : "streamed chunks"
EE-->>Agent : "step_progress, file_start, code_chunk, file_complete, step_complete"
Agent->>RS : "reflectOnExecution(executionResults, plan, reasoning)"
RS->>OR : "POST /chat/completions (JSON response)"
OR-->>RS : "reflection JSON"
RS-->>Agent : "reflection result"
Agent-->>Client : "workflow_complete with final result"
```

**Diagram sources**
- [UnifiedAgentV2.js](file://backend/services/agent/UnifiedAgentV2.js#L1-L350)
- [ReasoningEngine.js](file://backend/services/agent/ReasoningEngine.js#L1-L253)
- [PlanningService.js](file://backend/services/agent/PlanningService.js#L1-L407)
- [ExecutionEngine.js](file://backend/services/agent/ExecutionEngine.js#L1-L507)
- [ReflectionService.js](file://backend/services/agent/ReflectionService.js#L1-L413)

## Detailed Component Analysis

### UnifiedAgentV2 Orchestration
UnifiedAgentV2 coordinates the multi-stage workflow, manages special-case flows (error fixes and web cloning), and streams structured events to clients. It aggregates token usage, tracks execution time, and logs usage via TokenManagementService.

Key responsibilities:
- Special-case handling: error fixes and web cloning delegate to the legacy UnifiedAgentService.
- Step-by-step execution with dependency checks and critical-step failure policy.
- Reflection phase and finalization with explanation formatting and updates list generation.
- Streaming lifecycle: workflow_start, reasoning_start/planning_start/execution_start/reflection_start, step/file events, and workflow_complete/error.

```mermaid
flowchart TD
Start(["Start UnifiedAgentV2"]) --> CheckSpecial["Detect special cases<br/>error fix / web clone"]
CheckSpecial --> |Error Fix| HandleEF["Delegate to legacy UnifiedAgentService"]
CheckSpecial --> |Web Clone| HandleWC["Delegate to legacy UnifiedAgentService"]
CheckSpecial --> |Normal| Reasoning["Call ReasoningEngine.analyzeIntent"]
Reasoning --> Planning["Call PlanningService.createExecutionPlan"]
Planning --> ValidatePlan["Validate plan for circular dependencies"]
ValidatePlan --> |Invalid| Warn["Log warnings and continue"]
ValidatePlan --> |Valid| Execute["Execute steps in order with dependency checks"]
Execute --> Reflection["Call ReflectionService.reflectOnExecution"]
Reflection --> Finalize["Format final result, aggregate metrics, log usage"]
Finalize --> End(["Return result"])
HandleEF --> End
HandleWC --> End
```

**Diagram sources**
- [UnifiedAgentV2.js](file://backend/services/agent/UnifiedAgentV2.js#L1-L350)
- [UnifiedAgentService.js](file://backend/services/UnifiedAgentService.js#L1-L200)

**Section sources**
- [UnifiedAgentV2.js](file://backend/services/agent/UnifiedAgentV2.js#L1-L350)
- [README.md](file://backend/services/agent/README.md#L197-L326)

### ReasoningEngine
Analyzes user intent and technical requirements, builds a structured reasoning JSON, and attaches metadata including tokens used. Falls back to a basic reasoning structure if OpenRouter calls fail.

```mermaid
flowchart TD
RStart(["analyzeIntent"]) --> BuildPrompt["buildReasoningPrompt(userPrompt, isNewProject, hasConversation, existingFiles)"]
BuildPrompt --> CallOR["POST /chat/completions (JSON response_format=json_object)"]
CallOR --> Parse["Parse JSON from choices[0].message.content"]
Parse --> AttachMeta["Attach metadata (model, timestamp, tokensUsed)"]
AttachMeta --> RReturn(["Return reasoning"])
CallOR --> |Error| Fallback["getFallbackReasoning(userPrompt, isNewProject)"]
Fallback --> RReturn
```

**Diagram sources**
- [ReasoningEngine.js](file://backend/services/agent/ReasoningEngine.js#L1-L253)

**Section sources**
- [ReasoningEngine.js](file://backend/services/agent/ReasoningEngine.js#L1-L253)

### PlanningService
Creates a detailed execution plan with steps, dependencies, and risk assessments. Calculates estimates and validates for circular dependencies.

```mermaid
flowchart TD
PStart(["createExecutionPlan"]) --> BuildPlanPrompt["buildPlanningPrompt(reasoning, userPrompt, existingFiles)"]
BuildPlanPrompt --> CallOR["POST /chat/completions (JSON response_format=json_object)"]
CallOR --> ParsePlan["Parse JSON from choices[0].message.content"]
ParsePlan --> AddMeta["Add metadata (model, timestamp, tokensUsed, reasoning)"]
AddMeta --> Estimates["calculateEstimates(plan)"]
Estimates --> Validate["validatePlan(plan)"]
Validate --> PReturn(["Return plan"])
CallOR --> |Error| FallbackPlan["getFallbackPlan(reasoning, userPrompt)"]
FallbackPlan --> PReturn
```

**Diagram sources**
- [PlanningService.js](file://backend/services/agent/PlanningService.js#L1-L407)

**Section sources**
- [PlanningService.js](file://backend/services/agent/PlanningService.js#L1-L407)

### ExecutionEngine
Executes plan steps with streaming, parsing file markers, and emitting granular progress events. Supports file-level streaming and step-level validation.

```mermaid
sequenceDiagram
participant Agent as "UnifiedAgentV2"
participant EE as "ExecutionEngine"
participant OR as "OpenRouter API"
Agent->>EE : "executeStep(step, plan, reasoning, ...)"
EE->>OR : "POST /chat/completions (stream=true)"
OR-->>EE : "streamed chunks"
EE->>EE : "processFilesInContent(content)"
EE-->>Agent : "step_progress, file_start, code_chunk, file_complete, step_complete"
EE-->>Agent : "step_result with files and validation"
```

**Diagram sources**
- [ExecutionEngine.js](file://backend/services/agent/ExecutionEngine.js#L1-L507)

**Section sources**
- [ExecutionEngine.js](file://backend/services/agent/ExecutionEngine.js#L1-L507)

### ReflectionService
Reviews generated code for quality, correctness, and best practices, producing a structured reflection report with quality scores and improvement suggestions.

```mermaid
flowchart TD
RfStart(["reflectOnExecution"]) --> Aggregate["Aggregate all generated files"]
Aggregate --> BuildRefPrompt["buildReflectionPrompt(userPrompt, reasoning, plan, generatedFiles, executionResults)"]
BuildRefPrompt --> CallOR["POST /chat/completions (JSON response_format=json_object)"]
CallOR --> ParseRef["Parse JSON from choices[0].message.content"]
ParseRef --> AttachMeta["Attach metadata (model, timestamp, tokensUsed)"]
AttachMeta --> RfReturn(["Return reflection"])
CallOR --> |Error| BasicRef["getBasicReflection(generatedFiles)"]
BasicRef --> RfReturn
```

**Diagram sources**
- [ReflectionService.js](file://backend/services/agent/ReflectionService.js#L1-L413)

**Section sources**
- [ReflectionService.js](file://backend/services/agent/ReflectionService.js#L1-L413)

### Streaming Protocol and Real-Time Updates
The agent emits a comprehensive set of server-sent events for real-time progress. Clients listen to these events to render live updates.

Event categories:
- Workflow lifecycle: workflow_start, workflow_complete, workflow_error
- Reasoning lifecycle: reasoning_start, reasoning_complete
- Planning lifecycle: planning_start, planning_complete
- Execution lifecycle: execution_start, step_start, step_progress, file_start, code_chunk, file_complete, step_complete, execution_complete
- Reflection lifecycle: reflection_start, reflection_complete

Clients receive structured payloads per event type and can update UI accordingly.

**Section sources**
- [README.md](file://backend/services/agent/README.md#L228-L326)
- [UnifiedAgentV2.js](file://backend/services/agent/UnifiedAgentV2.js#L45-L348)
- [ExecutionEngine.js](file://backend/services/agent/ExecutionEngine.js#L90-L190)

### Special Cases: Error Fixes and Web Cloning
UnifiedAgentV2 delegates to the legacy UnifiedAgentService for error fixes and web cloning to preserve fast-path behavior and specialized flows.

- Error fixes: Detects error-related prompts and routes to legacy agent.
- Web cloning: Uses web scraping data to drive specialized generation.

**Section sources**
- [UnifiedAgentV2.js](file://backend/services/agent/UnifiedAgentV2.js#L351-L403)
- [UnifiedAgentService.js](file://backend/services/UnifiedAgentService.js#L1-L200)

## Dependency Analysis
The agent components depend on OpenRouter for reasoning, planning, and reflection, and on TokenManagementService for usage logging. Pricing configuration is centralized for cost calculations.

```mermaid
graph LR
UA["UnifiedAgentV2.js"] --> RE["ReasoningEngine.js"]
UA --> PS["PlanningService.js"]
UA --> EE["ExecutionEngine.js"]
UA --> RS["ReflectionService.js"]
RE --> OR["OpenRouter API"]
PS --> OR
EE --> OR
RS --> OR
EE --> TM["TokenManagementService.js"]
UA --> TM
PS --> PR["openrouterPricing.js"]
TR["openrouterRoute.js"] --> OR
PT["promptTemplates.js"] --> UAS["UnifiedAgentService.js"]
UAS --> OR
```

**Diagram sources**
- [UnifiedAgentV2.js](file://backend/services/agent/UnifiedAgentV2.js#L1-L350)
- [ReasoningEngine.js](file://backend/services/agent/ReasoningEngine.js#L1-L253)
- [PlanningService.js](file://backend/services/agent/PlanningService.js#L1-L407)
- [ExecutionEngine.js](file://backend/services/agent/ExecutionEngine.js#L1-L507)
- [ReflectionService.js](file://backend/services/agent/ReflectionService.js#L1-L413)
- [TokenManagementService.js](file://backend/services/TokenManagementService.js#L1-L200)
- [openrouterPricing.js](file://backend/config/openrouterPricing.js#L1-L155)
- [openrouterRoute.js](file://backend/routes/openrouterRoute.js#L1-L416)
- [promptTemplates.js](file://backend/utils/promptTemplates.js#L1-L200)
- [UnifiedAgentService.js](file://backend/services/UnifiedAgentService.js#L1-L200)

**Section sources**
- [openrouterRoute.js](file://backend/routes/openrouterRoute.js#L1-L416)
- [openrouterPricing.js](file://backend/config/openrouterPricing.js#L1-L155)
- [TokenManagementService.js](file://backend/services/TokenManagementService.js#L1-L200)

## Performance Considerations
- Token efficiency: The V2 workflow reduces token usage compared to monolithic streaming by decomposing into reasoning, planning, stepwise execution, and reflection. Planning ensures atomic steps with validation, minimizing retries.
- Estimation and pacing: PlanningService computes token estimates and formats durations, enabling predictable execution time.
- Streaming granularity: ExecutionEngine streams code chunks and file completions, reducing perceived latency and enabling early UI updates.
- Fallbacks: Each stage includes fallbacks to ensure resilience when OpenRouter is unavailable.
- Cost control: Pricing configuration centralizes cost calculations; routes expose credit and usage analytics for monitoring.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Plan validation warnings: Circular dependencies or invalid structure. Review plan dependencies and adjust priorities.
- Step execution failures: Unmet dependencies or critical step failures. Ensure prior steps succeed and dependencies align.
- Token limit exceeded: Break prompts into smaller requests or reduce complexity. Monitor usage via pricing and analytics routes.
- Low quality scores: Review reflection analysis for specific issues and regenerate with clearer prompts.
- Streaming interruptions: Verify client-side SSE handling and network stability.

Operational tips:
- Use the troubleshooting section in the agent README for step-by-step guidance.
- Monitor OpenRouter credits and usage via dedicated routes.
- Inspect backend logs for detailed error traces.

**Section sources**
- [README.md](file://backend/services/agent/README.md#L373-L419)
- [openrouterRoute.js](file://backend/routes/openrouterRoute.js#L1-L416)

## Conclusion
Unified Agent V2 introduces a disciplined, multi-phase AI workflow that improves reliability, transparency, and quality. By separating reasoning, planning, execution, and reflection, it enables fine-grained streaming, robust error handling, and cost-aware operations. The modular design allows incremental enhancements while maintaining backward compatibility with legacy flows for specialized tasks.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Infrastructure and Integration Notes
- OpenRouter integration: All agent stages call OpenRouter’s chat completions endpoint with explicit headers and JSON response formatting for reasoning and planning, and streaming for execution.
- Token usage logging: TokenManagementService records usage asynchronously, calculates costs using pricing configuration, and enriches logs with user and subscription context.
- Pricing configuration: Hardcoded pricing per model supports cost estimation and analytics.
- Analytics and credits: Routes expose credit balances, usage summaries, and recommendations for monitoring consumption.

**Section sources**
- [ReasoningEngine.js](file://backend/services/agent/ReasoningEngine.js#L1-L253)
- [PlanningService.js](file://backend/services/agent/PlanningService.js#L1-L407)
- [ExecutionEngine.js](file://backend/services/agent/ExecutionEngine.js#L1-L507)
- [ReflectionService.js](file://backend/services/agent/ReflectionService.js#L1-L413)
- [TokenManagementService.js](file://backend/services/TokenManagementService.js#L1-L200)
- [openrouterPricing.js](file://backend/config/openrouterPricing.js#L1-L155)
- [openrouterRoute.js](file://backend/routes/openrouterRoute.js#L1-L416)
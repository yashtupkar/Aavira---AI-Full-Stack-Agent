# Fullstack Generator Agent — Implementation Guide

## Goal
Build an agent that turns a prompt into a running fullstack app. It plans, generates files (excluding base files), streams updates to the frontend, mounts into a WebContainer, runs commands like `npm i` and `npm run dev` to show a live preview, iterates on edits, auto-fixes terminal errors, and publishes to Netlify by building, zipping `dist`, and uploading via API.

## Capabilities
- Prompt-to-plan-to-execution pipeline with deterministic steps
- File generation and patching without modifying base files
- Live streaming of plan, file diffs, logs, and status to frontend
- WebContainer integration for mounting files and running commands
- Preview server detection and sharing
- Iterative edits with automated diagnostics and fixes
- One-click publish: build, zip `dist`, upload to Netlify, return URL

## High-Level Architecture
- Frontend
  - Prompt input, status timeline, file diff stream, terminal stream, preview iframe
  - Transport via WebSocket or Server-Sent Events (SSE)
  - WebContainer runner to mount files and run commands
- Backend Orchestrator (Node.js/TypeScript recommended)
  - Planner: converts prompt to an executable plan
  - Generator: produces file patches
  - Command Runner: executes commands in WebContainer and streams logs
  - Diagnostics/Fixer: reads errors and generates patches to fix
  - Deployer: builds, zips, uploads to Netlify
  - Event Bus: emits structured events to frontend
- Storage
  - Base files immutable
  - Workspace overlay for agent-generated files
  - Optional persistent store for sessions

## Core Data Contracts
- Prompt
  ```json
  {
    "id": "prompt-1",
    "text": "Create a todo app with auth and REST API"
  }
  ```
- Plan
  ```json
  {
    "id": "plan-1",
    "steps": [
      {"type": "scaffold", "target": "frontend"},
      {"type": "scaffold", "target": "backend"},
      {"type": "generate_files"},
      {"type": "install"},
      {"type": "dev_server"},
      {"type": "test"},
      {"type": "refine_on_errors"}
    ]
  }
  ```
- FileDelta Event
  ```json
  {
    "type": "file_delta",
    "path": "src/components/TodoList.tsx",
    "op": "upsert",
    "content": "..."
  }
  ```
- Command Event
  ```json
  {
    "type": "command",
    "id": "cmd-1",
    "cmd": "npm i",
    "status": "running"
  }
  ```
- Log Chunk
  ```json
  {
    "type": "log",
    "command_id": "cmd-1",
    "stream": "stdout",
    "chunk": "Installing..."
  }
  ```
- Preview Event
  ```json
  {
    "type": "preview",
    "url": "http://localhost:5173/"
  }
  ```
- Error Report
  ```json
  {
    "type": "diagnostic",
    "origin": "terminal",
    "message": "TypeError at src/index.ts:12",
    "context": "stack trace..."
  }
  ```

## Orchestration Flow
1. Receive prompt and create a plan
2. Generate patches for new or updated files excluding base files
3. Stream patches to frontend and apply to WebContainer filesystem
4. Run `npm i` then `npm run dev`
5. Detect preview URL and stream it to the frontend
6. Watch logs for errors
7. On user edits or errors, run Fixer to produce patches, apply, re-run commands
8. On publish, run `npm run build`, zip `dist`, upload to Netlify, return URL

## WebContainer Integration
- Boot container and mount base files and workspace overlay
- Execute commands and stream output
- Detect preview address from server logs or WebContainer server events

### Boot and Mount
```ts
import { WebContainer } from '@webcontainer/api'

const wc = await WebContainer.boot()
await wc.mount({
  'package.json': { file: { contents: pkgJson } },
  'src/main.ts': { file: { contents: mainTs } }
})
```

### Run Commands
```ts
const install = await wc.spawn('npm', ['i'])
install.output.pipeTo(new WritableStream({
  write(chunk) { onLog('stdout', chunk) }
}))
await install.exit

const dev = await wc.spawn('npm', ['run', 'dev'])
dev.output.pipeTo(new WritableStream({
  write(chunk) { onLog('stdout', chunk) }
}))
```

## File Generation Without Touching Base Files
- Maintain a base file manifest
- Generator emits only new files or safe updates in workspace overlay
- Validate paths against manifest to prevent base file modifications
- Use patch format for upsert and delete operations

### Patch Application
```ts
type Patch = { path: string; op: 'upsert'|'delete'; content?: string }
function applyPatch(fs: any, p: Patch) {
  if (p.op === 'upsert') fs.writeFile(p.path, p.content ?? '')
  else fs.rm(p.path)
}
```

## Streaming to Frontend
- Use WebSocket or SSE
- Emit events for plan, patches, commands, logs, preview, diagnostics
- Frontend renders timeline, file diff, terminal, and preview

### Frontend Integration (Your Codebase)
- Boot and mount base files in WebContainer using a singleton:
```js
// frontend/src/pages/Output.js
import { WebContainer } from "@webcontainer/api";
export let webContainerSingleton = null;
export const boot = async (options = {}) => {
  if (!webContainerSingleton) {
    webContainerSingleton = await WebContainer.boot(options);
  }
  return webContainerSingleton;
};
```
- Initialize in the playground and listen for preview readiness:
```js
// frontend/src/pages/webcontainer.jsx (extract)
const instance = await boot();
await instance.mount(initialFiles); // from BaseFilesWebContainer
instance.on("server-ready", (_port, url) => {
  setServerUrl(url);
  setShowPreview(true);
});
```
- Stream file patches from the backend and apply to WebContainer:
```js
// frontend/src/pages/webcontainer.jsx (extract)
const ensurePathDirs = async (instance, filePath) => {
  const parts = (filePath || "").split("/").filter(Boolean);
  parts.pop();
  let curr = "";
  for (const part of parts) {
    curr = curr ? `${curr}/${part}` : part;
    try { await instance.fs.mkdir(curr, { recursive: true }); } catch {}
  }
};
const applyFileDelta = async (instance, delta) => {
  const p = delta.path.replace(/^\//, "");
  if (delta.op === "upsert") {
    await ensurePathDirs(instance, p);
    const content = typeof delta.content === "string" ? delta.content
      : new TextDecoder().decode(delta.content || new Uint8Array());
    try { await instance.fs.writeFile(p, content ?? ""); } catch {}
    setFiles((prev) => ({ ...prev, [p]: { file: { contents: content ?? "" } } }));
  } else if (delta.op === "delete") {
    try { await instance.fs.rm(p); } catch {}
    setFiles((prev) => { const next = { ...prev }; delete next[p]; return next; });
  }
  await refreshExplorer(instance);
};
useEffect(() => {
  if (!wc) return;
  const es = new EventSource("/events");
  es.onmessage = async (e) => {
    const data = JSON.parse(e.data);
    if (data.type === "file_delta") await applyFileDelta(wc, data);
    else if (data.type === "file_deltas") {
      for (const d of data.items) await applyFileDelta(wc, d);
    }
  };
  return () => es.close();
}, [wc]);
```
- Terminal runs commands inside WebContainer:
```js
// frontend/src/pages/Terminal.jsx (extract)
const shellProcess = await wc.spawn("jsh", {
  terminal: { cols: terminal.cols || 80, rows: terminal.rows || 24 },
});
const input = shellProcess.input.getWriter();
// Example initialCommand: "npm install && npm run dev"
input.write(initialCommand + "\n");
```
- Preview iframe uses the server-ready URL.

Event payloads expected by the frontend:
```json
{ "type": "file_delta", "path": "src/App.jsx", "op": "upsert", "content": "..." }
{ "type": "file_delta", "path": "src/old.js", "op": "delete" }
{ "type": "file_deltas", "items": [ /* array of file_delta */ ] }
```

### SSE Example (Node/Express)
```ts
import express from 'express'
const app = express()
app.get('/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.flushHeaders()
  const send = (e: any) => res.write(`data: ${JSON.stringify(e)}\n\n`)
  bus.on('event', send)
  req.on('close', () => bus.off('event', send))
})
```

### Backend: Emitting File Deltas
- When the agent generates patches, emit them to the same stream:
```ts
// Example patch sender
function emitFileDelta(patch) {
  bus.emit('event', { type: 'file_delta', ...patch });
}
function emitFileDeltas(patches) {
  bus.emit('event', { type: 'file_deltas', items: patches });
}
```
- Keep base files immutable server-side; only generate workspace overlays.

## Iterative Edits and Auto-Fix
- Capture terminal and runtime errors
- Summarize context and use the Fixer to propose patches
- Apply patches, re-run commands, repeat until resolved or budget exceeded
- Maintain safety rails: path filters, content validators, test gates

### Fixer Loop
```ts
async function fixLoop(err: string, ctx: any) {
  const patches = await llmProposePatches(err, ctx)
  for (const p of patches) applyPatch(fs, p)
  await runTestsOrBuild()
}
```

## Deploy to Netlify
- Prerequisites
  - NETLIFY_AUTH_TOKEN stored server-side
  - Existing Netlify site ID
- Build and Zip
```ts
import archiver from 'archiver'
import fs from 'fs'

async function zipDist(distPath: string, outZip: string) {
  const output = fs.createWriteStream(outZip)
  const archive = archiver('zip', { zlib: { level: 9 } })
  archive.directory(distPath, false)
  archive.pipe(output)
  await archive.finalize()
}
```
- Upload ZIP via API
```ts
import fetch from 'node-fetch'
import fs from 'fs'

async function netlifyZipDeploy(siteId: string, zipPath: string, token: string) {
  const body = fs.readFileSync(zipPath)
  const res = await fetch(`https://api.netlify.com/api/v1/sites/${siteId}/deploys`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/zip'
    },
    body
  })
  return res.json()
}
```
- Response contains deploy metadata and URLs

Sources: Netlify API zip deploy guidance (Get started with the Netlify API)
https://docs.netlify.com/api-and-cli-guides/api-guides/get-started-with-api/

## Recommended Implementation Strategy
- Backend
  - Express or NestJS
  - LLM provider with structured output for plans and patches
  - Event bus for streaming
  - WebContainer session management
  - Netlify deployer
- Frontend
  - Timeline of events
  - File tree and diff viewer
  - Terminal output view with status badges
  - Preview iframe with reconnect logic
  - Edit prompt and apply changes

## Safety and Security
- Do not expose tokens to the client
- Validate file paths and content before applying
- Rate-limit and budget agent actions
- Sanitize logs and error messages

## Observability
- Correlate events with request IDs
- Persist summaries of plans, patches, and outcomes
- Track command durations and exit codes

## Testing
- Unit tests for patch application and path filters
- Integration tests for WebContainer boot and command execution
- E2E tests for prompt-to-preview flow
- Mock Netlify API for publish path

## Minimal Proof of Concept
- Hardcode base template
- Single prompt generates a UI component and a simple API
- Stream patches, run `npm i`, `npm run dev`, render preview
- Force an error, run Fixer once, patch and re-run
- Publish to a test Netlify site

## API Endpoints
- POST /generate
- GET /events
- POST /run
- POST /fix
- POST /publish

## Event Types
- plan
- file_delta
- command
- log
- preview
- diagnostic
- publish

## Edge Cases
- Long installs and network timeouts
- Port conflicts for preview
- Large file generation and memory pressure
- Unauthorized Netlify token or invalid site ID

## Next Steps
- Implement planner with constrained outputs
- Build generator with basefile-aware filters
- Integrate WebContainer runs and streaming
- Add fixer loop with guarded retries
- Wire Netlify deploy and return published URL

## Phase-by-Phase Implementation Plan
- Phase 0: Foundations
  - Define base file manifest and workspace overlay rules
  - Set up backend orchestrator (Node/TS), event bus, and SSE/WebSocket
  - Initialize frontend UI: timeline, terminal, file diff, preview iframe
  - Secure secret handling server-side (Netlify token), add rate limiting
- Phase 1: Planner
  - Implement prompt intake and structured plan output (steps, targets, constraints)
  - Add validation for plan semantics and resource budget
  - Stream plan events to frontend timeline
- Phase 2: Generator
  - Build file generator that emits patches without touching base files
  - Add path filters and content validators
  - Stream file_delta events and apply to WebContainer filesystem
- Phase 3: WebContainer Integration
  - Boot container, mount base + overlay
  - Implement command runner for `npm i`, `npm run dev`
  - Pipe stdout/stderr to event bus; detect preview URL
- Phase 4: Streaming UX
  - Finalize SSE/WebSocket channels for plan, patches, logs, preview
  - Implement file tree and diff viewer; terminal output with status badges
  - Handle reconnects and backpressure for large log streams
- Phase 5: Fixer Loop
  - Capture diagnostics from terminal/runtime and summarize context
  - Implement LLM-driven patch proposals under guardrails
  - Apply patches, re-run commands; limit retries and enforce tests/build
- Phase 6: Publish
  - Run `npm run build`, zip `dist` with archiver
  - Implement Netlify ZIP deploy via API using server-side token
  - Stream publish status and return final URL
- Phase 7: Observability & Testing
  - Add request IDs, event persistence, and metrics (durations, exit codes)
  - Unit tests for patching and filters; integration tests for WebContainer
  - E2E tests: prompt-to-preview-to-publish; mock Netlify API in CI
- Phase 8: Security Hardening
  - Enforce path sandbox, content sanitization, and token isolation
  - Add abuse protection: action budgets, concurrency limits, audit logs
- Phase 9: Scalability
  - Session management, resource pooling, and multi-tenant isolation
  - Incremental generation and partial rebuild support
- Phase 10: UX Enhancements
  - Inline edit prompts, quick fixes, and rollback of patches
  - Preview health checks, auto-reconnect, and error surface with suggestions

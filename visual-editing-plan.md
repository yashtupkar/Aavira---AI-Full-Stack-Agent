# Visual Editing Plan for Preview Panel

## Goals
- Add bolt/lovable-style visual editing for text and sizing directly in preview.
- Keep edits mapped to source files so code updates are persisted.
- Support both preview entry points: the inline preview in webcontainer.jsx and the PreviewPanel iframe.

## Current Preview Architecture
- The webcontainer page renders a preview iframe with its own toolbar and viewport controls: [webcontainer.jsx](file:///c:/Users/yasht/OneDrive/Desktop/DevplexAi/frontend/src/pages/webcontainer.jsx#L656-L835).
- The WebContainerEditor uses a dedicated PreviewPanel with an iframe and server bootstrap: [PreviewPanel.jsx](file:///c:/Users/yasht/OneDrive/Desktop/DevplexAi/frontend/src/components/WebContainerEditor/PreviewPanel.jsx#L1-L437) and is rendered by [WebContainerEditor.jsx](file:///c:/Users/yasht/OneDrive/Desktop/DevplexAi/frontend/src/components/WebContainerEditor.jsx#L1-L832).

## UX Behavior
- Add a “Visual Edit” toggle in the preview header.
- When enabled:
  - Hover shows a highlight box over the element in the preview.
  - Click selects the element and opens an inspector panel with text and size controls.
  - Inline text edit for headings, paragraphs, buttons, and labels.
  - Quick controls: font size, font weight, text alignment, color, padding, margin.
- Keep an always-visible “Exit Visual Edit” button to avoid user confusion.

## Core Technical Design
### 1) Preview Bridge (iframe ↔ parent)
- Inject a lightweight script into the preview app that:
  - Captures hover and click events.
  - Extracts element metadata (tag, text, bounding rect, computed styles).
  - Emits messages to parent via postMessage.
  - Receives updates from parent (new text, style changes).
- In parent (IDE), listen for messages and render overlay + inspector UI.
- Use an allowlisted message protocol to avoid noise and security issues.

### 2) Overlay Layer in IDE
- Render an absolutely positioned overlay inside the preview container (outside iframe).
- Use the bounding rect from the preview script to draw:
  - Hover outline
  - Selected outline with resize handles (future)
- Keep overlay synchronized on scroll/resize by requesting updated rects.

### 3) Inspector Panel
- Add a right-side panel or floating popover when an element is selected.
- Fields:
  - Text content
  - Font size
  - Font weight
  - Line height
  - Color
  - Padding and margin
- Each change triggers a patch request to update source code.

## Source Mapping Strategy
### Primary Path (recommended)
- Add a build-time transform that injects data attributes with source info:
  - data-devplex-source="src/components/Hero.jsx:42:5"
- This can be done with a custom Vite plugin or Babel transform inside the preview app.
- The injected attribute enables reliable mapping from DOM to file/line.

### Fallback Path (when no source metadata)
- Use text-based heuristics:
  - Find matching text string in project files.
  - Prefer JSX/TSX and HTML files.
  - If multiple matches, prompt to choose file.
- For Tailwind class updates, adjust className string in the nearest JSX node.

## Edit Application Pipeline
- When a change is made in the inspector:
  1) Resolve element → source file and location.
  2) Parse file (JSX/TSX/HTML) into AST.
  3) Modify target node or attributes.
  4) Write updated file back to WebContainer.
  5) Trigger preview refresh or HMR update.

## Text Editing Flow
- If element has direct text node:
  - Replace JSX text literal or HTML text node.
- If element uses a prop or variable:
  - Update the string literal if simple.
  - If not literal, show a warning and offer to create inline override.

## Size & Style Editing Flow
- For Tailwind projects:
  - Update className tokens (text-sm → text-lg, px-4 → px-6).
- For CSS modules or stylesheet rules:
  - If inline style: update style prop.
  - Else, locate CSS rule and update property.

## Security & Sandbox
- Only allow postMessage traffic from known preview origins.
- Validate message payload shape.
- Keep the iframe sandbox settings intact and communicate via postMessage.

## Phased Implementation
### Phase 1: Selection & Overlay
- Add Visual Edit toggle.
- Inject preview bridge script.
- Show hover and selection overlays with element metadata.

### Phase 2: Text Editing
- Implement text edit control.
- Add source mapping via data-devplex-source.
- Update JSX/HTML text nodes and refresh preview.

### Phase 3: Style Editing
- Add font size and spacing controls.
- Implement Tailwind class mutations.
- Add CSS rule fallback for non-Tailwind projects.

## Validation
- Verify hover and selection accuracy on a few sample pages.
- Confirm text updates persist in files and survive reload.
- Check that size changes update expected className or CSS rules.

## Risks & Mitigations
- Cross-origin iframe access: use postMessage and a bridge script.
- Unreliable source mapping: prioritize data attributes and offer file selection.
- Complex components: limit visual edit to simple text and styling in v1.

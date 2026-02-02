# Visual Editing with Database Persistence - Implementation Approach

## Overview
This document outlines the step-by-step implementation approach for integrating visual editing capabilities with the database persistence layer. The goal is to enable users to edit UI elements visually in the preview and have those changes automatically saved back to the database.

---

## Current Architecture Context

### Database Structure (from ProjectSchema.js)
```
Project Document:
├── _id: ObjectId
├── userId: ObjectId
├── title: String
├── description: String
├── files: [
│   {
│       filename: String,
│       code: String,
│       language: String
│   }
├── conversationHistory: Array
├── templateType: "frontend" | "fullstack"
├── deployedUrl: String
├── createdAt: Timestamp
└── updatedAt: Timestamp
```

### Current Edit Flow (WebContainer)
1. User edits code in editor
2. Code is debounced and written to WebContainer instance
3. Preview reflects changes in real-time via HMR
4. **Current Gap**: Changes are NOT automatically saved to database

---

## Implementation Approach: Visual Edit → Database Persistence

### Phase 1: Setup - Database Update Infrastructure

#### Step 1.1: Create Visual Edit Service (Backend)
**Purpose**: Handle persistence of visual edits to database

**Location**: `backend/services/VisualEditService.js`

**Responsibilities**:
- Receive file update requests from frontend
- Apply changes to the correct file in project.files array
- Validate changes before saving
- Update timestamps and version tracking
- Return confirmation and updated file state

**Key Functions to Implement**:
- `updateProjectFile(userId, projectId, filename, newCode)` → Validates user ownership, finds file, updates content, saves to DB
- `batchUpdateProjectFiles(userId, projectId, files[])` → Handles multiple file updates in transaction
- `getLatestProjectState(userId, projectId)` → Retrieves current file state for sync
- `createEditCheckpoint(userId, projectId)` → Saves project state for undo capability (future)

---

### Phase 2: Frontend Layer - Visual Edit Event Capture

#### Step 2.1: Extend WebContainer Preview Bridge
**Location**: `frontend/src/pages/webcontainer.jsx`

**Modifications Needed**:
- Inject bridge script into preview iframe that captures visual edits
- Add event listeners for:
  - Element selection (click)
  - Text content changes
  - Style property updates (via inspector panel)
- Generate payload with:
  - File reference (filename)
  - Line/column location (from source map or heuristics)
  - Change type (text | style | className)
  - Old value and new value
  - DOM element metadata (tag, classes, inline styles)

**Message Protocol to Parent**:
```
{
  type: "visualEdit",
  payload: {
    elementId: "element-hash",
    filename: "src/components/Hero.jsx",
    lineNumber: 42,
    changeType: "text" | "style" | "className",
    property: "innerText" | "fontSize" | "className",
    oldValue: "...",
    newValue: "...",
    elementMetadata: {
      tag: "h1",
      classes: ["text-xl", "font-bold"],
      inlineStyles: {...}
    }
  }
}
```

---

### Phase 3: Source Mapping Strategy

#### Step 3.1: Element-to-Source Location Resolution
**Purpose**: Map DOM elements back to source files and exact locations

**Three-Tier Strategy** (Priority Order):

**Tier 1: Data Attributes (Recommended)**
- During preview app bundling, inject `data-devplex-source` attributes
- Format: `data-devplex-source="src/components/Hero.jsx:42:5"`
- Vite plugin (or build-time transform) adds these during dev
- Provides exact source location with no ambiguity

**Tier 2: CSS Selector + Text Heuristics** (Fallback)
- Build CSS selector from DOM hierarchy
- Search for unique text/class combinations in source files
- Match patterns in JSX element tree
- Success rate: ~85% for straightforward components

**Tier 3: User Selection** (Manual)
- If ambiguous, show user a list of candidate files
- User selects which file contains the element
- Cache user choice for similar elements

---

### Phase 4: AST Parsing and Code Modification

#### Step 4.1: Create Code Parser Service (Backend)
**Location**: `backend/services/CodeParserService.js`

**Responsibilities**:
- Parse JSX/TSX/HTML files into AST
- Locate target node using line/column info
- Apply modifications based on change type
- Regenerate code from modified AST
- Maintain formatting and indentation

**Change Application Patterns**:

**Pattern A: Text Content Update**
- Find JSX text node or HTML text node at location
- Replace with new text string
- Preserve quotes and escaping

**Pattern B: Inline Style Update**
- Find `style` prop or `style` attribute
- Parse existing styles object/string
- Merge in new property value
- Regenerate style prop

**Pattern C: Tailwind Class Update**
- Find `className` prop or `class` attribute
- Parse class string into tokens
- Add/remove/update Tailwind classes
- Reassemble className string (maintain order if possible)

**Pattern D: HTML Attribute Update**
- For non-Tailwind projects or custom attributes
- Find and update attribute value directly

---

### Phase 5: File Write and Sync

#### Step 5.1: WebContainer File Writing
**Location**: `webcontainer.jsx` → `handleCodeChange()` function enhancement

**Flow**:
1. Visual edit received from preview bridge
2. Parse and resolve source location
3. Send request to backend `/api/projects/{projectId}/update-file`
4. Backend applies changes and returns updated code
5. Write updated code back to WebContainer filesystem
6. Trigger preview HMR/refresh
7. Update local editor state (if file open in editor)

#### Step 5.2: Database Persistence
**Location**: Backend Route Handler

**Endpoint**: `POST /api/projects/{projectId}/update-file`

**Request Body**:
```
{
  filename: "src/components/Hero.jsx",
  newCode: "...",
  visualEditMetadata: {
    changeType: "text" | "style" | "className",
    property: "...",
    oldValue: "...",
    newValue: "...",
    timestamp: ISO8601
  }
}
```

**Processing Steps**:
1. Validate user owns project
2. Check file exists in project.files array
3. Find file by filename
4. Update file.code with newCode
5. Update project.updatedAt timestamp
6. Optionally log change to audit trail
7. Save to MongoDB
8. Return updated file object

**Response**:
```
{
  success: true,
  file: {
    filename: "...",
    code: "...",
    language: "...",
    updatedAt: timestamp
  },
  projectUpdatedAt: timestamp
}
```

---

### Phase 6: Visual Edit UI Components

#### Step 6.1: Inspector Panel Enhancement
**Location**: `webcontainer.jsx` visual editing state and handlers

**Components to Render**:

**Text Editor Panel**:
- Text input field showing current element text
- "Apply" button that triggers `handleVisualTextApply()`
- Shows filename and line number for reference

**Style Controls Panel**:
- Font Size input + Apply button
- Font Weight selector (100, 300, 400, 600, 700, 900)
- Text Alignment selector (left, center, right, justify)
- Color picker for text color
- Color picker for background color
- Padding inputs (top, right, bottom, left)
- Margin inputs (top, right, bottom, left)
- Line Height input

**Tailwind Class Editor** (for Tailwind projects):
- Editable Tailwind class string
- Auto-complete suggestions
- Class preview/validation

**Class/Attribute Editor** (for non-Tailwind):
- className or custom attributes editor
- Syntax highlighting for HTML/JSX

#### Step 6.2: Change Confirmation UI
- Show pending indicator while change is being saved
- Display success toast on DB save
- Show error toast with retry option on failure
- Display file path and line number being edited

---

### Phase 7: Real-time Sync & Conflict Resolution

#### Step 7.1: Concurrent Edit Handling
**Scenario**: User makes visual edit while also editing code in editor

**Resolution Strategy**:
1. Track last known file state in frontend (version/hash)
2. When saving visual edit, include this version
3. Backend compares:
   - If version matches: apply change, increment version, save
   - If version differs: return 409 Conflict with latest state
4. Frontend on conflict:
   - Show "File was modified" warning
   - Offer options: Reload (discard visual edit) or Merge
   - Merge: Re-apply visual edit to latest file state

#### Step 7.2: Multi-tab Sync
**Scenario**: User has project open in two browser tabs

**Implementation**:
1. Use localStorage or SessionStorage events to detect changes in other tabs
2. On visual edit save, broadcast update across tabs via localStorage
3. Each tab listens for changes and reloads file state if needed
4. Option: Use WebSocket for real-time sync (future enhancement)

---

### Phase 8: Error Handling & Validation

#### Step 8.1: Validation Layer
**Backend Validation**:
- User owns the project
- File exists in project
- Code is valid JavaScript/JSX (optional AST validation)
- File size within limits
- Rate limiting (max edits per minute)

**Frontend Validation**:
- Element still exists in preview (prevent stale references)
- Change is semantically valid (e.g., valid color format)
- No concurrent saves to same file within X seconds

#### Step 8.2: Error Recovery
**On Backend Errors**:
1. Validation failure → Return 400 with field errors
2. Database error → Return 500 with retry suggestion
3. Concurrent edit conflict → Return 409 with latest state
4. Rate limit exceeded → Return 429 with retry-after

**Frontend Response**:
1. Show user-friendly error message
2. Provide retry button
3. For conflicts: offer sync options
4. Maintain editor state (don't lose user input)

---

### Phase 9: Audit & History

#### Step 9.1: Change Logging
**Log Structure**: Create `VisualEditLog` collection

```
{
  _id: ObjectId,
  projectId: ObjectId,
  userId: ObjectId,
  filename: String,
  changeType: "text" | "style" | "className",
  property: String,
  oldValue: String,
  newValue: String,
  lineNumber: Number,
  timestamp: Date,
  status: "applied" | "failed" | "reverted"
}
```

**Benefits**:
- Audit trail of visual edits
- Undo capability (restore previous version)
- Analytics on edit patterns
- Debugging visual edit issues

#### Step 9.2: Version Control Integration (Future)
- Commit message: "Visual edit: Updated [filename] - [description]"
- Include visual edit metadata in commit
- Enable users to browse edit history per file

---

### Phase 10: Token Management Integration

#### Step 10.1: Billing for Visual Edits
**Current Context**: TokenManagementService tracks API usage

**Visual Edit Token Cost**:
- Text edit: 50 tokens (minimal, no AI involved)
- Style edit: 75 tokens (parsing + write)
- Multiple edits in batch: cumulative or discounted
- Free tier: 10,000 tokens allocated (roughly 100-150 visual edits)

**Implementation**:
1. When visual edit is saved, calculate token cost
2. Check Subscription.tokensUsed + cost ≤ tokensAllocated
3. If insufficient: return 402 Payment Required / 429 Too Many Requests
4. On success: increment Subscription.tokensUsed
5. Log to TokenUsageLog for analytics

---

## Detailed Implementation Timeline

### Week 1: Foundation
- Step 1.1: Create VisualEditService
- Step 3.1: Design source mapping strategy
- Step 4.1: Create CodeParserService

### Week 2: Integration
- Step 2.1: Extend WebContainer preview bridge
- Step 5.1 & 5.2: Implement file write and DB persistence
- Step 6.1 & 6.2: Build inspector UI components

### Week 3: Robustness
- Step 7.1 & 7.2: Implement sync and conflict resolution
- Step 8.1 & 8.2: Add validation and error handling
- Step 9.1: Add audit logging

### Week 4: Optimization
- Step 10.1: Integrate token management
- Performance testing and optimization
- User testing and feedback

---

## API Endpoints Needed

### 1. Update Single File
```
POST /api/projects/{projectId}/update-file
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  filename: "src/components/Hero.jsx",
  newCode: "...",
  visualEditMetadata: {...}
}

Response:
{
  success: true,
  file: {filename, code, language, updatedAt},
  projectUpdatedAt: timestamp
}
```

### 2. Batch Update Files
```
POST /api/projects/{projectId}/update-files-batch
Authorization: Bearer <token>

Request:
{
  files: [
    {filename: "...", newCode: "..."},
    {filename: "...", newCode: "..."}
  ]
}

Response:
{
  success: true,
  updatedFiles: [{filename, code, language, updatedAt}],
  projectUpdatedAt: timestamp
}
```

### 3. Get File Edit History
```
GET /api/projects/{projectId}/files/{filename}/history?limit=50
Authorization: Bearer <token>

Response:
{
  history: [
    {timestamp, changeType, property, oldValue, newValue, userId},
    ...
  ]
}
```

### 4. Revert File to Previous State
```
POST /api/projects/{projectId}/files/{filename}/revert
Authorization: Bearer <token>

Request:
{
  toTimestamp: ISO8601,
  // or
  toVersion: "v3"
}

Response:
{
  success: true,
  file: {filename, code, language, restoredAt}
}
```

---

## Frontend State Management Updates

### Redux Store Enhancements
**New Slice**: `visualEditSlice`

**State Structure**:
```
{
  isVisualEditEnabled: boolean,
  selectedElement: {
    filename: string,
    lineNumber: number,
    elementId: string,
    metadata: {...}
  },
  pendingChanges: [
    {filename, changeType, property, oldValue, newValue, status}
  ],
  isLoading: boolean,
  error: null | string,
  lastSyncTimestamp: timestamp,
  unsyncedChanges: number
}
```

**Actions Needed**:
- `toggleVisualEdit()`
- `setSelectedElement(element)`
- `updatePendingChange(filenam, change)`
- `submitVisualEdits(projectId, changes)` → calls backend
- `syncWithDatabase()`
- `handleConflict(resolution)`
- `clearPendingChanges()`

---

## Security Considerations

### 1. Authorization
- Always validate user owns project before allowing edits
- Check subscription plan has visual edit capability
- Implement rate limiting (max 50 edits/minute per user)

### 2. Code Injection Prevention
- Validate code changes don't introduce malicious content
- Optional: Run basic AST validation to ensure valid syntax
- Sanitize any user-provided patterns or transforms

### 3. Sandbox Integrity
- Keep iframe sandbox restrictions in place
- Only trust postMessage from known origins
- Validate message payload structure strictly

### 4. Database Security
- Use parameterized MongoDB queries (Mongoose handles this)
- Don't expose raw file contents in logs
- Encrypt sensitive project metadata

---

## Testing Strategy

### Unit Tests
- CodeParserService: Verify AST parsing and code generation
- VisualEditService: Test file updates, validation, error cases
- Source mapping heuristics: Test match accuracy

### Integration Tests
- End-to-end: Visual edit → Backend → Database → Preview
- Concurrent edit handling: Two users editing same file
- Error scenarios: Invalid code, permission denied, DB errors

### E2E Tests (Selenium/Playwright)
- User selects element → Inspector opens
- User edits text → Change persists to DB
- User edits style → Preview updates → DB reflects change
- User navigates away → Returns → Changes still present
- Conflict resolution flow

---

## Rollout Strategy

### Stage 1: Beta (Internal Testing)
- Enable for admin users only
- Test on sample projects
- Gather feedback on UX and performance

### Stage 2: Early Access
- Roll out to Pro/Business plan users
- Monitor error rates and performance
- Collect user feedback

### Stage 3: General Availability
- Enable for all free and paid users
- Full feature documentation
- Customer support training

### Feature Flags
- `ENABLE_VISUAL_EDIT`: Global flag to enable/disable feature
- `VISUAL_EDIT_FOR_PLANS`: Array of plan types allowed (["pro", "business"])
- `USE_SOURCE_MAP_INJECTION`: Toggle between Tier 1 and Tier 2 mapping

---

## Performance Optimization

### Frontend Optimizations
- Debounce visual edit requests (500ms)
- Batch multiple rapid changes into single DB call
- Lazy load inspector panel code
- Memoize bridge script injection

### Backend Optimizations
- Batch database writes with $set operator
- Cache parsed AST for frequently edited files
- Implement connection pooling for MongoDB
- Add indexes on projectId + filename

### Network Optimizations
- Compress code diffs instead of full file bodies (future)
- Use streaming for large file updates (future)
- Client-side caching of file state to detect real changes

---

## Monitoring & Observability

### Metrics to Track
- Visual edit success rate (%)
- Average time from edit to DB save (ms)
- Error rate by error type
- Most commonly edited files
- User adoption rate (% of users using visual edit)
- Peak concurrent visual editors

### Logging
- Every visual edit attempt logged with outcome
- Stack traces for errors
- Source mapping accuracy metrics
- Conflict resolution choice analytics

### Alerts
- Visual edit success rate < 95%
- Average save time > 2 seconds
- Error rate spike (> 5% of requests)
- Database write failures
- Memory usage from bridge script injection

---

## Future Enhancements

### Phase 2 Features
1. **Undo/Redo**: Track edit history, enable reverting changes
2. **Collaborative Editing**: Real-time sync across multiple users
3. **Visual Diff**: Show side-by-side comparison of changes
4. **Advanced Style Editor**: Color picker, gradient builder, animation preview
5. **Component Inspector**: Show component props and state

### Phase 3 Features
1. **AI-Assisted Edits**: "Make this button more prominent" → AI suggests changes
2. **Responsive Design**: Edit and preview across multiple breakpoints simultaneously
3. **Accessibility Inspector**: Highlight accessibility issues when editing
4. **Visual Templates**: Pre-built style sets user can apply with one click
5. **Version Branching**: Create branches of projects for A/B testing

---

## Success Metrics

### User Experience
- Users can make visual edits without touching code
- Changes persist across page reload
- No lag or performance degradation in preview
- Clear feedback on edit status (pending, saved, error)

### Technical
- 99%+ visual edit success rate
- < 1 second time to save visual edit
- < 5% error rate
- Support 100+ concurrent visual editors

### Business
- 30%+ of new users try visual edit feature
- 15%+ reduction in time to create MVP
- Measurable increase in user retention
- Positive feedback in user surveys

---

## Risk Mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Corrupted code from parsing errors | High | Robust AST validation, test suite, code review before merge |
| Loss of work due to conflicts | High | Implement conflict detection, user warnings, undo capability |
| Performance degradation in preview | Medium | Rate limiting, debouncing, optimize bridge script |
| Security vulnerabilities (code injection) | High | Input validation, sandboxing, security audit |
| User confusion about persistence | Medium | Clear UI feedback, success notifications, documentation |
| Database scalability with many edits | Medium | Batch writes, indexing, horizontal scaling plan |

---

## Conclusion

This implementation approach provides a comprehensive, phased strategy for adding visual editing capabilities with full database persistence. The three-tier source mapping strategy ensures reliability, while the robust error handling and conflict resolution mechanisms provide a production-ready user experience. Following this approach will enable Devplex AI to offer a competitive "no-code" editing experience while maintaining code integrity and database consistency.


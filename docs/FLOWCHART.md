# Devplex AI - System Flowcharts

This document contains comprehensive flowcharts showing how Devplex works, including all major processes and user flows.

---

## 1. System Architecture Overview

```mermaid
graph TB
    User[User Browser] -->|HTTPS/REST API| Frontend[React Frontend<br/>Vite + React]
    Frontend -->|API Requests| Backend[Express.js Backend]

    Frontend -->|State Management| Redux[Redux Store]
    Frontend -->|User Context| Context[React Context API]

    Backend -->|Auth Middleware| AuthMiddleware[JWT/Passport Auth]
    Backend -->|Routes| Routes[Route Handlers]
    Routes -->|Business Logic| Services[Services Layer]

    Services -->|AI Requests| OpenRouter[OpenRouter API<br/>Claude/Gemini]
    Services -->|Database Ops| MongoDB[(MongoDB Database)]
    Services -->|File Storage| Cloudinary[Cloudinary<br/>Image Storage]
    Services -->|Payment| PaymentGateways[Payment Gateways<br/>PhonePe/Razorpay/Stripe]
    Services -->|Email| EmailService[Brevo SMTP<br/>Email Service]

    MongoDB -->|User Data| UserSchema[User Schema]
    MongoDB -->|Projects| ProjectSchema[Project Schema]
    MongoDB -->|Chats| ChatSchema[Chat Schema]
    MongoDB -->|Subscriptions| SubscriptionSchema[Subscription Schema]

    Frontend -->|Code Editor| Monaco[Monaco Editor]
    Frontend -->|Preview| Preview[Live Website Preview]

    style Frontend fill:#61dafb
    style Backend fill:#339933
    style MongoDB fill:#4db33d
    style OpenRouter fill:#ff6b6b
    style Cloudinary fill:#3448c5
```

---

## 2. User Authentication Flow

```mermaid
flowchart TD
    Start([User Visits Site]) --> CheckAuth{Already<br/>Authenticated?}
    CheckAuth -->|Yes| Dashboard[Dashboard/Workspace]
    CheckAuth -->|No| AuthMethod{Choose Auth<br/>Method}

    AuthMethod -->|Email/Password| EmailAuth[Email & Password]
    AuthMethod -->|Google OAuth| GoogleAuth[Google OAuth]
    AuthMethod -->|GitHub OAuth| GitHubAuth[GitHub OAuth]

    %% Email/Password Flow
    EmailAuth --> SignupChoice{New User?}
    SignupChoice -->|Yes| EmailSignup[Enter Email & Password]
    EmailSignup --> HashPassword[Bcrypt Hash Password]
    HashPassword --> CreateUser[Create User Record]
    CreateUser --> SendOTP[Send Verification OTP]
    SendOTP --> VerifyEmail{Verify Email?}
    VerifyEmail -->|Yes| ActivateAccount[Activate Account]
    VerifyEmail -->|No| ResendOTP[Resend OTP]
    ResendOTP --> VerifyEmail
    ActivateAccount --> GenerateJWT1[Generate JWT Token]

    SignupChoice -->|No| EmailLogin[Enter Credentials]
    EmailLogin --> ValidatePassword[Validate Password]
    ValidatePassword -->|Valid| GenerateJWT2[Generate JWT Token]
    ValidatePassword -->|Invalid| Error1[Show Error]
    Error1 --> EmailLogin

    %% OAuth Flows
    GoogleAuth --> GoogleRedirect[Redirect to Google]
    GoogleRedirect --> GoogleCallback[Google Callback]
    GoogleCallback --> GoogleVerify[Verify Google Token]
    GoogleVerify -->|Valid| FindOrCreateGoogle[Find or Create User]
    FindOrCreateGoogle --> GenerateJWT3[Generate JWT Token]
    GoogleVerify -->|Invalid| Error2[Authentication Failed]

    GitHubAuth --> GitHubRedirect[Redirect to GitHub]
    GitHubRedirect --> GitHubCallback[GitHub Callback]
    GitHubCallback --> GitHubVerify[Verify GitHub Token]
    GitHubVerify -->|Valid| FindOrCreateGitHub[Find or Create User]
    FindOrCreateGitHub --> GenerateJWT4[Generate JWT Token]
    GitHubVerify -->|Invalid| Error3[Authentication Failed]

    %% Token Management
    GenerateJWT1 --> StoreToken[Store Token in localStorage]
    GenerateJWT2 --> StoreToken
    GenerateJWT3 --> StoreToken
    GenerateJWT4 --> StoreToken

    StoreToken --> UpdateRedux[Update Redux Store]
    UpdateRedux --> CheckSubscription{Has Active<br/>Subscription?}
    CheckSubscription -->|Yes| AllocateTokens[Allocate Tokens]
    CheckSubscription -->|No| FreePlan[Assign Free Plan<br/>500K Tokens]
    AllocateTokens --> Dashboard
    FreePlan --> Dashboard

    style GenerateJWT1 fill:#4CAF50
    style GenerateJWT2 fill:#4CAF50
    style GenerateJWT3 fill:#4CAF50
    style GenerateJWT4 fill:#4CAF50
    style Dashboard fill:#2196F3
    style Error1 fill:#f44336
    style Error2 fill:#f44336
    style Error3 fill:#f44336
```

---

## 3. Code Generation Flow (Streaming)

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant AuthMiddleware
    participant TokenManager
    participant UnifiedAgent
    participant OpenRouter
    participant Database
    participant UserSub

    User->>Frontend: Enter prompt & click Generate
    Frontend->>Backend: POST /api/unified-agent<br/>{prompt, sessionId, userId, model}

    Backend->>AuthMiddleware: Validate JWT Token
    AuthMiddleware-->>Backend: Token Valid

    Backend->>TokenManager: checkUserTokens(userId)
    TokenManager->>UserSub: Query User Subscription
    UserSub-->>TokenManager: Subscription Data
    TokenManager-->>Backend: Token Check Result

    alt Insufficient Tokens
        Backend-->>Frontend: 403 Error: Insufficient Tokens
        Frontend-->>User: Show Upgrade Prompt
    else Sufficient Tokens
        Backend->>Database: Get/Create Project & Chat Session
        Database-->>Backend: Session Data

        Backend->>Backend: Set SSE Headers<br/>Content-Type: text/event-stream

        Backend-->>Frontend: SSE Stream Started
        Frontend-->>User: Show "Generating..." Status

        Backend->>UnifiedAgent: Call with prompt, project, history

        loop Streaming Generation
            UnifiedAgent->>OpenRouter: POST /chat/completions<br/>{stream: true}
            OpenRouter-->>UnifiedAgent: Stream Chunks
            UnifiedAgent->>UnifiedAgent: Parse Stream Data
            UnifiedAgent->>UnifiedAgent: Extract:<br/>- intro chunks<br/>- file updates<br/>- code content<br/>- metadata

            UnifiedAgent->>Backend: Send SSE Event<br/>{type, content, file, etc.}
            Backend-->>Frontend: SSE Event: data: {...}
            Frontend->>Frontend: Update UI in Real-time<br/>- Show intro text<br/>- Display file updates<br/>- Render code as it streams

            UnifiedAgent->>Database: Incremental Project Update<br/>(debounced)
        end

        OpenRouter-->>UnifiedAgent: Generation Complete<br/>{usage: {tokens}}
        UnifiedAgent->>Database: Final Project Update
        Database-->>UnifiedAgent: Update Confirmed

        UnifiedAgent->>TokenManager: deductUserTokens(userId, tokens)
        TokenManager->>UserSub: Update tokensUsed
        UserSub-->>TokenManager: Updated

        UnifiedAgent->>Backend: Final SSE Event: {type: "complete"}
        Backend-->>Frontend: SSE Complete
        Frontend->>Frontend: Fetch Final Project Data
        Frontend-->>User: Display Complete Project<br/>- File tree<br/>- Code editor<br/>- Live preview
    end
```

---

## 4. Unified Agent Service Flow

```mermaid
flowchart TD
    Start([Unified Agent Called]) --> ParsePrompt[Parse User Prompt]
    ParsePrompt --> DetectMode{Detect Operation<br/>Mode}

    DetectMode -->|Create New| NewProjectMode[New Project Mode]
    DetectMode -->|Enhance Existing| EnhanceMode[Enhance Mode]
    DetectMode -->|Clone Website| CloneMode[Web Clone Mode]
    DetectMode -->|Chat Only| ChatMode[Chat Assistant Mode]

    %% New Project Mode
    NewProjectMode --> LoadProject[Load Project Context]
    LoadProject --> CheckHistory{Has Conversation<br/>History?}
    CheckHistory -->|Yes| IncludeHistory[Include Previous Messages]
    CheckHistory -->|No| FreshPrompt[Use Fresh Prompt]

    IncludeHistory --> BuildPrompt[Build AI Prompt<br/>with Context]
    FreshPrompt --> BuildPrompt

    %% Enhance Mode
    EnhanceMode --> LoadFiles[Load Existing Project Files]
    LoadFiles --> AnalyzeDiff[Analyze Requested Changes]
    AnalyzeDiff --> BuildEnhancePrompt[Build Enhancement Prompt<br/>with File Context]
    BuildEnhancePrompt --> BuildPrompt

    %% Clone Mode
    CloneMode --> CheckURL{URL Provided?}
    CheckURL -->|Yes| ScrapeWeb[Web Scraping Service<br/>Extract HTML/CSS]
    CheckURL -->|No| ErrorClone[Error: No URL]
    ScrapeWeb --> ConvertToReact[Convert HTML to React]
    ConvertToReact --> BuildClonePrompt[Build Clone Prompt<br/>with Scraped Data]
    BuildClonePrompt --> BuildPrompt

    %% Chat Mode
    ChatMode --> LoadChatHistory[Load Chat History]
    LoadChatHistory --> BuildChatPrompt[Build Chat Prompt]
    BuildChatPrompt --> CallChatAI[Call Chat Assistant Service]
    CallChatAI --> ReturnChatResponse[Return Chat Response]

    %% Main Generation Flow
    BuildPrompt --> SelectModel{Select AI Model}
    SelectModel -->|Claude Sonnet 4.5| ModelClaude[Claude via OpenRouter]
    SelectModel -->|Gemini Pro| ModelGemini[Gemini via OpenRouter]

    ModelClaude --> CallOpenRouter[POST to OpenRouter API<br/>stream: true]
    ModelGemini --> CallOpenRouter

    CallOpenRouter --> StreamResponse[Stream Response Chunks]

    StreamResponse --> ParseChunks[Parse Stream Chunks]
    ParseChunks --> DetectType{Detect Chunk Type}

    DetectType -->|intro_chunk| SendIntro[Send SSE: intro_chunk]
    DetectType -->|title_chunk| SendTitle[Send SSE: title_chunk]
    DetectType -->|explanation_chunk| SendExplanation[Send SSE: explanation_chunk]
    DetectType -->|file_start| StartFile[Send SSE: file_start]
    DetectType -->|file_content| SendCode[Send SSE: file_content chunk]
    DetectType -->|file_end| EndFile[Send SSE: file_end]
    DetectType -->|update| SendUpdate[Send SSE: update]
    DetectType -->|complete| CompleteGen[Send SSE: complete]

    SendIntro --> StreamResponse
    SendTitle --> StreamResponse
    SendExplanation --> StreamResponse
    SendUpdate --> StreamResponse
    StartFile --> StreamResponse
    SendCode --> StreamResponse
    EndFile --> StreamResponse

    CompleteGen --> CalculateTokens[Calculate Token Usage]
    CalculateTokens --> ReturnFinal[Return Final Data<br/>with usage stats]

    ReturnChatResponse --> End([End])
    ReturnFinal --> End
    ErrorClone --> End

    style NewProjectMode fill:#4CAF50
    style EnhanceMode fill:#FF9800
    style CloneMode fill:#9C27B0
    style ChatMode fill:#2196F3
    style CallOpenRouter fill:#ff6b6b
    style CompleteGen fill:#4CAF50
```

---

## 5. Payment & Subscription Flow

```mermaid
flowchart TD
    Start([User Selects Plan]) --> ChoosePlan{Select Subscription<br/>Plan}

    ChoosePlan -->|Free| FreePlan[Assign Free Plan<br/>500,000 Tokens]
    ChoosePlan -->|Starter| StarterPlan[Starter Plan]
    ChoosePlan -->|Business| BusinessPlan[Business Plan]
    ChoosePlan -->|Enterprise| EnterprisePlan[Enterprise Plan]

    StarterPlan --> CalculatePrice[Calculate Price<br/>+ GST if India]
    BusinessPlan --> CalculatePrice
    EnterprisePlan --> CalculatePrice

    FreePlan --> ActivateFree[Activate Free Subscription]
    ActivateFree --> AllocateTokens1[Allocate 500K Tokens]
    AllocateTokens1 --> Dashboard1[Return to Dashboard]

    CalculatePrice --> ApplyCoupon{Coupon Code<br/>Provided?}
    ApplyCoupon -->|Yes| ValidateCoupon[Validate Coupon]
    ValidateCoupon -->|Valid| ApplyDiscount[Apply Discount]
    ValidateCoupon -->|Invalid| NoDiscount[No Discount]
    ApplyCoupon -->|No| NoDiscount

    ApplyDiscount --> CreateOrder[Create Order Record]
    NoDiscount --> CreateOrder

    CreateOrder --> ChooseGateway{Choose Payment<br/>Gateway}

    ChooseGateway -->|PhonePe| PhonePeFlow[PhonePe Integration]
    ChooseGateway -->|Razorpay| RazorpayFlow[Razorpay Integration]
    ChooseGateway -->|Stripe| StripeFlow[Stripe Integration]

    PhonePeFlow --> InitPayment1[Initialize Payment]
    RazorpayFlow --> InitPayment2[Initialize Payment]
    StripeFlow --> InitPayment3[Initialize Payment]

    InitPayment1 --> Redirect1[Redirect to PhonePe]
    InitPayment2 --> Redirect2[Redirect to Razorpay]
    InitPayment3 --> Redirect3[Redirect to Stripe]

    Redirect1 --> UserPayment[User Completes Payment]
    Redirect2 --> UserPayment
    Redirect3 --> UserPayment

    UserPayment --> PaymentResult{Payment<br/>Result}

    PaymentResult -->|Success| Webhook[Payment Gateway<br/>Webhook Callback]
    PaymentResult -->|Failed| PaymentFailed[Show Error Message]
    PaymentResult -->|Cancelled| PaymentCancelled[Return to Pricing]

    Webhook --> VerifyWebhook{Verify Webhook<br/>Signature}
    VerifyWebhook -->|Invalid| WebhookError[Log Error]
    VerifyWebhook -->|Valid| UpdateOrder[Update Order Status<br/>COMPLETED]

    UpdateOrder --> CreateSubscription[Create/Update Subscription]
    CreateSubscription --> AllocateTokens2[Allocate Tokens<br/>Based on Plan]
    AllocateTokens2 --> SendConfirmation[Send Email Confirmation]

    SendConfirmation --> UpdateUser[Update User Record]
    UpdateUser --> PaymentSuccess[Show Success Page]
    PaymentSuccess --> Dashboard2[Redirect to Dashboard]

    PaymentFailed --> Dashboard2
    PaymentCancelled --> Dashboard2

    style FreePlan fill:#4CAF50
    style CreateOrder fill:#FF9800
    style Webhook fill:#2196F3
    style CreateSubscription fill:#4CAF50
    style PaymentSuccess fill:#4CAF50
    style PaymentFailed fill:#f44336
```

---

## 6. Project Management & Workspace Flow

```mermaid
flowchart TD
    Start([User Accesses Workspace]) --> LoadSession{Load Session<br/>by sessionId}

    LoadSession --> FetchProject[Fetch Project from DB]
    FetchProject --> CheckExists{Project<br/>Exists?}

    CheckExists -->|Yes| LoadFiles[Load Project Files]
    CheckExists -->|No| CreateNewProject[Create New Project<br/>with sessionId]

    CreateNewProject --> EmptyWorkspace[Show Empty Workspace]
    LoadFiles --> DisplayWorkspace[Display Workspace]

    DisplayWorkspace --> WorkspaceFeatures{User Action}

    WorkspaceFeatures -->|Edit Code| EditCode[Monaco Editor<br/>Edit File]
    WorkspaceFeatures -->|Add Files| AddFiles[Add New Files]
    WorkspaceFeatures -->|Delete Files| DeleteFiles[Delete Files]
    WorkspaceFeatures -->|Generate Code| GenerateCode[Code Generation Flow]
    WorkspaceFeatures -->|Preview| LivePreview[Live Website Preview]
    WorkspaceFeatures -->|Export| ExportProject[Export Project]
    WorkspaceFeatures -->|Deploy| DeployProject[Deploy to Netlify]
    WorkspaceFeatures -->|Save| AutoSave[Auto-save Changes]

    EditCode --> UpdateFile[Update File Content]
    AddFiles --> CreateFile[Create File Entry]
    DeleteFiles --> RemoveFile[Remove File Entry]

    UpdateFile --> SaveToDB[Save to Database]
    CreateFile --> SaveToDB
    RemoveFile --> SaveToDB

    SaveToDB --> RefreshUI[Refresh File Tree]
    AutoSave --> SaveToDB

    GenerateCode --> CodeGenFlow[Code Generation Flow<br/>See Flowchart 3]
    CodeGenFlow --> RefreshProject[Refresh Project Data]
    RefreshProject --> DisplayWorkspace

    LivePreview --> BuildPreview[Build Preview URL<br/>with Current Code]
    BuildPreview --> RenderPreview[Render Preview in IFrame]

    ExportProject --> ZipFiles[Create ZIP File<br/>from All Files]
    ZipFiles --> DownloadZip[Download ZIP File]

    DeployProject --> CheckNetlify[Check Netlify Token]
    CheckNetlify -->|Valid| CreateZip[Create Deployment ZIP]
    CheckNetlify -->|Invalid| NetlifyError[Show Error]

    CreateZip --> UploadNetlify[Upload to Netlify]
    UploadNetlify --> NetlifyDeploy[Netlify Deployment]
    NetlifyDeploy --> GetDeployURL[Get Deployment URL]
    GetDeployURL --> ShowURL[Show Deployment URL<br/>to User]

    RefreshUI --> DisplayWorkspace

    style DisplayWorkspace fill:#2196F3
    style CodeGenFlow fill:#4CAF50
    style ExportProject fill:#FF9800
    style DeployProject fill:#9C27B0
    style LivePreview fill:#00BCD4
```

---

## 7. Chat Assistant Flow

```mermaid
flowchart TD
    Start([User Opens Chat Assistant]) --> CheckSession{Has Active<br/>Session?}

    CheckSession -->|Yes| LoadChatHistory[Load Chat History]
    CheckSession -->|No| CreateSession[Create New Chat Session]

    CreateSession --> EmptyChat[Show Empty Chat Interface]
    LoadChatHistory --> DisplayHistory[Display Message History]

    EmptyChat --> WaitInput[Wait for User Input]
    DisplayHistory --> WaitInput

    WaitInput --> UserMessage[User Types Message]
    UserMessage --> SendMessage[Send to Backend<br/>POST /api/chatResponse]

    SendMessage --> CheckWebSearch{Needs Web<br/>Search?}

    CheckWebSearch -->|Yes| WebSearch[Call Web Search Service<br/>Perplexity API]
    CheckWebSearch -->|No| SkipSearch[Skip Web Search]

    WebSearch --> AggregateResults[Aggregate Search Results]
    AggregateResults --> BuildPrompt[Build AI Prompt<br/>with Search Context]
    SkipSearch --> BuildPrompt

    BuildPrompt --> CallAI[Call OpenRouter API<br/>Chat Assistant Model]
    CallAI --> StreamResponse[Stream AI Response]

    StreamResponse --> ParseChunks[Parse Stream Chunks]
    ParseChunks --> UpdateUI[Update Chat UI<br/>Real-time]

    UpdateUI --> CheckComplete{Response<br/>Complete?}
    CheckComplete -->|No| StreamResponse
    CheckComplete -->|Yes| SaveMessage[Save Message to DB]

    SaveMessage --> ExtractCitations{Has Source<br/>Citations?}
    ExtractCitations -->|Yes| DisplayCitations[Display Source Links]
    ExtractCitations -->|No| NoCitations[No Citations]

    DisplayCitations --> WaitInput
    NoCitations --> WaitInput

    style WebSearch fill:#FF9800
    style CallAI fill:#ff6b6b
    style UpdateUI fill:#2196F3
    style DisplayCitations fill:#4CAF50
```

---

## 8. Token Management Flow

```mermaid
flowchart TD
    Request([API Request Requiring Tokens]) --> ExtractUser[Extract User ID<br/>from Request]

    ExtractUser --> QuerySub[Query User Subscription]
    QuerySub --> CheckSubExists{Subscription<br/>Exists?}

    CheckSubExists -->|No| CreateFreeSub[Create Free Subscription<br/>500K Tokens]
    CreateFreeSub --> AllocateFree[Allocate Free Tokens]

    CheckSubExists -->|Yes| CheckStatus{Subscription<br/>Status}
    CheckStatus -->|Active| CheckTokens{Check Remaining<br/>Tokens}
    CheckStatus -->|Expired| ExpiredSub[Subscription Expired]
    CheckStatus -->|Cancelled| CancelledSub[Subscription Cancelled]

    ExpiredSub --> ShowRenewal[Show Renewal Prompt]
    CancelledSub --> ShowUpgrade[Show Upgrade Prompt]

    CheckTokens --> Compare{Remaining Tokens<br/>> Required?}

    Compare -->|Yes| AllowRequest[Allow Request]
    Compare -->|No| InsufficientTokens[Insufficient Tokens]

    AllowRequest --> ExecuteRequest[Execute Request<br/>Code Generation, etc.]
    ExecuteRequest --> GetUsage[Get Token Usage<br/>from AI Response]

    GetUsage --> DeductTokens[Deduct Tokens from<br/>Subscription]
    DeductTokens --> UpdateDB[Update Database<br/>tokensUsed, remainingTokens]
    UpdateDB --> LogActivity[Log Activity]
    LogActivity --> ReturnSuccess[Return Success Response]

    InsufficientTokens --> ReturnError[Return 403 Error<br/>Insufficient Tokens]
    ReturnError --> ShowUpgradePrompt[Frontend Shows<br/>Upgrade Modal]

    AllocateFree --> ReturnSuccess

    style AllowRequest fill:#4CAF50
    style InsufficientTokens fill:#f44336
    style ReturnError fill:#f44336
    style ReturnSuccess fill:#4CAF50
```

---

## Legend

- **Rectangles**: Process/Function
- **Diamonds**: Decision Points
- **Rounded Rectangles**: Start/End Points
- **Parallelograms**: Input/Output
- **Arrows**: Flow Direction

## Color Coding

- 🟢 Green: Success states, completed operations
- 🔵 Blue: Information/display states
- 🟠 Orange: Processing/waiting states
- 🔴 Red: Errors/failures
- 🟣 Purple: Special operations (deployment, cloning)

## Notes

- All flows interact with MongoDB for data persistence
- Token validation happens before resource-intensive operations
- Streaming code generation provides real-time feedback
- Payment webhooks ensure reliable subscription activation
- The Unified Agent intelligently routes requests based on context

---

**Last Updated**: 2025  
**Version**: 1.0

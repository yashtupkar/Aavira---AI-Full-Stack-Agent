# Mobile App Generation Implementation Plan (DevPlex)

This document outlines the comprehensive plan for integrating Mobile App generation (via Expo/React Native) into the DevPlex ecosystem.

## 1. Project Setup & Structure

The generated mobile applications will use **Expo** with **TypeScript**. The standardized structure ensures maintainability and scalability.

### Standardized Directory Structure

```
/
├── components/         # Reusable UI components (Buttons, Cards, Inputs)
├── screens/            # Application screens (Home, Profile, Settings)
├── navigation/         # Routing configuration (React Navigation)
├── assets/             # Static resources (Images, Fonts)
├── services/           # API/backend integration services
├── utils/              # Helper functions and constants
├── App.tsx             # Application entry point
├── app.json            # Expo configuration
├── package.json        # Dependencies and scripts
└── tsconfig.json       # TypeScript configuration
```

## 2. AI Code Generation Implementation

### Backend Architecture

To support mobile app generation, we integrate a dedicated streaming generator service.

1.  **Service Module**: `MobileAppGeneratorWithStreaming.js`

    - **Prompt Engineering**: Specialized system prompts for React Native (using `<View>`, `<Text>` instead of `<div>`, `<span>`).
    - **Streaming Protocol**: Server-Sent Events (SSE) to stream code generation status (intro -> creating files -> finalizing).
    - **File Markers**: Uses `FILE_START` and `FILE_END` markers to separate multiple files in a single stream.

2.  **API Integration**:
    - **Endpoint**: `/api/chat/generate-code/stream`
    - **Logic**: The endpoint now accepts a `templateType` parameter (`frontend` vs `mobile`).
    - **Router**: Dispatches the request to `MobileAppGenerator` when `templateType === 'mobile'`.

### AI Prompt Requirements

The AI is instructed to:

- Use **React Native** primitives.
- Implement **React Navigation v6**.
- Use **StyleSheet** for styling.
- Ensure **TypeScript** typings for props and navigation.
- Avoid web-only APIs (like `document`, `window`).

## 3. Development Workflow & Execution

### Preview Strategy: "Code Sandbox" (Sandpack)

Instead of using WebContainers, we will utilize **Sandpack** (by CodeSandbox) for the mobile app preview. This provides a lightweight, secure, and instant preview environment directly in the browser.

1.  **Instant Browser Preview (Sandpack)**:

    - We will use the `@codesandbox/sandpack-react` library (already integrated in the frontend).
    - The `template="react-native"` (or custom Expo setup) will be used.
    - Sandpack handles the bundling and execution of React Native for Web entirely client-side.
    - _Benefit_: Faster startup time and better compatibility for "sandbox" style experimentation compared to full WebContainer environments for this specific use case.

2.  **Real Device Testing (QR Code)**:
    - For native functionality (Camera, Gyroscope, etc.) that the browser sandbox cannot emulate:
    - Users can download the project locally.
    - Run `npx expo start`.
    - Scan the **QR Code** with the **Expo Go** app on their iOS/Android device.

### How to Generate Code

1.  **User Action**: Select "Mobile App" from the DevPlex template selector.
2.  **Input**: User provides a prompt (e.g., "Create a fitness tracking app with a dashboard and profile").
3.  **Process**:
    - DevPlex Backend streams the plan and file structure.
    - Files are parsed and stored in the project context.
    - Code is displayed in the IDE/Editor.

### How to Run the App (Locally)

Once the code is generated and downloaded/synced locally:

1.  **Install Dependencies**:

    ```bash
    npm install
    ```

    - _Key Dependencies_: `expo`, `react-native`, `@react-navigation/native`, `expo-status-bar`.

2.  **Start the Development Server**:
    ```bash
    npx expo start
    ```

### How to Preview (Expo QR)

1.  **Mobile Device**:
    - Download **Expo Go** from the App Store (iOS) or Google Play (Android).
    - Connect your phone to the same Wi-Fi network as your computer.
2.  **Scan QR Code**:
    - When `npx expo start` runs, a QR code appears in the terminal.
    - Scan it with your phone's camera (iOS) or the Expo Go app (Android).
    - The app will load instantly on your device with hot-reloading enabled.

## 4. Execution Plan

### Phase 1: Backend Support (Completed)

- [x] Create `MobileAppGeneratorWithStreaming.js` service.
- [x] Update `Chat.js` route to handle `templateType: 'mobile'`.
- [x] Implement React Native specific system prompts.

### Phase 2: Frontend Integration (Pending)

- [ ] Add "Mobile App" option to the Template Selector dropdown.
- [ ] Update the Preview Panel to handle mobile context (or show "Run locally for preview" message).
- [ ] Ensure syntax highlighting supports `.tsx` correctly.

### Phase 3: Testing & Refinement

- [ ] **Validation**: Verify generated code runs without syntax errors in Expo.
- [ ] **Navigation Check**: Ensure `react-native-screens` and safe area contexts are correctly implemented.
- [ ] **Asset Handling**: Verify how generated images/assets are referenced.

## 5. Quality Standards

- **Type Safety**: All components must be fully typed.
- **Best Practices**: Use functional components and hooks.
- **Performance**: Avoid inline requires where possible; use `useEffect` for side effects.
- **Compatibility**: Pass `npx expo doctor` checks.

## 6. Deliverables

- Fully functional `MobileAppGenerator` service.
- Updated API route supporting template switching.
- Documentation (this file).
- Sample Expo project structure generation.

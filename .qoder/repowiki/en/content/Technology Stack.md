# Technology Stack

<cite>
**Referenced Files in This Document**   
- [package.json](file://backend/package.json)
- [package.json](file://frontend/package.json)
- [app.js](file://backend/app.js)
- [main.jsx](file://frontend/src/main.jsx)
- [.env](file://backend/.env)
- [.env](file://frontend/.env)
- [passport.js](file://backend/config/passport.js)
- [emailSender.js](file://backend/config/emailSender.js)
- [openrouterPricing.js](file://backend/config/openrouterPricing.js)
- [tailwind.config.js](file://frontend/tailwind.config.js)
- [vite.config.js](file://frontend/vite.config.js)
- [upload.js](file://backend/multer/upload.js)
- [User.js](file://backend/models/User.js)
- [PaymentSchema.js](file://backend/models/PaymentSchema.js)
- [paymentRoute.js](file://backend/routes/paymentRoute.js)
- [FullStackService.js](file://backend/services/FullStackService.js)
- [TokenManagementService.js](file://backend/services/TokenManagementService.js)
- [openrouterRoute.js](file://backend/routes/openrouterRoute.js)
- [AdminOpenrouterDashboard.jsx](file://frontend/src/pages/AdminPages/AdminOpenrouterDashboard.jsx)
- [EditorPanel.jsx](file://frontend/src/components/WebContainerEditor/EditorPanel.jsx)
</cite>

## Table of Contents
1. [Backend Technology Stack](#backend-technology-stack)
2. [Frontend Technology Stack](#frontend-technology-stack)
3. [External Services Integration](#external-services-integration)
4. [Technology Integration and Workflow](#technology-integration-and-workflow)
5. [Compatibility and Dependencies](#compatibility-and-dependencies)

## Backend Technology Stack

The DevplexAi backend is built on a robust Node.js runtime environment with Express.js as the web application framework. The system leverages MongoDB as its primary database with Mongoose as the Object Data Modeling (ODM) library for schema definition and data validation.

Node.js version 20.x is specified in the frontend configuration, indicating compatibility with modern JavaScript features and improved performance. The backend uses Express.js 4.21.2, providing a minimal and flexible framework for building web applications and APIs. The application structure follows RESTful principles with routes organized in the `routes` directory, handling various functionalities including authentication, chat, deployment, payments, and administrative operations.

MongoDB is integrated through the Mongoose ODM (8.12.1), providing schema-based solutions to model application data. The models directory contains various schema definitions including User, Project, Chat, Subscription, and Payment schemas. The User model demonstrates a comprehensive schema with fields for authentication (googleId, githubId), user profile information, subscription details, and account verification status. The database connection is managed through `Database/DB-connection.js`, establishing a connection to MongoDB Atlas.

Authentication is implemented using Passport.js (0.7.0) with multiple strategies including GitHub OAuth 2.0 and Google OAuth 2.0. The passport configuration in `config/passport.js` handles user serialization/deserialization and implements the GitHub strategy with appropriate scopes for email and repository access. The authentication flow integrates with Express sessions stored in MongoDB via `connect-mongo`, ensuring persistent user sessions across server restarts.

The backend integrates with the OpenRouter API for AI model access, with configuration managed through environment variables and pricing information hardcoded in `config/openrouterPricing.js`. This configuration includes pricing for various models from providers like Anthropic, Google, and DeepSeek, with a fallback default pricing mechanism. The TokenManagementService handles token usage logging and cost calculation, providing detailed tracking of AI model consumption.

**Section sources**
- [package.json](file://backend/package.json#L28-L42)
- [app.js](file://backend/app.js#L1-L176)
- [passport.js](file://backend/config/passport.js#L1-L86)
- [openrouterPricing.js](file://backend/config/openrouterPricing.js#L1-L155)
- [User.js](file://backend/models/User.js#L1-L56)

## Frontend Technology Stack

The DevplexAi frontend is built with React 18, leveraging the Vite build tool for fast development and optimized production builds. The application uses Redux Toolkit for state management and Tailwind CSS for styling, with the Monaco Editor providing a sophisticated code editing experience.

React 18.2.0 is the core library, providing the component-based architecture and concurrent rendering features. The Vite build tool (7.3.0) is configured in `vite.config.js` with the React plugin and Tailwind CSS integration, enabling fast hot module replacement and optimized builds. The configuration includes path aliasing with `@` pointing to the src directory, improving import readability.

State management is handled by Redux Toolkit (2.6.1) with React-Redux (9.2.0) for React integration. The store is configured in `redux/store.js` and wrapped around the application in `main.jsx`, providing a centralized state management solution. The application also uses React Router DOM (7.3.0) for client-side routing, enabling navigation between different pages and views.

Styling is implemented with Tailwind CSS (4.1.4), a utility-first CSS framework that allows for rapid UI development. The configuration in `tailwind.config.js` specifies content sources and includes the Typography plugin for enhanced text styling. The application leverages various UI component libraries including Radix UI for accessible components, Lucide React for icons, and Shadcn UI for pre-built UI components.

Code editing functionality is provided by the Monaco Editor through the `@monaco-editor/react` wrapper (4.7.0), which is integrated into the WebContainerEditor component. The EditorPanel component configures the editor with syntax highlighting, code formatting, keyboard shortcuts, and automatic layout. The editor supports various programming languages detected from file extensions and provides features like minimap, line numbers, and word wrap.

**Section sources**
- [package.json](file://frontend/package.json#L51-L78)
- [main.jsx](file://frontend/src/main.jsx#L1-L31)
- [vite.config.js](file://frontend/vite.config.js#L1-L25)
- [tailwind.config.js](file://frontend/tailwind.config.js#L1-L10)
- [EditorPanel.jsx](file://frontend/src/components/WebContainerEditor/EditorPanel.jsx#L1-L238)

## External Services Integration

DevplexAi integrates with several external services to provide comprehensive functionality across storage, payments, and email communication.

Cloudinary is used for media storage and management, configured through environment variables for API key, secret, and cloud name. The multer upload configuration in `multer/upload.js` sets up Cloudinary storage with specific folder organization, file type restrictions, and image transformation parameters. The service supports various file types including images, PDFs, and MP4 videos with a 10MB file size limit.

Payment processing is implemented with multiple providers including PhonePe, Razorpay, and Stripe, with current implementation focusing on PhonePe and PayU. The PhonePe SDK is included as a direct dependency from a custom repository, indicating integration with India's UPI-based payment system. The payment routes handle order creation, callback processing, and status checking, with security measures including hash verification for transaction integrity. The PayU integration includes test and live environment configuration with appropriate URLs and hash generation for secure transactions.

Email services are provided by Brevo (formerly Sendinblue), configured with an API key and SMTP credentials. The emailSender service in `config/emailSender.js` uses Axios to make HTTP requests to the Brevo API for sending transactional emails. The configuration includes proper headers and error handling for reliable email delivery. The system uses Brevo for various communication needs including account verification, payment notifications, and other user interactions.

The application also integrates with GitHub and Google for authentication, allowing users to sign in with their existing accounts. The GitHub integration includes repository access scope, enabling potential integration with GitHub repositories for code deployment and management. The Google OAuth integration is configured with the appropriate client ID and secret, facilitating seamless authentication.

**Section sources**
- [.env](file://backend/.env#L23-L53)
- [upload.js](file://backend/multer/upload.js#L1-L53)
- [paymentRoute.js](file://backend/routes/paymentRoute.js#L1-L346)
- [emailSender.js](file://backend/config/emailSender.js#L1-L39)
- [passport.js](file://backend/config/passport.js#L1-L86)

## Technology Integration and Workflow

The DevplexAi platform demonstrates a well-integrated technology stack where frontend and backend components work together seamlessly to provide a comprehensive development environment.

The authentication workflow begins with the frontend initiating OAuth flows through Google or GitHub. The React application uses `@react-oauth/google` for Google authentication and appropriate GitHub OAuth endpoints. Upon successful authentication, the backend creates or updates user records in MongoDB, linking the external authentication provider IDs with the user account. The session is maintained through Express sessions stored in MongoDB, with appropriate security settings for production environments.

The AI model interaction workflow involves the frontend sending requests to backend endpoints that interface with the OpenRouter API. The FullStackService in `services/FullStackService.js` demonstrates how user prompts are processed through the OpenRouter API to generate full-stack applications. The service includes comprehensive prompts that guide the AI to generate structured responses with file operations, code generation, and setup instructions. The TokenManagementService ensures that all AI interactions are logged with detailed token usage information, enabling accurate cost tracking and subscription management.

The payment workflow integrates multiple steps from order creation to callback processing and subscription management. When a user initiates a payment, the backend creates a payment record and generates a secure hash for the payment gateway. Upon successful payment, the callback endpoint verifies the transaction integrity, updates the payment and order status, and activates or upgrades the user's subscription in the database. The subscription model includes details about token allocation, billing cycle, and expiration dates, providing a comprehensive subscription management system.

The file management workflow leverages Cloudinary for storage, with the backend handling file uploads through the multer middleware configured for Cloudinary. When a user uploads a file, it is directly stored in Cloudinary with appropriate transformations and metadata. The frontend can then access these files through the URLs returned by the backend, enabling features like project asset management and code deployment.

**Section sources**
- [FullStackService.js](file://backend/services/FullStackService.js#L1-L200)
- [TokenManagementService.js](file://backend/services/TokenManagementService.js#L1-L217)
- [paymentRoute.js](file://backend/routes/paymentRoute.js#L1-L346)
- [openrouterRoute.js](file://backend/routes/openrouterRoute.js#L1-L351)
- [AdminOpenrouterDashboard.jsx](file://frontend/src/pages/AdminPages/AdminOpenrouterDashboard.jsx#L1-L51)

## Compatibility and Dependencies

The DevplexAi platform maintains careful attention to version compatibility and dependency management across its technology stack.

The backend and frontend have aligned Node.js version requirements, with the frontend specifying Node.js 20.x in its engines configuration. This ensures compatibility between development tools and runtime environments. The backend dependencies are managed through npm with a package.json file that specifies exact versions for critical packages like Express, Mongoose, and Passport, while using caret notation for less critical dependencies to allow for minor updates.

The MongoDB driver version (6.14.2) is compatible with the Mongoose ODM version (8.12.1), ensuring stable database operations. The Express version (4.21.2) is compatible with various middleware packages including cors, helmet, and express-session, providing a secure and performant web server. The Passport.js authentication system is integrated with Express sessions and MongoDB session storage, creating a cohesive authentication solution.

The frontend dependencies show careful selection of compatible versions across the React ecosystem. React 18.2.0 is compatible with React DOM, React Router DOM, and Redux Toolkit. The UI component libraries like Radix UI and Lucide React are versioned to ensure compatibility with React 18's concurrent features. The build toolchain with Vite 7.3.0, Tailwind CSS 4.1.4, and the Vite Tailwind plugin are compatible and properly configured for optimal performance.

External service integrations maintain compatibility through proper API versioning and error handling. The OpenRouter API integration uses the v1 endpoint with appropriate headers and timeout settings. The Brevo email API integration follows the v3 specification with proper authentication headers. The PhonePe and PayU payment integrations include appropriate environment configuration and security measures to ensure reliable transaction processing.

The system demonstrates proper separation of concerns with configuration files for different environments (.env and .env.production) and appropriate environment variable management. Sensitive credentials are kept in environment variables rather than hardcoded in source files, enhancing security. The configuration includes appropriate settings for development and production environments, such as CORS origins, secure cookies, and logging levels.

**Section sources**
- [package.json](file://backend/package.json#L28-L57)
- [package.json](file://frontend/package.json#L16-L78)
- [.env](file://backend/.env#L1-L53)
- [app.js](file://backend/app.js#L40-L52)
- [vite.config.js](file://frontend/vite.config.js#L1-L25)
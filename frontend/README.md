# IDPlayground 

**IDPlayground** is an interactive, multi-tenant learning sandbox built "by developers, for developers." It serves as a side-by-side "Observer" reference application designed to demystify Okta OIDC and SAML flows. By visualizing the underlying protocol handshakes (JWTs, PKCE, Scopes) that occur when interacting with an Okta Admin tenant, IDPlayground bridges the gap between abstract identity concepts and practical implementation.

---

## Overview

Identity protocols can be opaque. IDPlayground pulls back the curtain by providing a fully functional, production-grade application environment where developers can observe authentication and authorization in real-time. 

Beyond identity, the application features a robust set of developer-centric tools including a community Forum, a technical Blog, a Git Script Library, and a customizable "Terminal-Chic" interface.

### Financial Context
The application includes an ROI (Return on Investment) Ticker, calculating saved time and resources based on a standard developer labor rate of **$84/hour**. This helps quantify the value of streamlined identity integrations.

---

## Key Features

*   **OIDC & SAML Visualization**: Acts as an observer to expose JWT payloads, PKCE challenges, and scope negotiations.
*   **Role-Based Access Control (RBAC)**: Strict UI and data isolation between `DEV` and `ADMIN` (Sysadmin) roles.
*   **"Terminal-Chic" Aesthetic**: A pure CSS, zero-framework design utilizing deep navy/charcoal backgrounds, monospace typography (`JetBrains Mono`), and high-contrast accents (Okta Blue `#007dc1`).
*   **Command Palette**: Press `Cmd + K` (or `Ctrl + K`) to open the quick-navigation palette.
    *   `gf` - Go to Forum
    *   `gb` - Go to Blog
    *   `gl` - Go to Git Library
    *   `gs` - Go to Settings
    *   `gh` - Go to Home
    *   `tt` - Toggle Theme
*   **Dynamic Settings**: Real-time toggles for Dark/Light themes, Compact Mode, Terminal Font Size, and UI Animations.
*   **Role Peeking**: Developers can seamlessly toggle between `DEV` and `ADMIN` views in the Settings to preview dynamic content without needing separate test accounts.

---

## Technology Stack

IDPlayground adheres to strict architectural constraints to ensure high performance, educational clarity, and seamless deployment to Azure Static Web Apps.

### Frontend
*   **Framework**: React 18 via Vite.
*   **Language**: Strict TypeScript (`react-ts`). All component props, state objects, and API payloads are heavily typed.
*   **Styling**: **100% Pure CSS Modules**. No Tailwind, Bootstrap, or Material UI.
*   **Authentication**: Azure Static Web Apps (`/.auth/me`) integration with a robust local-development fallback.

### Backend
*   **Framework**: Azure Functions (Node.js v4 programming model).
*   **Language**: **100% Vanilla JavaScript (.js)**. No TypeScript compilation is used on the backend to keep the serverless functions lightweight and transparent.
*   **Database**: Azure Table Storage (via `@azure/data-tables`).

---

## Project Structure

```text
idplayground/
├── src/
│   ├── components/      # Reusable UI components (Cards, Buttons, Inputs)
│   ├── context/         # React Contexts (AuthContext, CommandContext)
│   ├── layout/          # AppShell, IconRail, CommandPalette
│   ├── pages/           # Main views (Home, Forum, Blog, Settings, etc.)
│   ├── services/        # API client and external integrations
│   ├── styles/          # Global CSS and CSS variables
│   ├── types/           # Strict TypeScript interfaces
│   ├── App.tsx          # Main application router and state
│   └── main.tsx         # React entry point
├── api/                 # Azure Functions backend (Vanilla JS)
├── package.json         # Frontend dependencies
└── README.md            # You are here
```

---

## Getting Started (Local Development)

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18 or higher)
*   [Azure Functions Core Tools](https://learn.microsoft.com/en-us/azure/azure-functions/functions-run-local) (v4)
*   [Azurite](https://learn.microsoft.com/en-us/azure/storage/common/storage-use-azurite) (Azure Storage Emulator for local database testing)

### 1. Clone & Install
```bash
git clone https://github.com/your-org/idplayground.git
cd idplayground

# Install frontend dependencies
npm install

# Install backend dependencies
cd api
npm install
cd ..
```

### 2. Environment Configuration
Create a `.env` file in the root directory (for the frontend) and a `local.settings.json` in the `api` directory (for the backend).

**Frontend (`.env`)**:
```env
VITE_API_BASE_URL=http://localhost:7071/api
```

**Backend (`api/local.settings.json`)**:
```json
{
  "IsEncrypted": false,
  "Values": {
    "AzureWebJobsStorage": "UseDevelopmentStorage=true",
    "FUNCTIONS_WORKER_RUNTIME": "node",
    "AzureWebJobsFeatureFlags": "EnableWorkerIndexing"
  }
}
```

### 3. Run the Application

**Start the Azurite Emulator** (in a separate terminal):
```bash
azurite --silent --location c:\azurite --debug c:\azurite\debug.log
```

**Start the Backend (Azure Functions)**:
```bash
cd api
npm start
```

**Start the Frontend (Vite)**:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

---

## Educational Philosophy ("Show the Glue")

Because IDPlayground is an educational tool, the codebase heavily features inline comments explaining the *why* behind configurations. 

When exploring the source code, pay attention to the comments surrounding:
*   OIDC configurations (e.g., why `prompt=login` is used).
*   Decoding specific JWT claims and validating signatures.
*   Azure Table Storage partition key strategies.
*   Azure Static Web Apps routing and fallback mechanisms.

---

## Security & Authentication

In production, IDPlayground relies on Azure Static Web Apps' built-in authentication routing. The frontend queries the `/.auth/me` endpoint to retrieve the `clientPrincipal`. 

For local development, the `AuthContext` automatically falls back to a mock user (`req.kyoshi@gmail.com`) and utilizes `localStorage` (`devcore_role`) to allow developers to simulate Entra ID role assignments without needing a live tenant.

---

## Contributing

When contributing to IDPlayground, please adhere to the following constraints:
1.  **No CSS Frameworks**: All styling must be done via standard CSS Modules.
2.  **Strict Types**: All frontend additions must be fully typed in `src/types.ts`.
3.  **Vanilla JS Backend**: Do not introduce TypeScript or build steps to the `api/` directory.
4.  **Terminal-Chic**: Maintain the high-contrast, monospace-heavy aesthetic.

---

*Built with precision for the modern identity architect.*
